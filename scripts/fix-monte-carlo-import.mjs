import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const compPath = path.join(root, "src", "components", "QuantumCarbonOptimizer.tsx");
if (!fs.existsSync(compPath)) {
  console.error("ERROR: src/components/QuantumCarbonOptimizer.tsx not found.");
  process.exit(1);
}

let src = fs.readFileSync(compPath, "utf8");

// 1. Remove misplaced type ChunkedMcState from quantumQubo import if present
src = src.replace(
  /(import\s*\{[\s\S]*?)\s*type ChunkedMcState,\s*([\s\S]*?\}\s*from\s*["']@\/lib\/quantumQubo["'])/,
  "$1$2"
);

// 2. Add type ChunkedMcState into @/lib/monteCarloEngine import if not already there
const mcImportMatch = src.match(/import\s*\{[\s\S]*?\}\s*from\s*["']@\/lib\/monteCarloEngine["'];?/);
if (mcImportMatch) {
  if (!/\bChunkedMcState\b/.test(mcImportMatch[0])) {
    const fixed = mcImportMatch[0].replace(/\{\s*/, "{\n  type ChunkedMcState,\n  ");
    src = src.replace(mcImportMatch[0], fixed);
  }
} else {
  src = 'import { type ChunkedMcState } from "@/lib/monteCarloEngine";\n' + src;
}

fs.writeFileSync(compPath, src, "utf8");
console.log("Moved type ChunkedMcState into @/lib/monteCarloEngine import.");