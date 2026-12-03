import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", ".git", ".next", "out", "dist", "build", "secrets"].includes(entry.name)) continue;
      out.push(...walk(full));
    } else if (/\.(ts|tsx|js|jsx|mjs|md|json|css)$/.test(entry.name) && !entry.name.includes(".bak.")) {
      out.push(full);
    }
  }
  return out;
}

// 1. Ensure BeautyAdShowcaseView.* is removed anywhere under src/
for (const file of walk(path.join(root, "src"))) {
  if (/^BeautyAdShowcaseView\.(ts|tsx|js|jsx)$/i.test(path.basename(file))) {
    fs.unlinkSync(file);
    console.log("[DELETE]", path.relative(root, file));
  }
}

// 2. Fix inline literal `n imports and strip any remaining BeautyAdShowcaseView references
for (const file of walk(path.join(root, "src"))) {
  const before = fs.readFileSync(file, "utf8");
  let after = before
    // Strip inline or standalone BeautyAdShowcaseView import (including corrupted `r`n / `n prefixes)
    .replace(/(?:`r|`n|\r|\n)*[ \t]*import\s+[^\n\r;]*BeautyAdShowcaseView[^\n\r;]*;?/g, "")
    .replace(/(?:`r|`n|\r|\n)*[ \t]*export\s+[^\n\r;]*BeautyAdShowcaseView[^\n\r;]*;?/g, "")
    // Repair any other literal PowerShell `r`n or `n injected right after ; } or >
    .replace(/([;}>])`r?`n/g, "$1\n")
    // Replace any remaining JSX tag with null
    .replace(/<BeautyAdShowcaseView\b[\s\S]*?\/>/g, "null");

  if (after !== before) {
    fs.writeFileSync(file, after, "utf8");
    console.log("[FIX]", path.relative(root, file));
  }
}

// 3. Hard verification scan across src/ and docs/
const blockedTerm = new RegExp(["r","a","u","d","a"].join("") + "|055\\s*020\\s*5691|26614149354945473|BeautyAdShowcaseView", "i");
const piiTerm = /0481081742|0597212322|MARZUQ YUSSIF ETSIE ADAM/i;
let failures = 0;

for (const folder of ["src", "docs"]) {
  for (const file of walk(path.join(root, folder))) {
    if (path.basename(file) === "ADMIN_RUNBOOK.enc.json") continue;
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    lines.forEach((line, idx) => {
      if (blockedTerm.test(line)) {
        console.error(`[REMAINING] ${path.relative(root, file)}:${idx + 1} -> ${line.trim().slice(0, 120)}`);
        failures++;
      }
      if (piiTerm.test(line)) {
        console.error(`[REMAINING PII] ${path.relative(root, file)}:${idx + 1}`);
        failures++;
      }
    });
  }
}

if (failures > 0) {
  console.error(`[FAIL] ${failures} remaining match(es) found.`);
  process.exit(1);
}
console.log("[PASS] Zero BeautyAdShowcaseView, external showcase, or raw PII references remain in src/ and docs/.");
