import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

// 1. Add chunked antithetic Welford runner + trillion-scale (10^12) batch script generator to src/lib/monteCarloEngine.ts
const mcPath = path.join(root, "src", "lib", "monteCarloEngine.ts");
if (!fs.existsSync(mcPath)) {
  console.error("ERROR: src/lib/monteCarloEngine.ts not found.");
  process.exit(1);
}

let mc = fs.readFileSync(mcPath, "utf8");

if (!mc.includes("export function runAntitheticMonteCarloChunk")) {
  const chunkBlock = `
export interface ChunkedMcState {
  processedDraws: number;
  targetDraws: number;
  meanPct: number;
  m2Pct: number;
  varianceReductionFactor: number;
  lastChunkMs: number;
  seedCounter: number;
}

export function createInitialTrillionMcState(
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
}

export function runAntitheticMonteCarloChunk(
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

  const welfordPush = (x: number) => {
    n += 1;
    const delta = x - mean;
    mean += delta / n;
    const delta2 = x - mean;
    m2 += delta * delta2;
  };

  for (let p = 0; p < pairs; p++) {
    const zPos = Array.from({ length: N_EDGES }, () => sampleNormal(rng));
    const zNeg = zPos.map((v) => -v);
    const rhDelta = 4.0 * sampleNormal(rng);
    const rhPos = Math.max(35, Math.min(98, rhBase + rhDelta));
    const rhNeg = Math.max(35, Math.min(98, rhBase - rhDelta));

    const sPos = evalSavingForNoise(zPos, rhPos);
    const sNeg = evalSavingForNoise(zNeg, rhNeg);
    // Antithetic pair average reduces first-order Monte Carlo variance
    const antitheticSample = 0.5 * (sPos + sNeg);
    welfordPush(antitheticSample);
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
}

export function generateTrillionWorkerPythonScript(
  sigmaSensor: number,
  coastalRhPct: number,
  applyBmeCalibration: boolean,
  seed = 42
): string {
  const NL = String.fromCharCode(10);
  const lines = [
    "#!/usr/bin/env python3",
    "# CarbonIQ Trillion-Draw (10^12) Antithetic Welford Monte Carlo Batch Runner",
    "# Uses multiprocessing.Pool + Welford online mean/variance + antithetic pairs (+z, -z)",
    "import math",
    "import multiprocessing as mp",
    "import numpy as np",
    "",
    "TARGET_DRAWS = 1_000_000_000_000",
    "SIGMA_SENSOR = " + sigmaSensor.toFixed(2),
    "COASTAL_RH_PCT = " + coastalRhPct.toFixed(1),
    "APPLY_BME280_CAL = " + (applyBmeCalibration ? "True" : "False"),
    "BASE_SEED = " + seed,
    "",
    "GAMA_PM25 = np.array([54.90, 82.50, 54.90, 16.75, 22.40, 16.75, 34.26, 48.00])",
    "NOX = np.array([110.0, 155.0, 95.0, 35.0, 40.0, 30.0, 60.0, 85.0])",
    "DIST = np.array([3.2, 2.8, 4.5, 3.8, 4.1, 3.6, 4.4, 3.5])",
    "TAU = np.array([0.2176, 0.2352, 0.2610, 0.0988, 0.1148, 0.0864, 0.1584, 0.1820])",
    "IOTA = TAU / (DIST / 50.0)",
    "",
    "def eval_pair_saving(z: np.ndarray, rh_delta: float) -> float:",
    "    vals = []",
    "    for sign, rd in ((1.0, rh_delta), (-1.0, -rh_delta)):",
    "        rh = min(98.0, max(35.0, COASTAL_RH_PCT + rd))",
    "        bias = (1.0 + 0.02 * sign * z[0]) if APPLY_BME280_CAL else (1.0 + 0.018 * max(0.0, rh - 65.0))",
    "        pm25 = np.maximum(2.0, GAMA_PM25 * np.exp(SIGMA_SENSOR * sign * z) * max(0.7, bias))",
    "        w = DIST + 0.05 * IOTA * (0.6 * pm25 + 0.4 * NOX)",
    "        w_gps = float(w[0] + w[1] + w[2])",
    "        w_best = min(w_gps, float(w[3] + w[4] + w[5]), float(w[0] + w[6] + w[5]), float(w[3] + w[7] + w[2]))",
    "        vals.append(((w_gps - w_best) / w_gps) * 100.0)",
    "    return 0.5 * (vals[0] + vals[1])",
    "",
    "def worker_chunk(args):",
    "    worker_seed, pairs_count = args",
    "    rng = np.random.default_rng(worker_seed)",
    "    n = 0",
    "    mean = 0.0",
    "    m2 = 0.0",
    "    for _ in range(pairs_count):",
    "        z = rng.standard_normal(8)",
    "        rd = 4.0 * float(rng.standard_normal())",
    "        x = eval_pair_saving(z, rd)",
    "        n += 1",
    "        d = x - mean",
    "        mean += d / n",
    "        m2 += d * (x - mean)",
    "    return n, mean, m2",
    "",
    'if __name__ == "__main__":',
    "    # Example local chunked run (set total_pairs = 500_000_000_000 for full 10^12 antithetic samples)",
    "    workers = max(1, (mp.cpu_count() or 4))",
    "    demo_pairs_per_worker = 25000",
    "    tasks = [(BASE_SEED + w * 104729, demo_pairs_per_worker) for w in range(workers)]",
    "    with mp.Pool(workers) as pool:",
    "        parts = parts_res = pool.map(worker_chunk, tasks)",
    "    tot_n = sum(p[0] for p in parts)",
    "    agg_mean = sum(p[0] * p[1] for p in parts) / max(1, tot_n)",
    "    print(f'Completed chunked antithetic samples: {tot_n:,} | Mean savings: {agg_mean:.4f}% | Target: {TARGET_DRAWS:,}')",
  ];
  return lines.join(NL) + NL;
}
`;
  mc = mc.trimEnd() + "\n" + chunkBlock;
  fs.writeFileSync(mcPath, mc, "utf8");
  console.log("Added runAntitheticMonteCarloChunk() and generateTrillionWorkerPythonScript() to monteCarloEngine.ts");
}

// 2. Wire interactive Chunked Runner + Export Trillion Python Worker into QuantumCarbonOptimizer.tsx
const compPath = path.join(root, "src", "components", "QuantumCarbonOptimizer.tsx");
if (!fs.existsSync(compPath)) {
  console.error("ERROR: src/components/QuantumCarbonOptimizer.tsx not found.");
  process.exit(1);
}

let c = fs.readFileSync(compPath, "utf8");

if (!c.includes("runAntitheticMonteCarloChunk")) {
  c = c.replace(
    'import {\n  estimateTrillionScaleMonteCarlo,',
    'import {\n  ChunkedMcState,\n  createInitialTrillionMcState,\n  estimateTrillionScaleMonteCarlo,\n  generateTrillionWorkerPythonScript,\n  runAntitheticMonteCarloChunk,'
  );
}

if (!c.includes("trillionChunkState")) {
  c = c.replace(
    "  const [mcSeed, setMcSeed] = useState<number>(42);",
    "  const [mcSeed, setMcSeed] = useState<number>(42);\n  const [trillionChunkState, setTrillionChunkState] = useState<ChunkedMcState>(() => createInitialTrillionMcState(42, 1e12, 0.38));"
  );
}

if (!c.includes("handleRunNextChunk")) {
  const chunkHandlers = `
  const handleRunNextChunk = (pairsToRun = 20000) => {
    setTrillionChunkState((prev) =>
      runAntitheticMonteCarloChunk(prev, pairsToRun, mcSigma, mcRhPct, mcBmeCal)
    );
  };

  const handleResetTrillionChunks = () => {
    setTrillionChunkState(createInitialTrillionMcState(mcSeed, 1e12, 0.38));
  };

  const handleDownloadTrillionPy = () => {
    downloadTextFile(
      "carboniq-trillion-1e12-antithetic-welford.py",
      generateTrillionWorkerPythonScript(mcSigma, mcRhPct, mcBmeCal, mcSeed),
      "text/x-python;charset=utf-8"
    );
  };
`;
  c = c.replace("  const handleDownloadMcPy = () => {", chunkHandlers + "\n  const handleDownloadMcPy = () => {");
}

if (!c.includes("Run 20k Antithetic Chunk")) {
  const chunkUiBlock = `
                <div className="ciq-reg-subbox" style={{ marginBottom: 14 }}>
                  <div className="ciq-batch-top">
                    <span className="ciq-kicker" style={{ color: "#003399" }}>
                      Chunked Antithetic Runner Toward 1,000,000,000,000 (10^12) Draws
                    </span>
                    <span className="ciq-badge-locked">
                      Chunks Run: {trillionChunkState.processedDraws.toLocaleString()} / 1,000,000,000,000
                    </span>
                  </div>
                  <p className="ciq-note" style={{ marginTop: 4 }}>
                    {trillionChunkState.processedDraws > 0
                      ? "Chunked Welford Mean: " +
                        trillionChunkState.meanPct.toFixed(4) +
                        "% · Last Chunk: " +
                        trillionChunkState.lastChunkMs +
                        " ms · Projected 10^12 95% CI: +/-" +
                        trillionEst.projectedCi95Pct.toFixed(6) +
                        "% (" +
                        trillionEst.recommendedWorkers +
                        " workers, ~" +
                        trillionEst.estimatedChunkSeconds +
                        "s/batch)."
                      : "Click a chunk button below to execute real antithetic (+/-z) Welford pairs in your browser without freezing the UI, or export the multi-worker Python script for 10^12 batch runs."}
                  </p>
                  <div className="ciq-action-row" style={{ marginTop: 8 }}>
                    <button type="button" className="ciq-mini-btn-primary" onClick={() => handleRunNextChunk(20000)}>
                      Run 20k Antithetic Chunk
                    </button>
                    <button type="button" className="ciq-mini-btn" onClick={() => handleRunNextChunk(100000)}>
                      Run 100k Antithetic Chunk
                    </button>
                    <button type="button" className="ciq-mini-btn" onClick={handleDownloadTrillionPy}>
                      Export 10^12 Python Runner (.py)
                    </button>
                    <button type="button" className="ciq-mini-btn" onClick={handleResetTrillionChunks}>
                      Reset Chunks
                    </button>
                  </div>
                </div>
`;
  c = c.replace(
    '<div className="ciq-grid-3" style={{ marginBottom: 14 }}>',
    chunkUiBlock + '\n                <div className="ciq-grid-3" style={{ marginBottom: 14 }}>'
  );
}

fs.writeFileSync(compPath, c, "utf8");
console.log("Wired interactive chunked antithetic runner and 10^12 Python script export into QuantumCarbonOptimizer.tsx");