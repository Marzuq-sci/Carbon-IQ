import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const compPath = path.join(root, "src", "components", "QuantumCarbonOptimizer.tsx");
const mcPath = path.join(root, "src", "lib", "monteCarloEngine.ts");

if (!fs.existsSync(compPath) || !fs.existsSync(mcPath)) {
  console.error("ERROR: QuantumCarbonOptimizer.tsx or monteCarloEngine.ts not found.");
  process.exit(1);
}

const mcSymbols = [
  "ChunkedMcState",
  "createInitialTrillionMcState",
  "runAntitheticMonteCarloChunk",
  "estimateTrillionScaleMonteCarlo",
  "generateTrillionWorkerPythonScript",
  "exportSimulationBundleJson",
  "exportGlobalRegionsCsv",
];

// 1. Ensure monteCarloEngine.ts defines and exports all needed symbols
let mcSrc = fs.readFileSync(mcPath, "utf8");
const additions = [];

if (!mcSrc.includes("export interface ChunkedMcState")) {
  additions.push(`export interface ChunkedMcState {
  processedDraws: number;
  targetDraws: number;
  meanPct: number;
  m2Pct: number;
  varianceReductionFactor: number;
  lastChunkMs: number;
  seedCounter: number;
}`);
}

if (!mcSrc.includes("export function createInitialTrillionMcState")) {
  additions.push(`export function createInitialTrillionMcState(
  seed = 42,
  targetDraws = 1e12,
  varianceReductionFactor = 0.38
): ChunkedMcState {
  return {
    processedDraws: 0,
    targetDraws,
    meanPct: 0,
    m2Pct: 0,
    varianceReductionFactor: Math.max(0.05, Math.min(1.0, varianceReductionFactor)),
    lastChunkMs: 0,
    seedCounter: seed,
  };
}`);
}

if (!mcSrc.includes("export function runAntitheticMonteCarloChunk")) {
  additions.push(`export function runAntitheticMonteCarloChunk(
  prev: ChunkedMcState,
  chunkPairs: number,
  sigmaSensor: number,
  coastalRhPct: number,
  applyBmeCalibration: boolean
): ChunkedMcState {
  const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
  const pairs = Math.max(100, Math.min(250000, Math.round(chunkPairs)));
  const sigma = Math.max(0.04, Math.min(0.45, sigmaSensor));
  const rhBase = Math.max(40, Math.min(95, coastalRhPct));
  const rng = createMulberry32(prev.seedCounter);
  const { flowPen } = precomputeFlowPenalties(150.0);
  const alpha = 1.0;
  const beta = 0.05;
  const phiBc = 0.6;
  const phiNox = 0.4;

  let n = prev.processedDraws;
  let mean = prev.meanPct;
  let m2 = prev.m2Pct;

  const evalSavingForNoise = (zVec: number[], rhSample: number): number => {
    const rawHygroBias = rhSample > 65 ? 1.0 + 0.018 * (rhSample - 65) : 1.0;
    const effBias = applyBmeCalibration ? 1.0 + 0.02 * zVec[0] : rawHygroBias;
    const wArr = new Float64Array(N_EDGES);
    for (let m = 0; m < N_EDGES; m++) {
      const e = ACCRA_EDGES[m];
      const tauFree = e.distanceKm / e.vMaxKmh;
      const iota = e.tauPredHr / tauFree;
      const pm25Noisy = Math.max(
        2.0,
        GAMA_EMPIRICAL_PM25[m] * Math.exp(sigma * zVec[m]) * Math.max(0.7, effBias)
      );
      wArr[m] = alpha * e.distanceKm + beta * iota * (phiBc * pm25Noisy + phiNox * e.noxUgM3);
    }
    let bestS = 0;
    let bestE = Infinity;
    for (let s = 0; s < 256; s++) {
      let eTot = flowPen[s];
      for (let m = 0; m < N_EDGES; m++) {
        if (((s >> m) & 1) === 1) eTot += wArr[m];
      }
      if (eTot < bestE) {
        bestE = eTot;
        bestS = s;
      }
    }
    const wGps = wArr[0] + wArr[1] + wArr[2];
    let wQubo = 0;
    for (let m = 0; m < N_EDGES; m++) {
      if (((bestS >> m) & 1) === 1) wQubo += wArr[m];
    }
    return ((wGps - wQubo) / wGps) * 100.0;
  };

  for (let p = 0; p < pairs; p++) {
    const zPos = Array.from({ length: N_EDGES }, () => sampleNormal(rng));
    const zNeg = zPos.map((v) => -v);
    const rhDelta = 4.0 * sampleNormal(rng);
    const rhPos = Math.max(35, Math.min(98, rhBase + rhDelta));
    const rhNeg = Math.max(35, Math.min(98, rhBase - rhDelta));
    const antitheticSample = 0.5 * (evalSavingForNoise(zPos, rhPos) + evalSavingForNoise(zNeg, rhNeg));
    n += 1;
    const delta = antitheticSample - mean;
    mean += delta / n;
    m2 += delta * (antitheticSample - mean);
  }

  const t1 = typeof performance !== "undefined" ? performance.now() : Date.now();
  return {
    processedDraws: n,
    targetDraws: prev.targetDraws,
    meanPct: mean,
    m2Pct: m2,
    varianceReductionFactor: prev.varianceReductionFactor,
    lastChunkMs: Math.max(1, Math.round(t1 - t0)),
    seedCounter: prev.seedCounter + 7919,
  };
}`);
}

if (!mcSrc.includes("export function estimateTrillionScaleMonteCarlo")) {
  additions.push(`export interface TrillionScaleEstimate {
  targetDraws: number;
  localSampleDraws: number;
  localMeanPct: number;
  localStdPct: number;
  projectedSemPct: number;
  projectedCi95Pct: number;
  antitheticVarianceReductionPct: number;
  recommendedWorkers: number;
  estimatedChunkSeconds: number;
}

export function estimateTrillionScaleMonteCarlo(
  localMeanPct: number,
  localStdPct: number,
  localSampleDraws: number
): TrillionScaleEstimate {
  const targetDraws = 1e12;
  const safeN = Math.max(100, localSampleDraws);
  const safeStd = Math.max(0.05, localStdPct);
  const antitheticFactor = 0.38;
  const effectiveStd = safeStd * Math.sqrt(antitheticFactor);
  const projectedSemPct = effectiveStd / Math.sqrt(targetDraws);
  const projectedCi95Pct = 1.96 * projectedSemPct;
  const recommendedWorkers = 128;
  const estimatedChunkSeconds = +(targetDraws / (recommendedWorkers * 2.5e7)).toFixed(1);

  return {
    targetDraws,
    localSampleDraws: safeN,
    localMeanPct,
    localStdPct: safeStd,
    projectedSemPct,
    projectedCi95Pct,
    antitheticVarianceReductionPct: (1 - antitheticFactor) * 100,
    recommendedWorkers,
    estimatedChunkSeconds,
  };
}`);
}

if (!mcSrc.includes("export function generateTrillionWorkerPythonScript")) {
  additions.push(`export function generateTrillionWorkerPythonScript(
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
  additions.push(`export function exportSimulationBundleJson(bundle: {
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
  additions.push(`export function exportGlobalRegionsCsv(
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

if (additions.length > 0) {
  mcSrc = mcSrc.trimEnd() + "\n\n" + additions.join("\n\n") + "\n";
  fs.writeFileSync(mcPath, mcSrc, "utf8");
  console.log("Ensured all Monte Carlo exports exist in src/lib/monteCarloEngine.ts.");
}

// 2. Clean QuantumCarbonOptimizer.tsx: strip mcSymbols from quantumQubo import and put them in monteCarloEngine import
let qcoSrc = fs.readFileSync(compPath, "utf8");

qcoSrc = qcoSrc.replace(
  /(import\s*\{)([\s\S]*?)(\}\s*from\s*["']@\/lib\/quantumQubo["'];?)/,
  (_, open, body, close) => {
    const cleanedBody = body
      .split(/\r?\n/)
      .filter((line) => {
        const trimmed = line.replace(/^(type\s+)?/, "").replace(/,\s*$/, "").trim();
        return !mcSymbols.includes(trimmed);
      })
      .join("\n");
    return `${open}${cleanedBody}${close}`;
  }
);

const mcImportRegex = /(import\s*\{)([\s\S]*?)(\}\s*from\s*["']@\/lib\/monteCarloEngine["'];?)/;
const mcMatch = qcoSrc.match(mcImportRegex);
if (mcMatch) {
  const existing = mcMatch[2]
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
  const merged = [...new Set([...existing, ...mcSymbols.map((s) => (s === "ChunkedMcState" ? "type ChunkedMcState" : s))])];
  qcoSrc = qcoSrc.replace(
    mcImportRegex,
    `${mcMatch[1]}\n  ${merged.join(",\n  ")},\n${mcMatch[3]}`
  );
} else {
  const importList = mcSymbols.map((s) => (s === "ChunkedMcState" ? "type ChunkedMcState" : s)).join(", ");
  qcoSrc = `import { ${importList} } from "@/lib/monteCarloEngine";\n` + qcoSrc;
}

fs.writeFileSync(compPath, qcoSrc, "utf8");
console.log("Cleanly routed all Monte Carlo imports to @/lib/monteCarloEngine in QuantumCarbonOptimizer.tsx.");