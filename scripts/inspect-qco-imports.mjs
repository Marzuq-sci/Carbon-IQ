import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const compPath = path.join(root, "src", "components", "QuantumCarbonOptimizer.tsx");
const mcPath = path.join(root, "src", "lib", "monteCarloEngine.ts");

const qcoSrc = fs.readFileSync(compPath, "utf8");
const mcSrc = fs.readFileSync(mcPath, "utf8");

console.log("--- Top 30 lines of QuantumCarbonOptimizer.tsx ---");
qcoSrc.split(/\r?\n/).slice(0, 30).forEach((l, i) => console.log(`${String(i + 1).padStart(2, "0")}: ${l}`));

console.log("\n--- Exports in monteCarloEngine.ts ---");
mcSrc.split(/\r?\n/).filter((l) => /^export\s+(interface|type|function|const)\s+/.test(l)).forEach((l) => console.log("  " + l));

// Repair: remove stray lines that are only `type ChunkedMcState,` and ensure a single clean import from @/lib/monteCarloEngine
const lines = qcoSrc.split(/\r?\n/);
let filtered = lines.filter((l) => l.trim() !== "type ChunkedMcState,");

const hasMcType = filtered.some((l) => l.includes("type ChunkedMcState"));
if (!hasMcType) {
  const mcFromIdx = filtered.findIndex((l) => l.includes("@/lib/monteCarloEngine"));
  if (mcFromIdx !== -1) {
    let openIdx = mcFromIdx;
    while (openIdx >= 0 && !filtered[openIdx].includes("import {")) openIdx--;
    if (openIdx >= 0) {
      filtered.splice(openIdx + 1, 0, "  type ChunkedMcState,");
    }
  } else {
    filtered.unshift('import type { ChunkedMcState } from "@/lib/monteCarloEngine";');
  }
}

fs.writeFileSync(compPath, filtered.join("\n"), "utf8");
console.log("\nNormalized ChunkedMcState import in QuantumCarbonOptimizer.tsx.");