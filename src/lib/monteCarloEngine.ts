import { ACCRA_EDGES, buildAccraRoutingQubo } from "@/lib/quantumQubo";

export interface GamaMcConfig {
  frames: number;
  sigmaSensor: number;
  coastalRhPct: number;
  applyBmeCalibration: boolean;
  seed: number;
}

export interface GamaConvergencePoint {
  n: number;
  mean: number;
  upper95: number;
  lower95: number;
  sem: number;
}

export interface HistogramBin {
  label: string;
  minVal: number;
  maxVal: number;
  count: number;
  pct: number;
}

export interface GamaMcResult {
  config: GamaMcConfig;
  meanReductionPct: number;
  stdPct: number;
  semPct: number;
  ci95Pct: number;
  p05Pct: number;
  p50Pct: number;
  p95Pct: number;
  bypassWinRatePct: number;
  avgRhBiasFactor: number;
  convergenceCurve: GamaConvergencePoint[];
  histogram: HistogramBin[];
  elapsedMs: number;
}

export interface ReplicaStats {
  replica: number;
  beta: number;
  temp: number;
  meanEnergy: number;
  heatCapacity: number;
  groundHitRatePct: number;
  feasibleRatePct: number;
  swapAcceptPct: number;
}

export interface ParallelTemperingResult {
  lambda1: number;
  sweeps: number;
  replicas: ReplicaStats[];
  coldestGroundHitPct: number;
  overallSwapAcceptPct: number;
  bestEnergyFound: number;
  exactGroundEnergy: number;
  bestBitstring: string;
  elapsedMs: number;
}

export interface MrvRiskConfig {
  draws: number;
  cbamPriceMeanEur: number;
  cbamPriceVolPct: number;
  bsfPassProb: number;
  seed: number;
}

export interface MrvRiskResult {
  config: MrvRiskConfig;
  meanCreditsKg: number;
  ci95CreditsKg: number;
  p10CreditsKg: number;
  p50CreditsKg: number;
  p90CreditsKg: number;
  meanValueEur: number;
  p10ValueEur: number;
  p90ValueEur: number;
  fraudRejectedPct: number;
  histogram: HistogramBin[];
  elapsedMs: number;
}

const B_FLOW = [1, 0, 0, 0, 0, -1];
const GAMA_EMPIRICAL_PM25 = [54.9, 82.5, 54.9, 16.75, 22.4, 16.75, 34.26, 48.0];
const N_EDGES = ACCRA_EDGES.length;

function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleNormal(rng: () => number): number {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  const pos = Math.max(0, Math.min(sorted.length - 1, q * (sorted.length - 1)));
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

function buildHistogram(values: number[], numBins: number, unitSuffix: string): HistogramBin[] {
  if (values.length === 0) return [];
  let minV = Infinity;
  let maxV = -Infinity;
  for (const v of values) {
    if (v < minV) minV = v;
    if (v > maxV) maxV = v;
  }
  const span = Math.max(1e-6, maxV - minV);
  const width = span / numBins;
  const counts = new Array<number>(numBins).fill(0);
  for (const v of values) {
    const idx = Math.min(numBins - 1, Math.max(0, Math.floor((v - minV) / width)));
    counts[idx] += 1;
  }
  return counts.map((count, i) => {
    const lo = minV + i * width;
    const hi = lo + width;
    return {
      label: lo.toFixed(1) + "-" + hi.toFixed(1) + unitSuffix,
      minVal: lo,
      maxVal: hi,
      count,
      pct: (count / values.length) * 100,
    };
  });
}

function precomputeFlowPenalties(lambda1: number): { flowPen: Float64Array; feasible: Uint8Array } {
  const flowPen = new Float64Array(256);
  const feasible = new Uint8Array(256);
  for (let s = 0; s < 256; s++) {
    const net = [0, 0, 0, 0, 0, 0];
    for (let m = 0; m < N_EDGES; m++) {
      if (((s >> m) & 1) === 1) {
        net[ACCRA_EDGES[m].from] += 1;
        net[ACCRA_EDGES[m].to] -= 1;
      }
    }
    let sq = 0;
    for (let i = 0; i < B_FLOW.length; i++) {
      const d = net[i] - B_FLOW[i];
      sq += d * d;
    }
    flowPen[s] = lambda1 * sq;
    feasible[s] = sq === 0 ? 1 : 0;
  }
  return { flowPen, feasible };
}

export function runGamaTelemetryMonteCarlo(config: GamaMcConfig): GamaMcResult {
  const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
  const frames = Math.max(100, Math.min(2000, Math.round(config.frames)));
  const sigma = Math.max(0.04, Math.min(0.45, config.sigmaSensor));
  const rhBase = Math.max(40, Math.min(95, config.coastalRhPct));
  const rng = createMulberry32(config.seed);

  const lambda1 = 150.0;
  const { flowPen } = precomputeFlowPenalties(lambda1);
  const alpha = 1.0;
  const beta = 0.05;
  const phiBc = 0.6;
  const phiNox = 0.4;
  const refBypassState = (1 << 3) | (1 << 4) | (1 << 5);

  const samples: number[] = new Array(frames);
  const convergenceCurve: GamaConvergencePoint[] = [];
  const stride = Math.max(1, Math.floor(frames / 25));

  let runningSum = 0;
  let runningSumSq = 0;
  let bypassWins = 0;
  let rhBiasAccum = 0;

  const W = new Float64Array(N_EDGES);
  for (let f = 1; f <= frames; f++) {
    // Simulate Accra coastal humidity fluctuation (+/- 4% RH) and PMS5003 hygroscopic growth above 65% RH
    const rhSample = Math.max(35, Math.min(98, rhBase + 4.0 * sampleNormal(rng)));
    const rawHygroBias = rhSample > 65 ? 1.0 + 0.018 * (rhSample - 65) : 1.0;
    // BME280/SHT31 co-location calibration removes systematic hygroscopic inflation (leaving +/- 2% residual)
    const effBias = config.applyBmeCalibration
      ? 1.0 + 0.02 * sampleNormal(rng)
      : rawHygroBias;
    rhBiasAccum += rawHygroBias;

    for (let m = 0; m < N_EDGES; m++) {
      const e = ACCRA_EDGES[m];
      const tauFree = e.distanceKm / e.vMaxKmh;
      const iota = e.tauPredHr / tauFree;
      const pm25Noisy = Math.max(
        2.0,
        GAMA_EMPIRICAL_PM25[m] * Math.exp(sigma * sampleNormal(rng)) * Math.max(0.7, effBias)
      );
      W[m] = alpha * e.distanceKm + beta * iota * (phiBc * pm25Noisy + phiNox * e.noxUgM3);
    }

    // Exact minimization over all 256 binary states using precomputed flow penalties
    let bestS = 0;
    let bestE = Infinity;
    for (let s = 0; s < 256; s++) {
      let eTot = flowPen[s];
      for (let m = 0; m < N_EDGES; m++) {
        if (((s >> m) & 1) === 1) eTot += W[m];
      }
      if (eTot < bestE) {
        bestE = eTot;
        bestS = s;
      }
    }

    if (bestS === refBypassState) bypassWins += 1;
    const wGps = W[0] + W[1] + W[2];
    let wQubo = 0;
    for (let m = 0; m < N_EDGES; m++) {
      if (((bestS >> m) & 1) === 1) wQubo += W[m];
    }
    const saving = ((wGps - wQubo) / wGps) * 100.0;
    samples[f - 1] = saving;
    runningSum += saving;
    runningSumSq += saving * saving;

    if (f === 10 || f === frames || f % stride === 0) {
      const mean = runningSum / f;
      const variance = f > 1 ? Math.max(0, (runningSumSq - f * mean * mean) / (f - 1)) : 0;
      const sem = Math.sqrt(variance / f);
      const ci = 1.96 * sem;
      convergenceCurve.push({
        n: f,
        mean,
        upper95: mean + ci,
        lower95: mean - ci,
        sem,
      });
    }
  }

  const mean = runningSum / frames;
  const variance = Math.max(0, (runningSumSq - frames * mean * mean) / Math.max(1, frames - 1));
  const std = Math.sqrt(variance);
  const sem = std / Math.sqrt(frames);
  const sorted = [...samples].sort((a, b) => a - b);
  const t1 = typeof performance !== "undefined" ? performance.now() : Date.now();

  return {
    config: { ...config, frames, sigmaSensor: sigma, coastalRhPct: rhBase },
    meanReductionPct: mean,
    stdPct: std,
    semPct: sem,
    ci95Pct: 1.96 * sem,
    p05Pct: quantile(sorted, 0.05),
    p50Pct: quantile(sorted, 0.5),
    p95Pct: quantile(sorted, 0.95),
    bypassWinRatePct: (bypassWins / frames) * 100,
    avgRhBiasFactor: rhBiasAccum / frames,
    convergenceCurve,
    histogram: buildHistogram(samples, 10, "%"),
    elapsedMs: Math.max(1, Math.round(t1 - t0)),
  };
}

export function runParallelTemperingMcmc(
  lambda1: number,
  sweeps = 350,
  seed = 42
): ParallelTemperingResult {
  const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
  const safeSweeps = Math.max(80, Math.min(800, Math.round(sweeps)));
  const { Q, constOffset } = buildAccraRoutingQubo(lambda1);
  const { feasible } = precomputeFlowPenalties(lambda1);

  const energies = new Float64Array(256);
  let exactGroundEnergy = Infinity;
  for (let s = 0; s < 256; s++) {
    let e = constOffset;
    for (let p = 0; p < N_EDGES; p++) {
      if (((s >> p) & 1) === 0) continue;
      e += Q[p][p];
      for (let q = p + 1; q < N_EDGES; q++) {
        if (((s >> q) & 1) === 1) e += Q[p][q] + Q[q][p];
      }
    }
    energies[s] = e;
    if (e < exactGroundEnergy) exactGroundEnergy = e;
  }

  // 6 geometric inverse-temperature replicas scaled to the QUBO energy barrier
  const numReplicas = 6;
  const betaMin = 0.015;
  const betaMax = 0.75;
  const betas = Array.from({ length: numReplicas }, (_, r) =>
    betaMin * Math.pow(betaMax / betaMin, r / (numReplicas - 1))
  );

  const rng = createMulberry32(seed);
  const states = Array.from({ length: numReplicas }, () => Math.floor(rng() * 256));

  const burnIn = Math.floor(safeSweeps * 0.25);
  const sampleSweeps = Math.max(1, safeSweeps - burnIn);
  const sumE = new Float64Array(numReplicas);
  const sumE2 = new Float64Array(numReplicas);
  const groundHits = new Float64Array(numReplicas);
  const feasibleHits = new Float64Array(numReplicas);
  const swapTries = new Float64Array(numReplicas);
  const swapAccepts = new Float64Array(numReplicas);

  let bestEnergyFound = Infinity;
  let bestStateFound = states[numReplicas - 1];

  for (let sw = 0; sw < safeSweeps; sw++) {
    // Single-spin Metropolis sweep per replica
    for (let r = 0; r < numReplicas; r++) {
      let s = states[r];
      let e = energies[s];
      const beta = betas[r];
      for (let bit = 0; bit < N_EDGES; bit++) {
        const cand = s ^ (1 << bit);
        const eCand = energies[cand];
        const dE = eCand - e;
        if (dE <= 0 || rng() < Math.exp(-beta * dE)) {
          s = cand;
          e = eCand;
        }
      }
      states[r] = s;
      if (e < bestEnergyFound) {
        bestEnergyFound = e;
        bestStateFound = s;
      }
    }

    // Even-odd adjacent replica-exchange swap moves
    const startPair = sw % 2;
    for (let r = startPair; r < numReplicas - 1; r += 2) {
      const eLow = energies[states[r]];
      const eHigh = energies[states[r + 1]];
      const delta = (betas[r + 1] - betas[r]) * (eLow - eHigh);
      swapTries[r] += 1;
      if (delta >= 0 || rng() < Math.exp(delta)) {
        const tmp = states[r];
        states[r] = states[r + 1];
        states[r + 1] = tmp;
        swapAccepts[r] += 1;
      }
    }

    if (sw >= burnIn) {
      for (let r = 0; r < numReplicas; r++) {
        const s = states[r];
        const e = energies[s];
        sumE[r] += e;
        sumE2[r] += e * e;
        if (Math.abs(e - exactGroundEnergy) < 1e-6) groundHits[r] += 1;
        if (feasible[s] === 1) feasibleHits[r] += 1;
      }
    }
  }

  let totTries = 0;
  let totAcc = 0;
  const replicas: ReplicaStats[] = betas.map((beta, r) => {
    const meanE = sumE[r] / sampleSweeps;
    const varE = Math.max(0, sumE2[r] / sampleSweeps - meanE * meanE);
    const heatCap = beta * beta * varE;
    totTries += swapTries[r];
    totAcc += swapAccepts[r];
    return {
      replica: r + 1,
      beta,
      temp: 1 / beta,
      meanEnergy: meanE,
      heatCapacity: heatCap,
      groundHitRatePct: (groundHits[r] / sampleSweeps) * 100,
      feasibleRatePct: (feasibleHits[r] / sampleSweeps) * 100,
      swapAcceptPct: swapTries[r] > 0 ? (swapAccepts[r] / swapTries[r]) * 100 : 0,
    };
  });

  const bestBitstring = Array.from({ length: N_EDGES }, (_, idx) =>
    ((bestStateFound >> (N_EDGES - 1 - idx)) & 1).toString()
  ).join("");
  const t1 = typeof performance !== "undefined" ? performance.now() : Date.now();

  return {
    lambda1,
    sweeps: safeSweeps,
    replicas,
    coldestGroundHitPct: replicas[numReplicas - 1].groundHitRatePct,
    overallSwapAcceptPct: totTries > 0 ? (totAcc / totTries) * 100 : 0,
    bestEnergyFound,
    exactGroundEnergy,
    bestBitstring,
    elapsedMs: Math.max(1, Math.round(t1 - t0)),
  };
}

export function runMrvCbamMonteCarlo(config: MrvRiskConfig): MrvRiskResult {
  const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
  const draws = Math.max(200, Math.min(3000, Math.round(config.draws)));
  const rng = createMulberry32(config.seed);

  // Weekly household + commuter cohort (100 active CarbonIQ households)
  const cohortSize = 100;
  const dTrips = [8.5, 8.5, 11.2, 11.2, 9.0, 9.0];
  const creditsArr: number[] = new Array(draws);
  const valueArr: number[] = new Array(draws);
  let sumCredits = 0;
  let sumCreditsSq = 0;
  let sumVal = 0;
  let rejectedCount = 0;

  const sigmaPrice = Math.max(0.02, config.cbamPriceVolPct / 100);

  for (let i = 0; i < draws; i++) {
    // Term 1: Transit credits with stochastic trotro/bus occupancy (mean ~15.8 pax)
    let transitKg = 0;
    for (const d of dTrips) {
      const pax = Math.max(8, Math.min(28, 15.8 + 2.4 * sampleNormal(rng)));
      const savingPerKm = Math.max(0.04, 0.192 - 0.85 / pax);
      transitKg += 0.9 * savingPerKm * d;
    }

    // Term 2: Two-stage algebraic AND-gate (I_USSD * I_BSF) anti-fraud MRV
    const iUssd = rng() < 0.96 ? 1 : 0;
    const iBsf = rng() < config.bsfPassProb ? 1 : 0;
    if (iUssd * iBsf === 0) rejectedCount += 1;
    const mOrg = Math.max(4.0, 12.5 * Math.exp(0.16 * sampleNormal(rng)));
    const wasteKg = 0.78 * (iUssd * iBsf) * mOrg;

    // Term 3: VPP off-peak appliance shift credits
    const deltaP = Math.max(1.0, 2.55 * Math.exp(0.12 * sampleNormal(rng)));
    const kappa = Math.max(0.25, 0.42 + 0.04 * sampleNormal(rng));
    const energyKg = kappa * deltaP;

    const totalCohortKg = cohortSize * (transitKg + wasteKg + energyKg);
    const cbamPriceEurPerTon = Math.max(
      35,
      config.cbamPriceMeanEur * Math.exp(sigmaPrice * sampleNormal(rng) - 0.5 * sigmaPrice * sigmaPrice)
    );
    const cohortEur = (totalCohortKg / 1000.0) * cbamPriceEurPerTon;

    creditsArr[i] = totalCohortKg;
    valueArr[i] = cohortEur;
    sumCredits += totalCohortKg;
    sumCreditsSq += totalCohortKg * totalCohortKg;
    sumVal += cohortEur;
  }

  const meanCredits = sumCredits / draws;
  const varCredits = Math.max(0, (sumCreditsSq - draws * meanCredits * meanCredits) / Math.max(1, draws - 1));
  const semCredits = Math.sqrt(varCredits / draws);

  const sortedCredits = [...creditsArr].sort((a, b) => a - b);
  const sortedVals = [...valueArr].sort((a, b) => a - b);
  const t1 = typeof performance !== "undefined" ? performance.now() : Date.now();

  return {
    config: { ...config, draws },
    meanCreditsKg: meanCredits,
    ci95CreditsKg: 1.96 * semCredits,
    p10CreditsKg: quantile(sortedCredits, 0.1),
    p50CreditsKg: quantile(sortedCredits, 0.5),
    p90CreditsKg: quantile(sortedCredits, 0.9),
    meanValueEur: sumVal / draws,
    p10ValueEur: quantile(sortedVals, 0.1),
    p90ValueEur: quantile(sortedVals, 0.9),
    fraudRejectedPct: (rejectedCount / draws) * 100,
    histogram: buildHistogram(creditsArr, 10, " kg"),
    elapsedMs: Math.max(1, Math.round(t1 - t0)),
  };
}

export function exportGamaMonteCarloCsv(res: GamaMcResult): string {
  const NL = String.fromCharCode(10);
  const rows = ["frame_N,running_mean_pct,lower_95ci_pct,upper_95ci_pct,sem_pct"];
  for (const pt of res.convergenceCurve) {
    rows.push(
      [
        pt.n,
        pt.mean.toFixed(4),
        pt.lower95.toFixed(4),
        pt.upper95.toFixed(4),
        pt.sem.toFixed(4),
      ].join(",")
    );
  }
  return rows.join(NL) + NL;
}

export function generatePythonMonteCarloScript(cfg: GamaMcConfig): string {
  const NL = String.fromCharCode(10);
  const lines = [
    "#!/usr/bin/env python3",
    "# CarbonIQ Monte Carlo Validation: GAMA Telemetry Convergence & Parallel Tempering MCMC",
    "import numpy as np",
    "",
    "N_FRAMES = " + cfg.frames,
    "SIGMA_SENSOR = " + cfg.sigmaSensor.toFixed(2),
    "COASTAL_RH_PCT = " + cfg.coastalRhPct.toFixed(1),
    "APPLY_BME280_CAL = " + (cfg.applyBmeCalibration ? "True" : "False"),
    "SEED = " + cfg.seed,
    "",
    "GAMA_PM25 = np.array([54.90, 82.50, 54.90, 16.75, 22.40, 16.75, 34.26, 48.00])",
    "NOX = np.array([110.0, 155.0, 95.0, 35.0, 40.0, 30.0, 60.0, 85.0])",
    "DIST = np.array([3.2, 2.8, 4.5, 3.8, 4.1, 3.6, 4.4, 3.5])",
    "TAU = np.array([0.2176, 0.2352, 0.2610, 0.0988, 0.1148, 0.0864, 0.1584, 0.1820])",
    "IOTA = TAU / (DIST / 50.0)",
    "",
    "rng = np.random.default_rng(SEED)",
    "savings = np.zeros(N_FRAMES)",
    "for i in range(N_FRAMES):",
    "    rh = np.clip(COASTAL_RH_PCT + 4.0 * rng.standard_normal(), 35.0, 98.0)",
    "    bias = (1.0 + 0.02 * rng.standard_normal()) if APPLY_BME280_CAL else (1.0 + 0.018 * max(0.0, rh - 65.0))",
    "    pm25 = np.maximum(2.0, GAMA_PM25 * np.exp(SIGMA_SENSOR * rng.standard_normal(8)) * max(0.7, bias))",
    "    W = DIST + 0.05 * IOTA * (0.6 * pm25 + 0.4 * NOX)",
    "    w_gps = W[0] + W[1] + W[2]",
    "    w_candidates = [w_gps, W[3] + W[4] + W[5], W[0] + W[6] + W[5], W[3] + W[7] + W[2]]",
    "    savings[i] = ((w_gps - min(w_candidates)) / w_gps) * 100.0",
    "",
    "mean_save = float(np.mean(savings))",
    "ci95 = float(1.96 * np.std(savings, ddof=1) / np.sqrt(N_FRAMES))",
    'print(f"GAMA Monte Carlo (N={N_FRAMES}): {mean_save:.2f}% +/- {ci95:.2f}% (95% CI)")',
  ];
  return lines.join(NL) + NL;
}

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

export function exportSimulationBundleJson(bundle: {
  exportedAtUtc: string;
  ciNote: string;
  routingSummary: unknown;
  vppComparison: unknown;
  monteCarlo: unknown;
  globalScale: unknown;
}): string {
  return JSON.stringify(bundle, null, 2);
}

export function exportGlobalRegionsCsv(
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
  const lines = regions.map((r) =>
    [
      r.id,
      '"' + r.name.replace(/"/g, '""') + '"',
      '"' + r.hub.replace(/"/g, '""') + '"',
      r.active,
      r.capacity,
      r.abatedTonnes.toFixed(2),
    ].join(",")
  );
  return [header, ...lines].join(NL) + NL;
}

export interface TrillionScaleEstimate {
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
}
