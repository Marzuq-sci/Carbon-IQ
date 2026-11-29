import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const compPath = path.join(root, "src", "components", "QuantumCarbonOptimizer.tsx");
if (!fs.existsSync(compPath)) {
  console.error("ERROR: src/components/QuantumCarbonOptimizer.tsx not found.");
  process.exit(1);
}

let src = fs.readFileSync(compPath, "utf8");

// 1. Ensure MomoCheckoutFulfillment default import exists
if (!/\bMomoCheckoutFulfillment\b/.test(src.replace(/<MomoCheckoutFulfillment/g, ""))) {
  src = src.replace(
    /import\s*\{[\s\S]*?\}\s*from\s*["']@\/lib\/global10kCarbon["'];?/,
    (match) => match + '\nimport MomoCheckoutFulfillment from "@/components/MomoCheckoutFulfillment";'
  );
}

// 2. Ensure estimateTrillionScaleMonteCarlo is in @/lib/monteCarloEngine import
if (!/\bestimateTrillionScaleMonteCarlo\b/.test(src.replace(/trillionEst/g, ""))) {
  const mcMatch = src.match(/import\s*\{[\s\S]*?\}\s*from\s*["']@\/lib\/monteCarloEngine["'];?/);
  if (mcMatch) {
    const updatedMcImport = mcMatch[0].replace(/\{\s*/, "{\n  estimateTrillionScaleMonteCarlo,\n  ");
    src = src.replace(mcMatch[0], updatedMcImport);
  }
}

// 3. Ensure trillionEst memo exists if referenced
if (/\btrillionEst\b/.test(src) && !/\bconst trillionEst\b/.test(src)) {
  const gamaHook = "const gamaMc = useMemo(() => runGamaTelemetryMonteCarlo(gamaConfig), [gamaConfig]);";
  if (src.includes(gamaHook)) {
    src = src.replace(
      gamaHook,
      gamaHook +
        "\n  const trillionEst = useMemo(\n    () => estimateTrillionScaleMonteCarlo(gamaMc.meanReductionPct, gamaMc.stdPct, gamaMc.config.frames),\n    [gamaMc]\n  );"
    );
  }
}

// 4. Explicitly type `granted: number` in onResearchPassUnlocked callback
src = src.replace(
  /onResearchPassUnlocked=\{\(\s*granted\s*\)\s*=>/g,
  "onResearchPassUnlocked={(granted: number) =>"
);

fs.writeFileSync(compPath, src, "utf8");
console.log("Repaired MomoCheckoutFulfillment import, estimateTrillionScaleMonteCarlo import/memo, and granted parameter type.");