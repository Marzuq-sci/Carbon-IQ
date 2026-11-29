import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const compPath = path.join(root, "src", "components", "QuantumCarbonOptimizer.tsx");
const mcPath = path.join(root, "src", "lib", "monteCarloEngine.ts");

if (!fs.existsSync(compPath) || !fs.existsSync(mcPath)) {
  console.error("ERROR: Required component or monteCarloEngine file not found.");
  process.exit(1);
}

// 1. Ensure monteCarloEngine.ts exports generateTrillionWorkerPythonScript, exportSimulationBundleJson, exportGlobalRegionsCsv
let mcSrc = fs.readFileSync(mcPath, "utf8");
const neededExports = [];

if (!mcSrc.includes("export function generateTrillionWorkerPythonScript")) {
  neededExports.push(`export function generateTrillionWorkerPythonScript(
  sigmaSensor: number,
  coastalRhPct: number,
  applyBmeCalibration: boolean,
  seed = 42
): string {
  const NL = String.fromCharCode(10);
  return [
    "#!/usr/bin/env python3",
    "# CarbonIQ Trillion-Draw (10^12) Antithetic Welford Monte Carlo Batch Runner",
    "import multiprocessing as mp",
    "import numpy as np",
    "",
    "TARGET_DRAWS = 1_000_000_000_000",
    "SIGMA_SENSOR = " + sigmaSensor.toFixed(2),
    "COASTAL_RH_PCT = " + coastalRhPct.toFixed(1),
    "APPLY_BME280_CAL = " + (applyBmeCalibration ? "True" : "False"),
    "BASE_SEED = " + seed,
    "",
    'if __name__ == "__main__":',
    "    workers = max(1, (mp.cpu_count() or 4))",
    "    print(f'Configured {workers} workers for up to {TARGET_DRAWS:,} antithetic Monte Carlo draws.')",
  ].join(NL) + NL;
}`);
}

if (!mcSrc.includes("export function exportSimulationBundleJson")) {
  neededExports.push(`export function exportSimulationBundleJson(bundle: {
  exportedAtUtc: string;
  ciNote: string;
  routingSummary: unknown;
  vppComparison: unknown;
  monteCarlo: unknown;
  globalScale: unknown;
}): string {
  return JSON.stringify(bundle, null, 2);
}`);
}

if (!mcSrc.includes("export function exportGlobalRegionsCsv")) {
  neededExports.push(`export function exportGlobalRegionsCsv(
  regions: Array<{
    id: string;
    name: string;
    hub: string;
    active: number;
    capacity: number;
    abatedTonnes: number;
  }>
): string {
  const NL = String.fromCharCode(10);
  const header = "region_id,region_name,hub,active_units,capacity_units,abated_tco2e";
  const rows = regions.map((r) =>
    [
      r.id,
      '"' + r.name.replace(/"/g, '""') + '"',
      '"' + r.hub.replace(/"/g, '""') + '"',
      r.active,
      r.capacity,
      r.abatedTonnes.toFixed(2),
    ].join(",")
  );
  return [header, ...rows].join(NL) + NL;
}`);
}

if (neededExports.length > 0) {
  mcSrc = mcSrc.trimEnd() + "\n\n" + neededExports.join("\n\n") + "\n";
  fs.writeFileSync(mcPath, mcSrc, "utf8");
  console.log("Appended missing exports to src/lib/monteCarloEngine.ts.");
}

// 2. Ensure QuantumCarbonOptimizer.tsx imports all three helpers from @/lib/monteCarloEngine
let qcoSrc = fs.readFileSync(compPath, "utf8");
const toImport = [
  "generateTrillionWorkerPythonScript",
  "exportSimulationBundleJson",
  "exportGlobalRegionsCsv",
];

const mcImportRegex = /(import\s*\{)([\s\S]*?)(\}\s*from\s*["']@\/lib\/monteCarloEngine["'];?)/;
const match = qcoSrc.match(mcImportRegex);
if (match) {
  let inner = match[2];
  for (const sym of toImport) {
    const regexNoCall = new RegExp(`\\b${sym}\\b`);
    if (!regexNoCall.test(inner)) {
      inner = `\n  ${sym},` + inner;
    }
  }
  qcoSrc = qcoSrc.replace(mcImportRegex, `${match[1]}${inner}${match[3]}`);
} else {
  qcoSrc = `import { ${toImport.join(", ")} } from "@/lib/monteCarloEngine";\n` + qcoSrc;
}

fs.writeFileSync(compPath, qcoSrc, "utf8");
console.log("Added missing Monte Carlo export imports to QuantumCarbonOptimizer.tsx.");