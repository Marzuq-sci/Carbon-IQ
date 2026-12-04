import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const args = process.argv.slice(2);
const liveIdx = args.indexOf("--live");

function extractAssetUrls(html) {
  const urls = new Set();
  const attrRe = /\b(?:src|href)=["']([^"'#]+)["']/gi;
  let m;
  while ((m = attrRe.exec(html)) !== null) {
    const raw = m[1].trim();
    if (!raw || /^(https?:|mailto:|tel:|sms:|data:|blob:|javascript:|geo:|maps:)/i.test(raw)) continue;
    urls.add(raw);
  }
  return [...urls];
}

async function runLiveCheck(baseUrl) {
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  const origin = new URL(normalizedBase).origin;

  console.log(`\n=== LIVE 404 CHECK: ${normalizedBase} ===`);
  const rootRes = await fetch(normalizedBase, { cache: "no-store" });
  if (!rootRes.ok) {
    console.error(`[FAIL] Live root ${normalizedBase} returned HTTP ${rootRes.status}`);
    process.exit(1);
  }
  const html = await rootRes.text();
  const candidates = new Set([
    normalizedBase,
    new URL("manifest.json", normalizedBase).href,
    new URL("sw.js", normalizedBase).href,
    new URL("favicon.ico", normalizedBase).href,
  ]);

  for (const rel of extractAssetUrls(html)) {
    const full = rel.startsWith("/")
      ? `${origin}${rel}`
      : new URL(rel, normalizedBase).href;
    candidates.add(full);
  }

  let failed = 0;
  let checked = 0;
  for (const url of candidates) {
    checked++;
    try {
      const res = await fetch(url, { method: "GET", cache: "no-store" });
      if (res.status >= 400) {
        console.error(`[404/ERR] HTTP ${res.status} -> ${url}`);
        failed++;
      } else {
        console.log(`[200 OK] ${url}`);
      }
    } catch (err) {
      console.error(`[NET ERR] ${url} -> ${err.message}`);
      failed++;
    }
  }

  if (failed > 0) {
    console.error(`\n[FAIL] Live 404 check found ${failed} broken URL(s) out of ${checked}.`);
    process.exit(1);
  }
  console.log(`\n[PASS] Live 404 check passed: ${checked}/${checked} URLs returned HTTP 200.`);
}

function runLocalCheck() {
  const outDir = path.join(root, "out");
  const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");

  if (!fs.existsSync(outDir)) {
    console.error("[FAIL] out/ directory not found. Run npm run build first.");
    process.exit(1);
  }

  let failures = 0;

  if (!fs.existsSync(path.join(outDir, ".nojekyll"))) {
    console.error("[FAIL] Missing out/.nojekyll (GitHub Pages will 404 all _next/ assets without it).");
    failures++;
  }

  const htmlFiles = ["index.html", "404.html"]
    .map((f) => path.join(outDir, f))
    .filter((f) => fs.existsSync(f));

  if (htmlFiles.length === 0) {
    console.error("[FAIL] out/index.html missing.");
    process.exit(1);
  }

  let checkedCount = 0;
  for (const htmlFile of htmlFiles) {
    const html = fs.readFileSync(htmlFile, "utf8");
    const refs = extractAssetUrls(html);

    for (const ref of refs) {
      checkedCount++;
      const cleanRef = ref.split("?")[0];
      let relInsideOut = cleanRef;

      if (basePath && relInsideOut.startsWith(basePath + "/")) {
        relInsideOut = relInsideOut.slice(basePath.length + 1);
      } else if (basePath && relInsideOut === basePath) {
        relInsideOut = "index.html";
      } else if (basePath && relInsideOut.startsWith("/") && !relInsideOut.startsWith("//")) {
        console.error(
          `[FAIL] Unprefixed root reference in ${path.basename(htmlFile)} under basePath "${basePath}": ${ref}`
        );
        failures++;
        continue;
      }

      relInsideOut = relInsideOut.replace(/^(\.\/|\/)+/, "");
      if (!relInsideOut || relInsideOut.endsWith("/")) {
        relInsideOut = path.join(relInsideOut, "index.html");
      }

      const candidateFile = path.join(outDir, relInsideOut);
      const candidateIndex = path.join(outDir, relInsideOut, "index.html");
      const candidateHtml = `${candidateFile}.html`;

      if (
        !fs.existsSync(candidateFile) &&
        !fs.existsSync(candidateIndex) &&
        !fs.existsSync(candidateHtml)
      ) {
        console.error(`[404 LOCAL] Missing asset referenced in ${path.basename(htmlFile)}: ${ref} -> ${relInsideOut}`);
        failures++;
      }
    }
  }

  // Check required PWA/browser root assets exist in out/
  for (const reqFile of ["favicon.ico", "manifest.json", "sw.js", "404.html"]) {
    if (!fs.existsSync(path.join(outDir, reqFile))) {
      console.error(`[404 LOCAL] Missing expected file in out/: ${reqFile}`);
      failures++;
    }
  }

  // Check manifest.json icon files inside out/
  const outManifest = path.join(outDir, "manifest.json");
  if (fs.existsSync(outManifest)) {
    const m = JSON.parse(fs.readFileSync(outManifest, "utf8"));
    for (const icon of m.icons || []) {
      const iconRel = String(icon.src || "").replace(/^(\.\/|\/)+/, "");
      if (iconRel && !fs.existsSync(path.join(outDir, iconRel))) {
        console.error(`[404 LOCAL] Missing manifest icon in out/: ${icon.src}`);
        failures++;
      }
    }
  }

  if (failures > 0) {
    console.error(`[FAIL] Local 404 gate detected ${failures} missing or unprefixed asset(s) (basePath="${basePath}").`);
    process.exit(1);
  }
  console.log(
    `[PASS] Local 404 gate passed for basePath="${basePath || "/"}": ${checkedCount} HTML asset refs + PWA/404 files verified.`
  );
}

if (liveIdx !== -1) {
  const targetUrl = args[liveIdx + 1] || "https://marzuq-sci.github.io/Carbon-IQ/";
  await runLiveCheck(targetUrl);
} else {
  runLocalCheck();
}
