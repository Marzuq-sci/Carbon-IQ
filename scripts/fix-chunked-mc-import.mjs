import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const compPath = path.join(root, "src", "components", "QuantumCarbonOptimizer.tsx");
if (!fs.existsSync(compPath)) {
  console.error("ERROR: src/components/QuantumCarbonOptimizer.tsx not found.");
  process.exit(1);
}

let src = fs.readFileSync(compPath, "utf8");

if (!/\bChunkedMcState\b/.test(src.replace(/useState<ChunkedMcState>/g, ""))) {
  // Ensure ChunkedMcState is imported from @/lib/monteCarloEngine
  const mcImportMatch = src.match(/import\s*\{[\s\S]*?\}\s*from\s*["']@\/lib\/monteCarloEngine["'];?/);
  if (mcImportMatch) {
    const updatedImport = mcImportMatch[0].replace(
      /\{\s*/,
      "{\n  type ChunkedMcState,\n  "
    );
    src = src.replace(mcImportMatch[0], updatedImport);
  } else {
    src = 'import { type ChunkedMcState } from "@/lib/monteCarloEngine";\n' + src;
  }
}

fs.writeFileSync(compPath, src, "utf8");
console.log("Ensured ChunkedMcState is imported in src/components/QuantumCarbonOptimizer.tsx.");