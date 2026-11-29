import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const results = [];

function record(level, area, message) {
  results.push({ level, area, message });
  const tag = level === "PASS" ? "[PASS]" : level === "WARN" ? "[WARN]" : "[FAIL]";
  console.log(`${tag} [${area}] ${message}`);
}

function safeExec(cmd) {
  try {
    return { ok: true, out: execSync(cmd, { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] }).trim() };
  } catch (err) {
    return { ok: false, out: ((err.stdout || "") + "\n" + (err.stderr || "")).trim() };
  }
}

function walkFiles(dir, exts = [".ts", ".tsx", ".js", ".mjs", ".css"]) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", ".git", ".next", "out", "android"].includes(entry.name)) continue;
      out.push(...walkFiles(full, exts));
    } else if (exts.some((e) => entry.name.endsWith(e))) {
      out.push(full);
    }
  }
  return out;
}

console.log("=== CARBONIQ FULL WEB APP & SECURITY AUDIT ===\n");

// 1. Git & Secret Hygiene
const gitHist = safeExec("git log --all --full-history --stat -- secrets/ test.json .env .env.local");
if (gitHist.ok && gitHist.out.length === 0) {
  record("PASS", "Secrets/Git", "No secrets/, test.json, or .env files found in git history.");
} else {
  record("FAIL", "Secrets/Git", "Sensitive path appeared in git history! Inspect: git log --all --stat -- secrets/ test.json .env");
}

const encVault = path.join(root, "secrets", "carboniq-private-keys.enc.json");
const plainVault = path.join(root, "secrets", "carboniq-private-keys.json");
if (fs.existsSync(encVault) && !fs.existsSync(plainVault)) {
  record("PASS", "PQC Vault", "Encrypted vault present and plaintext key file absent.");
} else if (fs.existsSync(plainVault)) {
  record("FAIL", "PQC Vault", "Plaintext secrets/carboniq-private-keys.json still exists on disk!");
} else {
  record("WARN", "PQC Vault", "Encrypted vault not found at secrets/carboniq-private-keys.enc.json.");
}

if (fs.existsSync(path.join(root, "test.json"))) {
  record("WARN", "Working Tree", "Temporary test.json still exists in project root — delete after testing.");
}

// 2. CI / Supply Chain Audit
const wfDir = path.join(root, ".github", "workflows");
if (fs.existsSync(wfDir)) {
  const wfFiles = fs.readdirSync(wfDir).filter((f) => f.endsWith(".yml") || f.endsWith(".yaml"));
  let unpinnedActions = 0;
  let floatingNpmInstalls = 0;
  for (const wf of wfFiles) {
    const content = fs.readFileSync(path.join(wfDir, wf), "utf8");
    const usesMatches = [...content.matchAll(/^\s*-?\s*uses:\s+([^\s#]+)/gm)].map((m) => m[1]);
    for (const u of usesMatches) {
      if (!/@[0-9a-f]{40}$/i.test(u.trim())) {
        unpinnedActions++;
        record("FAIL", "CI Supply Chain", `Unpinned action in ${wf}: ${u.trim()}`);
      }
    }
    if (/npm\s+install\s+.*@capacitor\//.test(content)) {
      floatingNpmInstalls++;
      record("WARN", "CI Supply Chain", `${wf} runs unpinned runtime 'npm install @capacitor/...' instead of lockfile-pinned npm ci.`);
    }
  }
  if (unpinnedActions === 0) record("PASS", "CI Supply Chain", `All GitHub Actions in ${wfFiles.length} workflow(s) are 40-char SHA-pinned.`);
  if (floatingNpmInstalls === 0) record("PASS", "CI Supply Chain", "No unpinned runtime npm installs found in workflows.");
} else {
  record("FAIL", "CI Supply Chain", ".github/workflows directory missing.");
}

// 3. Dependency Vulnerability Scan
const auditRes = safeExec("npm audit --omit=dev --json");
try {
  const parsed = JSON.parse(auditRes.out);
  const v = parsed?.metadata?.vulnerabilities || {};
  const highCrit = (v.high || 0) + (v.critical || 0);
  if (highCrit > 0) {
    record("FAIL", "npm audit", `Found ${v.critical || 0} critical and ${v.high || 0} high prod vulnerabilities.`);
  } else if ((v.moderate || 0) + (v.low || 0) > 0) {
    record("WARN", "npm audit", `0 high/critical; ${v.moderate || 0} moderate, ${v.low || 0} low prod advisories.`);
  } else {
    record("PASS", "npm audit", "Zero production dependency vulnerabilities.");
  }
} catch {
  record("WARN", "npm audit", "Could not parse npm audit JSON (offline or registry unreachable).");
}

// 4. Static Export & Hash-Locked CSP Verification
const outIndex = path.join(root, "out", "index.html");
if (fs.existsSync(outIndex)) {
  const html = fs.readFileSync(outIndex, "utf8");
  const cspMatch = html.match(/http-equiv="Content-Security-Policy"[^>]*content="([^"]+)"/i);
  if (!cspMatch) {
    record("FAIL", "CSP Lock", "out/index.html is missing a Content-Security-Policy meta tag.");
  } else {
    const csp = cspMatch[1];
    const hashCount = (csp.match(/'sha256-[A-Za-z0-9+/=]+'/g) || []).length;
    if (csp.includes("'unsafe-eval'") || /script-src[^;]*'unsafe-inline'/.test(csp)) {
      record("FAIL", "CSP Lock", "CSP permits 'unsafe-inline' or 'unsafe-eval' in script-src.");
    } else if (hashCount > 0) {
      record("PASS", "CSP Lock", `Hash-locked CSP active in out/index.html with ${hashCount} SHA-256 script hashes.`);
    } else {
      record("WARN", "CSP Lock", "CSP present in out/index.html but no sha256 script hashes detected.");
    }
  }
  if (fs.existsSync(path.join(root, "out", ".nojekyll"))) {
    record("PASS", "GitHub Pages", "out/.nojekyll exists so _next/ static assets are served cleanly.");
  } else {
    record("FAIL", "GitHub Pages", "out/.nojekyll is missing — GitHub Pages may 404 _next/ assets.");
  }
} else {
  record("WARN", "Static Export", "out/index.html not found locally — run 'npm run build' to inspect static output.");
}

// 5. Capacitor & Offline Config
const capFiles = ["capacitor.config.json", "capacitor.config.ts"].map((f) => path.join(root, f)).filter((p) => fs.existsSync(p));
if (capFiles.length > 0) {
  const capText = fs.readFileSync(capFiles[0], "utf8");
  if (/webDir['"]?\s*:\s*['"]out['"]/.test(capText)) {
    record("PASS", "Offline APK", "Capacitor webDir is set to static 'out' bundle.");
  } else {
    record("WARN", "Offline APK", "Capacitor webDir is not set to 'out' — check offline APK bundling.");
  }
  if (/cleartext['"]?\s*:\s*true/i.test(capText)) {
    record("FAIL", "Offline APK", "Capacitor allows cleartext HTTP traffic.");
  } else {
    record("PASS", "Offline APK", "Cleartext traffic disabled in Capacitor config.");
  }
} else {
  record("WARN", "Offline APK", "No capacitor.config.json/ts found in project root.");
}

// 6. UI, Night Mode, Accessibility & Regulatory Copy Scan
const srcFiles = walkFiles(path.join(root, "src"));
let darkClashFiles = [];
let riskyCopy = [];
let imgMissingAlt = 0;

for (const file of srcFiles) {
  const rel = path.relative(root, file);
  const text = fs.readFileSync(file, "utf8");
  if (rel.includes("EuCbamProvenancePanel") || rel.includes("GlobalCorridorPortability")) {
    if (text.includes("bg-[#F4F7F5]") && !text.includes("dark:")) {
      darkClashFiles.push(rel);
    }
  }
  for (const line of text.split(/\r?\n/)) {
    if (/cbam\s+certified|enter\s+(your\s+)?momo\s+pin|bank\s+password/i.test(line) && !/never|zero-pin|no\s+pin|not\s+store|do\s+not|don't|without|encrypted\s+on-device/i.test(line)) {
      riskyCopy.push(rel + " -> " + line.trim().slice(0, 80));
    }
  }
  const imgs = text.match(/<img\b[^>]*>/gi) || [];
  for (const tag of imgs) {
    if (!/\balt=/.test(tag)) imgMissingAlt++;
  }
}

if (darkClashFiles.length > 0) {
  record("WARN", "UI Theme", `Hardcoded light-only styling (no dark-mode tokens) in: ${darkClashFiles.join(", ")}`);
} else {
  record("PASS", "UI Theme", "New EU/Corridor components adapt to theme tokens.");
}

if (riskyCopy.length > 0) {
  record("FAIL", "Regulatory Copy", `Overclaiming or PIN-prompt language detected in: ${riskyCopy.join(", ")}`);
} else {
  record("PASS", "Regulatory Copy", "Zero PIN-request or 'CBAM certified' overclaim strings found in src/.");
}

if (imgMissingAlt > 0) {
  record("WARN", "Accessibility", `Found ${imgMissingAlt} <img> tag(s) without alt text.`);
} else {
  record("PASS", "Accessibility", "No <img> tags missing alt attributes in src/.");
}

// 7. Live GitHub Pages Deployment Probe
const liveUrl = "https://marzuq-sci.github.io/Carbon-IQ/";
try {
  const res = await fetch(liveUrl, { redirect: "follow" });
  const body = await res.text();
  if (res.ok) {
    record("PASS", "Live PWA", `GET ${liveUrl} returned HTTP ${res.status} (${body.length} bytes).`);
    const hasCsp = /Content-Security-Policy/i.test(body);
    const hasCorridor = body.includes("Cross-Corridor") || body.includes("GlobalCorridorPortability");
    const hasCbam = body.includes("Chain-of-Custody") || body.includes("EuCbamProvenancePanel");
    record(hasCsp ? "PASS" : "FAIL", "Live CSP", hasCsp ? "Live HTML includes CSP meta tag." : "Live HTML missing CSP meta tag.");
    record(hasCorridor && hasCbam ? "PASS" : "WARN", "Live Modules", hasCorridor && hasCbam ? "Both Global Corridor & EU CBAM modules detected in live HTML." : "New modules not yet visible in live HTML (deploy may still be running or cached).");

    // Check first 5 static script/css references resolve (no 404s)
    const assetMatches = [...body.matchAll(/(?:src|href)=["'](\/Carbon-IQ\/_next\/[^"']+)["']/g)].map((m) => m[1]);
    const sample = [...new Set(assetMatches)].slice(0, 5);
    let broken = 0;
    for (const assetPath of sample) {
      const aRes = await fetch("https://marzuq-sci.github.io" + assetPath, { method: "HEAD" });
      if (!aRes.ok) {
        broken++;
        record("FAIL", "Live Assets", `404/Error (${aRes.status}) on ${assetPath}`);
      }
    }
    if (sample.length > 0 && broken === 0) {
      record("PASS", "Live Assets", `Checked ${sample.length} live _next/ JS/CSS assets — all HTTP 200.`);
    }
  } else {
    record("FAIL", "Live PWA", `GET ${liveUrl} returned HTTP ${res.status}.`);
  }
} catch (err) {
  record("WARN", "Live PWA", `Could not reach ${liveUrl}: ${err.message}`);
}

const fails = results.filter((r) => r.level === "FAIL").length;
const warns = results.filter((r) => r.level === "WARN").length;
const passes = results.filter((r) => r.level === "PASS").length;
console.log(`\n=== AUDIT SUMMARY: ${passes} PASS | ${warns} WARN | ${fails} FAIL ===`);