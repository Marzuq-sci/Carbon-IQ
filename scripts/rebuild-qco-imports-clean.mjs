import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const compPath = path.join(root, "src", "components", "QuantumCarbonOptimizer.tsx");
const mcPath = path.join(root, "src", "lib", "monteCarloEngine.ts");
const qPath = path.join(root, "src", "lib", "quantumQubo.ts");
const vnaPath = path.join(root, "src", "lib", "variationalNeuralAnnealing.ts");
const g10kPath = path.join(root, "src", "lib", "global10kCarbon.ts");

if (!fs.existsSync(compPath)) {
  console.error("ERROR: src/components/QuantumCarbonOptimizer.tsx not found.");
  process.exit(1);
}

const rawSrc = fs.readFileSync(compPath, "utf8");
const lines = rawSrc.split(/\r?\n/);

// Find the first top-level declaration after the import section
const declIdx = lines.findIndex((line) =>
  /^(export\s+(default\s+)?(function|const|type|interface|class)\b|function\s+|const\s+[A-Z_]|type\s+[A-Z]|interface\s+[A-Z])/.test(line)
);

if (declIdx === -1) {
  console.error("ERROR: Could not find component body declaration in QuantumCarbonOptimizer.tsx.");
  process.exit(1);
}

const bodyText = lines.slice(declIdx).join("\n");

const getExportedNames = (filePath) => {
  if (!fs.existsSync(filePath)) return [];
  const txt = fs.readFileSync(filePath, "utf8");
  const names = [];
  const re = /export\s+(?:async\s+)?(?:function|const|class|interface|type)\s+([A-Za-z0-9_]+)/g;
  let m;
  while ((m = re.exec(txt)) !== null) {
    names.push(m[1]);
  }
  return [...new Set(names)];
};

const knownFromModules = [
  { mod: "@/lib/quantumQubo", names: getExportedNames(qPath) },
  { mod: "@/lib/variationalNeuralAnnealing", names: getExportedNames(vnaPath) },
  { mod: "@/lib/monteCarloEngine", names: getExportedNames(mcPath) },
  { mod: "@/lib/global10kCarbon", names: getExportedNames(g10kPath) },
];

// Collect identifiers referenced in bodyText that are exported by our known modules
const usedByMod = new Map();
for (const entry of knownFromModules) {
  const used = entry.names.filter((sym) => new RegExp(`\\b${sym}\\b`).test(bodyText));
  if (used.length > 0) {
    usedByMod.set(entry.mod, used);
  }
}

const reactHooks = ["useCallback", "useEffect", "useMemo", "useRef", "useState"].filter((h) =>
  new RegExp(`\\b${h}\\b`).test(bodyText)
);

const headerLines = [];
headerLines.push(
  reactHooks.length > 0
    ? `import React, { ${reactHooks.join(", ")} } from "react";`
    : `import React from "react";`
);

for (const [mod, syms] of usedByMod.entries()) {
  headerLines.push(`import {\n  ${syms.join(",\n  ")},\n} from "${mod}";`);
}

if (/\bMomoCheckoutFulfillment\b/.test(bodyText)) {
  headerLines.push(`import MomoCheckoutFulfillment from "@/components/MomoCheckoutFulfillment";`);
}

// Also preserve any other clean `import ... from ...;` lines from the original header that don't belong to the rebuilt modules
const managedMods = new Set([
  "react",
  "@/lib/quantumQubo",
  "@/lib/variationalNeuralAnnealing",
  "@/lib/monteCarloEngine",
  "@/lib/global10kCarbon",
  "@/components/MomoCheckoutFulfillment",
]);

const origHeader = lines.slice(0, declIdx).join("\n");
const extraImports = [];
const fullImportRe = /import\s+[\s\S]*?\s+from\s+["']([^"']+)["'];?/g;
let impMatch;
while ((impMatch = fullImportRe.exec(origHeader)) !== null) {
  const modName = impMatch[1];
  if (!managedMods.has(modName)) {
    extraImports.push(impMatch[0].trim());
  }
}
if (extraImports.length > 0) {
  headerLines.push(...[...new Set(extraImports)]);
}

const rebuilt = headerLines.join("\n") + "\n\n" + bodyText;
fs.writeFileSync(compPath, rebuilt, "utf8");
console.log("Rebuilt clean import header for src/components/QuantumCarbonOptimizer.tsx.");