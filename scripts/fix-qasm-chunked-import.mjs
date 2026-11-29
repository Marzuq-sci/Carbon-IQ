import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const compPath = path.join(root, "src", "components", "QuantumCarbonOptimizer.tsx");
if (!fs.existsSync(compPath)) {
  console.error("ERROR: src/components/QuantumCarbonOptimizer.tsx not found.");
  process.exit(1);
}

const lines = fs.readFileSync(compPath, "utf8").split(/\r?\n/);

// 1. Remove any line that is just `type ChunkedMcState,`
let cleaned = lines.filter((line) => line.trim() !== "type ChunkedMcState,");

// 2. Ensure `type ChunkedMcState,` is right after `import {` for `@/lib/monteCarloEngine`
const mcIdx = cleaned.findIndex((line) => line.includes("@/lib/monteCarloEngine"));
if (mcIdx !== -1) {
  let openIdx = mcIdx;
  while (openIdx >= 0 && !cleaned[openIdx].includes("import {")) {
    openIdx--;
  }
  if (openIdx >= 0) {
    const blockSlice = cleaned.slice(openIdx, mcIdx + 1).join("\n");
    if (!blockSlice.includes("ChunkedMcState")) {
      cleaned.splice(openIdx + 1, 0, "  type ChunkedMcState,");
    }
  }
}

fs.writeFileSync(compPath, cleaned.join("\n"), "utf8");
console.log("Cleaned ChunkedMcState import line-by-line.");