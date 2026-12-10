#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const i18nPath = path.join(root, "src", "lib", "i18n.ts");
const gltPath = path.join(root, "src", "components", "GlobalLocaleTranslator.tsx");

if (!fs.existsSync(i18nPath)) {
  console.error("[FAIL] src/lib/i18n.ts not found. Run from C:\\Projects\\carboniq-web");
  process.exit(1);
}

// 1. Unhook GlobalLocaleTranslator from src/lib/i18n.ts (preserving clean UTF-8 without BOM)
let src = fs.readFileSync(i18nPath, "utf8").replace(/^\uFEFF/, "");
const before = src;

src = src.replace(
  /^import\s+GlobalLocaleTranslator\s+from\s+["']\.\.\/components\/GlobalLocaleTranslator["'];?\r?\n/m,
  ""
);
src = src.replace(
  /React\.createElement\(\s*I18nContext\.Provider\s*,\s*\{\s*value\s*\}\s*,\s*React\.createElement\(\s*GlobalLocaleTranslator\s*\)\s*,\s*children\s*\)/g,
  "React.createElement(I18nContext.Provider, { value }, children)"
);

if (src !== before) {
  fs.writeFileSync(i18nPath, src, "utf8");
  console.log("[PASS] Unhooked GlobalLocaleTranslator from src/lib/i18n.ts");
} else {
  console.log("[PASS] src/lib/i18n.ts already clean of GlobalLocaleTranslator");
}

// 2. Remove src/components/GlobalLocaleTranslator.tsx
if (fs.existsSync(gltPath)) {
  fs.unlinkSync(gltPath);
  console.log("[PASS] Removed retired src/components/GlobalLocaleTranslator.tsx");
} else {
  console.log("[PASS] src/components/GlobalLocaleTranslator.tsx already removed");
}

// 3. Scan src/ to verify zero remaining references
const hits = [];
function scan(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) scan(p);
    else if (/\.(ts|tsx|js|jsx|mjs)$/.test(e.name)) {
      const txt = fs.readFileSync(p, "utf8");
      if (txt.includes("GlobalLocaleTranslator")) hits.push(path.relative(root, p));
    }
  }
}
scan(path.join(root, "src"));

if (hits.length > 0) {
  console.error("[FAIL] GlobalLocaleTranslator still referenced in:", hits.join(", "));
  process.exit(1);
}
console.log("[PASS] Zero references to GlobalLocaleTranslator remain in src/. Retirement complete.");
