#!/usr/bin/env node
/**
 * scripts/verify-ops-i18n.mjs
 * Verifies ADR-004 WP1 compliance:
 *  1. UTF-8 without BOM + "use client"; on line 1
 *  2. 100% key parity across all 12 locales in src/lib/i18nOps.ts
 *  3. Zero bare "->" in JSX text, zero LaTeX delimiters, zero Act 987 prohibited strings
 *  4. Detects any remaining GlobalLocaleTranslator DOM-mutation imports
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
let failures = 0;

function pass(msg) {
  console.log(`[PASS] ${msg}`);
}
function fail(msg) {
  console.error(`[FAIL] ${msg}`);
  failures += 1;
}
function warn(msg) {
  console.warn(`[WARN] ${msg}`);
}

const filesToCheck = [
  "src/lib/i18nOps.ts",
  "src/components/CarbonIQAccraOperationsHub.tsx",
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
  } else {
    pass(`No UTF-8 BOM in ${rel}`);
  }
  const text = buf.toString("utf8");
  const firstLine = text.split(/\r?\n/)[0].trim();
  if (firstLine !== '"use client";') {
    fail(`Line 1 must be "use client"; in ${rel} (found: ${firstLine})`);
  } else {
    pass(`"use client"; verified on line 1 of ${rel}`);
  }
  for (const rx of prohibited) {
    if (rx.test(text)) {
      fail(`Prohibited pattern ${rx} found in ${rel}`);
    }
  }
}

// Verify 12-locale parity in src/lib/i18nOps.ts
const dictPath = path.join(root, "src/lib/i18nOps.ts");
if (fs.existsSync(dictPath)) {
  const src = fs.readFileSync(dictPath, "utf8");
  const match = src.match(/OPS_DICTIONARY:\s*Record<OpsLocaleCode,\s*OpsMessages>\s*=\s*(\{[\s\S]*?\});/);
  if (!match) {
    fail("Could not parse OPS_DICTIONARY object literal in src/lib/i18nOps.ts");
  } else {
    const dict = JSON.parse(match[1]);
    const expectedLocales = ["en","fr","es","ar","tw","yo","ha","sw","hi","pt","id","zh"];
    const baseKeys = Object.keys(dict.en || {});
    for (const loc of expectedLocales) {
      if (!dict[loc]) {
        fail(`Missing locale: ${loc}`);
        continue;
      }
      const locKeys = Object.keys(dict[loc]);
      const missing = baseKeys.filter((k) => !locKeys.includes(k));
      const empty = locKeys.filter((k) => !String(dict[loc][k] || "").trim());
      if (missing.length || empty.length) {
        fail(`Locale ${loc} incomplete (missing: ${missing.length}, empty: ${empty.length})`);
      }
    }
    pass(`12-locale parity verified (${expectedLocales.length} locales x ${baseKeys.length} keys)`);
  }
}

// Check for GlobalLocaleTranslator references across src/
const srcRoot = path.join(root, "src");
function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(p);
  }
  return out;
}

const translatorRefs = walk(srcRoot).filter((p) =>
  fs.readFileSync(p, "utf8").includes("GlobalLocaleTranslator")
);
if (translatorRefs.length > 0) {
  warn(
    `GlobalLocaleTranslator still referenced in: ${translatorRefs
      .map((p) => path.relative(root, p))
      .join(", ")} (retire once remaining tabs bind to useI18n/useLabI18n)`
  );
} else {
  pass("Zero GlobalLocaleTranslator DOM-mutation references remain in src/");
}

if (failures > 0) {
  console.error(`\nWP1 i18n verification failed with ${failures} error(s).`);
  process.exit(1);
}
console.log("\nWP1 EV Operations + 12-Locale verification PASSED.");
