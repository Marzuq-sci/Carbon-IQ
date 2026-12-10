#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
let failures = 0;

function pass(msg) { console.log(`[PASS] ${msg}`); }
function fail(msg) { console.error(`[FAIL] ${msg}`); failures += 1; }

const filesToCheck = [
  "src/lib/i18nOps.ts",
  "src/lib/i18nShell.ts",
  "src/lib/i18nWave2.ts",
  "src/lib/i18nV5.ts",
  "src/lib/i18nWave4.ts",
  "src/components/CarbonIQAccraOperationsHub.tsx",
  "src/components/CarbonIQThemeToggle.tsx",
  "src/components/CarbonIQMobileDock.tsx",
  "src/components/CarbonIQQuboSitingPanel.tsx",
  "src/components/CarbonIQHomePage.tsx",
  "src/components/CarbonIQFluentCommandPalette.tsx",
  "src/components/CarbonIQPipelineContractModal.tsx",
  "src/components/EcoCycleEcosystemHub.tsx",
  "src/components/ResearchEcosystemHub.tsx",
  "src/components/v5/CarbonIqAppShell.tsx",
  "src/components/v5/StreetCoverView.tsx",
  "src/components/v5/MobilityGroundTruthView.tsx",
  "src/components/v5/TravelerGuideView.tsx",
  "src/components/v5/VaultAndCbamView.tsx",
  "src/components/v5/LabsAndDocsView.tsx",
  "src/components/v5/SosStrandedDrawer.tsx",
  "src/components/v5/MobileAppDownloadModal.tsx",
  "src/components/v5/MultipurposeProofView.tsx",
  "src/components/v5/FullDocumentationView.tsx",
  "src/components/MomoCheckoutFulfillment.tsx",
  "src/components/QuantumCarbonOptimizer.tsx",
  "src/components/RsaShorResearchLab.tsx",
];

const prohibited = [
  new RegExp("cbam" + "\\s+certified", "i"),
  new RegExp("enter\\s+momo" + "\\s+pin", "i"),
  new RegExp("bank" + "\\s+password", "i"),
  new RegExp("\\\\right" + "arrow"),
];

for (const rel of filesToCheck) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) {
    fail(`Missing required file: ${rel}`);
    continue;
  }
  const buf = fs.readFileSync(full);
  if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    fail(`UTF-8 BOM detected in ${rel}`);
  }
  const text = buf.toString("utf8");
  const firstLine = text.split(/\r?\n/)[0].trim();
  if (firstLine !== '"use client";') {
    fail(`Line 1 must be "use client"; in ${rel} (found: ${firstLine})`);
  }
  for (const rx of prohibited) {
    if (rx.test(text)) fail(`Prohibited pattern ${rx} found in ${rel}`);
  }
}
pass(`BOM, "use client";, and regulatory copy hygiene checked across ${filesToCheck.length} files.`);

function checkDict(rel, constName) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) return;
  const src = fs.readFileSync(full, "utf8");
  const rx = new RegExp(`${constName}:\\s*Record<[^>]+>\\s*=\\s*(\\{[\\s\\S]*?\\});`);
  const match = src.match(rx);
  if (!match) {
    fail(`Could not parse ${constName} in ${rel}`);
    return;
  }
  const dict = JSON.parse(match[1]);
  const expectedLocales = ["en","fr","es","ar","tw","yo","ha","sw","hi","pt","id","zh"];
  const baseKeys = Object.keys(dict.en || {});
  for (const loc of expectedLocales) {
    if (!dict[loc]) {
      fail(`Missing locale ${loc} in ${rel}`);
      continue;
    }
    const locKeys = Object.keys(dict[loc]);
    const missing = baseKeys.filter((k) => !locKeys.includes(k));
    const empty = locKeys.filter((k) => !String(dict[loc][k] || "").trim());
    if (missing.length || empty.length) {
      fail(`${rel} locale ${loc} incomplete (missing=${missing.length}, empty=${empty.length})`);
    }
  }
  pass(`${rel}: 12-locale parity verified (${expectedLocales.length} locales x ${baseKeys.length} keys)`);
}

checkDict("src/lib/i18nOps.ts", "OPS_DICTIONARY");
checkDict("src/lib/i18nShell.ts", "SHELL_DICTIONARY");
checkDict("src/lib/i18nWave2.ts", "WAVE2_DICTIONARY");
checkDict("src/lib/i18nV5.ts", "V5_DICTIONARY");
checkDict("src/lib/i18nWave4.ts", "WAVE4_DICTIONARY");

// Hard gate: verify GlobalLocaleTranslator is fully retired
const gltHits = [];
function walkSrc(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkSrc(p);
    else if (/\.(ts|tsx|js|jsx|mjs)$/.test(e.name)) {
      const txt = fs.readFileSync(p, "utf8");
      if (txt.includes("GlobalLocaleTranslator")) gltHits.push(path.relative(root, p));
    }
  }
}
walkSrc(path.join(root, "src"));
if (gltHits.length > 0) {
  fail(`GlobalLocaleTranslator still referenced in: ${gltHits.join(", ")} (run node scripts/retire-global-translator.mjs)`);
} else {
  pass("GlobalLocaleTranslator fully retired (0 DOM-mutation references in src/)");
}

if (failures > 0) {
  console.error(`\nFinal i18n verification failed with ${failures} error(s).`);
  process.exit(1);
}
console.log("\nALL WAVES (WP1 + Waves 1-4) 12-Locale Component i18n verification PASSED.");
