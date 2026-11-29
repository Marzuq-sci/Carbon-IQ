import { ACCRA_EDGES, buildAccraRoutingQubo } from "@/lib/quantumQubo";

export type VnaMode = "VCA" | "VQA" | "RVQA";

export interface VnaConfig {
  mode: VnaMode;
  lambda1: number;
  t0: number;
  gamma0: number;
  hiddenDim: number;
  batchSize: number;
  warmupSteps: number;
  annealingSteps: number;
  trainPerStep: number;
  learningRate: number;
  seed: number;
}

export interface VnaTrajectoryPoint {
  step: number;
  progress: number;
  temp: number;
  gamma: number;
  freeEnergy: number;
  meanEnergy: number;
  entropy: number;
  variancePerSpin: number;
  feasibleRatePct: number;
}

export interface VnaSampleSummary {
  bitstring: string;
  count: number;
  probEmpirical: number;
  probModel: number;
  emissionCost: number;
  distanceKm: number;
  feasible: boolean;
  edges: string[];
}

export interface VnaRunResult {
  config: VnaConfig;
  totalAdamSteps: number;
  elapsedMs: number;
  gpsCost: number;
  groundEnergy: number;
  bestSampleBitstring: string;
  bestSampleCost: number;
  bestSampleDistanceKm: number;
  bestSampleFeasible: boolean;
  bestSampleEdges: string[];
  costReductionPct: number;
  finalFreeEnergy: number;
  finalMeanEnergy: number;
  finalEntropy: number;
  finalVariancePerSpin: number;
  optimalModelProb: number;
  trajectory: VnaTrajectoryPoint[];
  topSamples: VnaSampleSummary[];
}

const B_FLOW = [1, 0, 0, 0, 0, -1];
const N_SITES = ACCRA_EDGES.length;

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

function sigmoid(x: number): number {
  if (x >= 0) {
    const z = Math.exp(-x);
    return 1 / (1 + z);
  }
  const z = Math.exp(x);
  return z / (1 + z);
}

function evalStateEnergy(stateIdx: number, Q: number[][], constOffset: number): number {
  let e = constOffset;
  for (let p = 0; p < N_SITES; p++) {
    if (((stateIdx >> p) & 1) === 0) continue;
    e += Q[p][p];
    for (let q = p + 1; q < N_SITES; q++) {
      if (((stateIdx >> q) & 1) === 1) {
        e += Q[p][q] + Q[q][p];
      }
    }
  }
  return e;
}

function flowResidual(stateIdx: number): number {
  const net = [0, 0, 0, 0, 0, 0];
  for (let m = 0; m < N_SITES; m++) {
    if (((stateIdx >> m) & 1) === 1) {
      net[ACCRA_EDGES[m].from] += 1;
      net[ACCRA_EDGES[m].to] -= 1;
    }
  }
  let sq = 0;
  for (let i = 0; i < B_FLOW.length; i++) {
    const d = net[i] - B_FLOW[i];
    sq += d * d;
  }
  return Math.sqrt(sq);
}

interface RnnParams {
  dh: number;
  W: Float64Array[]; // [N][dh * dh]
  u: Float64Array[]; // [N][dh]
  b: Float64Array[]; // [N][dh]
  v: Float64Array[]; // [N][dh]
  c: Float64Array;   // [N]
}

interface AdamState {
  t: number;
  mW: Float64Array[];
  vW: Float64Array[];
  mu: Float64Array[];
  vu: Float64Array[];
  mb: Float64Array[];
  vb: Float64Array[];
  mv: Float64Array[];
  vv: Float64Array[];
  mc: Float64Array;
  vc: Float64Array;
}

function initRnnParams(dh: number, rng: () => number): RnnParams {
  const scale = 1 / Math.sqrt(dh + 1);
  const W: Float64Array[] = [];
  const u: Float64Array[] = [];
  const b: Float64Array[] = [];
  const v: Float64Array[] = [];
  const c = new Float64Array(N_SITES);

  for (let n = 0; n < N_SITES; n++) {
    const wn = new Float64Array(dh * dh);
    const un = new Float64Array(dh);
    const bn = new Float64Array(dh);
    const vn = new Float64Array(dh);
    for (let i = 0; i < dh * dh; i++) wn[i] = (rng() * 2 - 1) * scale;
    for (let i = 0; i < dh; i++) {
      un[i] = (rng() * 2 - 1) * scale;
      bn[i] = 0;
      vn[i] = (rng() * 2 - 1) * scale;
    }
    W.push(wn);
    u.push(un);
    b.push(bn);
    v.push(vn);
    c[n] = 0;
  }
  return { dh, W, u, b, v, c };
}

function initZeroGrads(dh: number): RnnParams {
  return {
    dh,
    W: Array.from({ length: N_SITES }, () => new Float64Array(dh * dh)),
    u: Array.from({ length: N_SITES }, () => new Float64Array(dh)),
    b: Array.from({ length: N_SITES }, () => new Float64Array(dh)),
    v: Array.from({ length: N_SITES }, () => new Float64Array(dh)),
    c: new Float64Array(N_SITES),
  };
}

function initAdam(dh: number): AdamState {
  return {
    t: 0,
    mW: Array.from({ length: N_SITES }, () => new Float64Array(dh * dh)),
    vW: Array.from({ length: N_SITES }, () => new Float64Array(dh * dh)),
    mu: Array.from({ length: N_SITES }, () => new Float64Array(dh)),
    vu: Array.from({ length: N_SITES }, () => new Float64Array(dh)),
    mb: Array.from({ length: N_SITES }, () => new Float64Array(dh)),
    vb: Array.from({ length: N_SITES }, () => new Float64Array(dh)),
    mv: Array.from({ length: N_SITES }, () => new Float64Array(dh)),
    vv: Array.from({ length: N_SITES }, () => new Float64Array(dh)),
    mc: new Float64Array(N_SITES),
    vc: new Float64Array(N_SITES),
  };
}

function adamUpdateArray(
  param: Float64Array,
  grad: Float64Array,
  m: Float64Array,
  v: Float64Array,
  lr: number,
  bc1: number,
  bc2: number
) {
  const b1 = 0.9;
  const b2 = 0.999;
  const eps = 1e-8;
  for (let i = 0; i < param.length; i++) {
    const g = Math.max(-5, Math.min(5, grad[i]));
    m[i] = b1 * m[i] + (1 - b1) * g;
    v[i] = b2 * v[i] + (1 - b2) * g * g;
    const mHat = m[i] / bc1;
    const vHat = v[i] / bc2;
    param[i] -= (lr * mHat) / (Math.sqrt(vHat) + eps);
  }
}

function stepAdam(params: RnnParams, grads: RnnParams, adam: AdamState, lr: number) {
  adam.t += 1;
  const bc1 = 1 - Math.pow(0.9, adam.t);
  const bc2 = 1 - Math.pow(0.999, adam.t);
  for (let n = 0; n < N_SITES; n++) {
    adamUpdateArray(params.W[n], grads.W[n], adam.mW[n], adam.vW[n], lr, bc1, bc2);
    adamUpdateArray(params.u[n], grads.u[n], adam.mu[n], adam.vu[n], lr, bc1, bc2);
    adamUpdateArray(params.b[n], grads.b[n], adam.mb[n], adam.vb[n], lr, bc1, bc2);
    adamUpdateArray(params.v[n], grads.v[n], adam.mv[n], adam.vv[n], lr, bc1, bc2);
  }
  adamUpdateArray(params.c, grads.c, adam.mc, adam.vc, lr, bc1, bc2);
}

function evalLogProbOnly(params: RnnParams, bits: Uint8Array): number {
  const dh = params.dh;
  const hPrev = new Float64Array(dh);
  const hCurr = new Float64Array(dh);
  let logP = 0;

  for (let n = 0; n < N_SITES; n++) {
    const xIn = n === 0 ? 0 : bits[n - 1] === 1 ? 1 : -1;
    const Wn = params.W[n];
    const un = params.u[n];
    const bn = params.b[n];
    const vn = params.v[n];
    let logit = params.c[n];

    for (let j = 0; j < dh; j++) {
      let acc = bn[j] + un[j] * xIn;
      const row = j * dh;
      for (let k = 0; k < dh; k++) acc += Wn[row + k] * hPrev[k];
      const hj = Math.tanh(acc);
      hCurr[j] = hj;
      logit += vn[j] * hj;
    }

    const p = sigmoid(logit);
    const probBit = bits[n] === 1 ? p : 1 - p;
    logP += Math.log(Math.max(1e-12, probBit));
    hPrev.set(hCurr);
  }
  return logP;
}

interface SampleTrace {
  bits: Uint8Array;
  stateIdx: number;
  logP: number;
  probs: Float64Array;
  hStates: Float64Array[];
}

function sampleAutoregressive(params: RnnParams, rng: () => number): SampleTrace {
  const dh = params.dh;
  const bits = new Uint8Array(N_SITES);
  const probs = new Float64Array(N_SITES);
  const hStates: Float64Array[] = [];
  let hPrev = new Float64Array(dh);
  let logP = 0;
  let stateIdx = 0;

  for (let n = 0; n < N_SITES; n++) {
    const xIn = n === 0 ? 0 : bits[n - 1] === 1 ? 1 : -1;
    const Wn = params.W[n];
    const un = params.u[n];
    const bn = params.b[n];
    const vn = params.v[n];
    const hCurr = new Float64Array(dh);
    let logit = params.c[n];

    for (let j = 0; j < dh; j++) {
      let acc = bn[j] + un[j] * xIn;
      const row = j * dh;
      for (let k = 0; k < dh; k++) acc += Wn[row + k] * hPrev[k];
      const hj = Math.tanh(acc);
      hCurr[j] = hj;
      logit += vn[j] * hj;
    }

    const p = sigmoid(logit);
    probs[n] = p;
    const bit = rng() < p ? 1 : 0;
    bits[n] = bit;
    if (bit === 1) stateIdx |= 1 << n;
    logP += Math.log(Math.max(1e-12, bit === 1 ? p : 1 - p));
    hStates.push(hCurr);
    hPrev = hCurr;
  }

  return { bits, stateIdx, logP, probs, hStates };
}

function accumulateLogProbGrad(
  params: RnnParams,
  grads: RnnParams,
  trace: SampleTrace,
  coeff: number
) {
  const dh = params.dh;
  let dhNext = new Float64Array(dh);

  for (let n = N_SITES - 1; n >= 0; n--) {
    const dLogit = trace.bits[n] - trace.probs[n];
    grads.c[n] += coeff * dLogit;

    const hCurr = trace.hStates[n];
    const hPrev = n > 0 ? trace.hStates[n - 1] : null;
    const xIn = n === 0 ? 0 : trace.bits[n - 1] === 1 ? 1 : -1;

    const vn = params.v[n];
    const Wn = params.W[n];
    const gWn = grads.W[n];
    const gun = grads.u[n];
    const gbn = grads.b[n];
    const gvn = grads.v[n];

    const nextDh = new Float64Array(dh);

    for (let j = 0; j < dh; j++) {
      const hj = hCurr[j];
      gvn[j] += coeff * dLogit * hj;
      const dhj = dLogit * vn[j] + dhNext[j];
      const dzj = dhj * (1 - hj * hj);
      gbn[j] += coeff * dzj;
      gun[j] += coeff * dzj * xIn;

      const row = j * dh;
      if (hPrev) {
        for (let k = 0; k < dh; k++) {
          gWn[row + k] += coeff * dzj * hPrev[k];
          nextDh[k] += Wn[row + k] * dzj;
        }
      }
    }
    dhNext = nextDh;
  }
}

export function runVariationalNeuralAnnealing(config: VnaConfig): VnaRunResult {
  const tStart = typeof performance !== "undefined" ? performance.now() : Date.now();
  const dh = Math.max(4, Math.min(16, Math.round(config.hiddenDim)));
  const batchSize = Math.max(16, Math.min(64, Math.round(config.batchSize)));
  const warmupSteps = Math.max(5, Math.min(60, Math.round(config.warmupSteps)));
  const annealingSteps = Math.max(10, Math.min(80, Math.round(config.annealingSteps)));
  const trainPerStep = Math.max(1, Math.min(5, Math.round(config.trainPerStep)));

  const { Q, W, constOffset } = buildAccraRoutingQubo(config.lambda1);
  const gpsCost = W[0] + W[1] + W[2];

  const allEnergies = new Float64Array(256);
  const allFeasible = new Uint8Array(256);
  let groundEnergy = Infinity;
  for (let s = 0; s < 256; s++) {
    const e = evalStateEnergy(s, Q, constOffset);
    allEnergies[s] = e;
    if (e < groundEnergy) groundEnergy = e;
    allFeasible[s] = flowResidual(s) < 1e-6 ? 1 : 0;
  }

  // Normalize Hamiltonian scale for stable neural annealing temperature/field range
  const energyScale = Math.max(12, config.lambda1 * 0.85);
  const scaledEnergies = new Float64Array(256);
  for (let s = 0; s < 256; s++) {
    scaledEnergies[s] = (allEnergies[s] - groundEnergy) / energyScale;
  }

  const rng = createMulberry32(config.seed);
  const params = initRnnParams(dh, rng);
  const adam = initAdam(dh);

  const useThermal = config.mode === "VCA" || config.mode === "RVQA";
  const useQuantum = config.mode === "VQA" || config.mode === "RVQA";

  const runGradientStep = (temp: number, gamma: number) => {
    const traces: SampleTrace[] = new Array(batchSize);
    const localF = new Float64Array(batchSize);
    const rawH = new Float64Array(batchSize);
    let sumF = 0;
    let sumH = 0;
    let sumEntropy = 0;
    let feasibleHits = 0;

    for (let i = 0; i < batchSize; i++) {
      const tr = sampleAutoregressive(params, rng);
      traces[i] = tr;
      const eRaw = allEnergies[tr.stateIdx];
      rawH[i] = eRaw;
      sumH += eRaw;
      if (allFeasible[tr.stateIdx] === 1) feasibleHits += 1;

      let eLocScaled = scaledEnergies[tr.stateIdx];
      if (useQuantum && gamma > 1e-6) {
        // Transverse-field driver H_D = -sum_j sigma_j^x for Psi = sqrt(p)
        let offDiag = 0;
        const flipped = new Uint8Array(tr.bits);
        for (let bitIdx = 0; bitIdx < N_SITES; bitIdx++) {
          flipped[bitIdx] = flipped[bitIdx] === 1 ? 0 : 1;
          const logPFlip = evalLogProbOnly(params, flipped);
          offDiag += Math.exp(0.5 * Math.max(-24, Math.min(24, logPFlip - tr.logP)));
          flipped[bitIdx] = tr.bits[bitIdx];
        }
        eLocScaled -= gamma * offDiag;
      }

      const fLoc = eLocScaled + (useThermal ? temp * tr.logP : 0);
      localF[i] = fLoc;
      sumF += fLoc;
      sumEntropy += -tr.logP;
    }

    const meanF = sumF / batchSize;
    let varF = 0;
    for (let i = 0; i < batchSize; i++) {
      const d = localF[i] - meanF;
      varF += d * d;
    }
    const variancePerSpin = varF / (batchSize * N_SITES);

    const grads = initZeroGrads(dh);
    for (let i = 0; i < batchSize; i++) {
      const coeff = (localF[i] - meanF) / batchSize;
      accumulateLogProbGrad(params, grads, traces[i], coeff);
    }
    stepAdam(params, grads, adam, config.learningRate);

    return {
      freeEnergy: meanF * energyScale + groundEnergy,
      meanEnergy: sumH / batchSize,
      entropy: sumEntropy / batchSize,
      variancePerSpin,
      feasibleRatePct: (feasibleHits / batchSize) * 100,
    };
  };

  // Stage 1: Warm-up at t = 0
  const initTemp = useThermal ? config.t0 : 0;
  const initGamma = useQuantum ? config.gamma0 : 0;
  let lastMetrics = runGradientStep(initTemp, initGamma);
  for (let w = 1; w < warmupSteps; w++) {
    lastMetrics = runGradientStep(initTemp, initGamma);
  }

  const trajectory: VnaTrajectoryPoint[] = [
    {
      step: 0,
      progress: 0,
      temp: initTemp,
      gamma: initGamma,
      ...lastMetrics,
    },
  ];

  // Stage 2: Linear annealing schedule t in (0, 1] with parameter reuse
  const recordStride = Math.max(1, Math.floor(annealingSteps / 18));
  for (let a = 1; a <= annealingSteps; a++) {
    const progress = a / annealingSteps;
    const temp = useThermal ? config.t0 * (1 - progress) : 0;
    const gamma = useQuantum ? config.gamma0 * (1 - progress) : 0;
    for (let k = 0; k < trainPerStep; k++) {
      lastMetrics = runGradientStep(temp, gamma);
    }
    if (a === annealingSteps || a % recordStride === 0) {
      trajectory.push({
        step: a,
        progress,
        temp,
        gamma,
        ...lastMetrics,
      });
    }
  }

  // Stage 3: Final exact autoregressive sampling at t = 1 (T = 0, Gamma = 0)
  const evalDraws = 256;
  const counts = new Map<number, number>();
  let bestIdx = 0;
  let bestE = Infinity;
  for (let i = 0; i < evalDraws; i++) {
    const tr = sampleAutoregressive(params, rng);
    counts.set(tr.stateIdx, (counts.get(tr.stateIdx) || 0) + 1);
    if (allEnergies[tr.stateIdx] < bestE) {
      bestE = allEnergies[tr.stateIdx];
      bestIdx = tr.stateIdx;
    }
  }

  const bitsFromState = (s: number): Uint8Array => {
    const arr = new Uint8Array(N_SITES);
    for (let m = 0; m < N_SITES; m++) arr[m] = (s >> m) & 1;
    return arr;
  };

  const toBitstring = (s: number): string =>
    Array.from({ length: N_SITES }, (_, idx) => ((s >> (N_SITES - 1 - idx)) & 1).toString()).join("");

  const describeState = (s: number) => {
    let cost = 0;
    let dist = 0;
    const edges: string[] = [];
    for (let m = 0; m < N_SITES; m++) {
      if (((s >> m) & 1) === 1) {
        cost += W[m];
        dist += ACCRA_EDGES[m].distanceKm;
        edges.push(ACCRA_EDGES[m].label);
      }
    }
    return { cost, dist, edges, feasible: allFeasible[s] === 1 };
  };

  const topSamples: VnaSampleSummary[] = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([stateIdx, count]) => {
      const info = describeState(stateIdx);
      const modelProb = Math.exp(evalLogProbOnly(params, bitsFromState(stateIdx)));
      return {
        bitstring: toBitstring(stateIdx),
        count,
        probEmpirical: count / evalDraws,
        probModel: modelProb,
        emissionCost: info.cost,
        distanceKm: info.dist,
        feasible: info.feasible,
        edges: info.edges,
      };
    });

  const refBypassState = (1 << 3) | (1 << 4) | (1 << 5);
  const optimalModelProb = Math.exp(evalLogProbOnly(params, bitsFromState(refBypassState)));
  const bestInfo = describeState(bestIdx);
  const tEnd = typeof performance !== "undefined" ? performance.now() : Date.now();

  return {
    config,
    totalAdamSteps: adam.t,
    elapsedMs: Math.max(1, Math.round(tEnd - tStart)),
    gpsCost,
    groundEnergy,
    bestSampleBitstring: toBitstring(bestIdx),
    bestSampleCost: bestInfo.cost,
    bestSampleDistanceKm: bestInfo.dist,
    bestSampleFeasible: bestInfo.feasible,
    bestSampleEdges: bestInfo.edges,
    costReductionPct: ((gpsCost - bestInfo.cost) / gpsCost) * 100,
    finalFreeEnergy: lastMetrics.freeEnergy,
    finalMeanEnergy: lastMetrics.meanEnergy,
    finalEntropy: lastMetrics.entropy,
    finalVariancePerSpin: lastMetrics.variancePerSpin,
    optimalModelProb,
    trajectory,
    topSamples,
  };
}

export function generatePytorchVnaScript(config: VnaConfig): string {
  const NL = String.fromCharCode(10);
  const lines: string[] = [
    "#!/usr/bin/env python3",
    "# CarbonIQ Variational Neural Annealing (VCA / VQA / RVQA) - PyTorch Runner",
    "# Based on Hibat-Allah et al. (2021) autoregressive RNN annealing with Adam optimizer",
    "import math",
    "import torch",
    "import torch.nn as nn",
    "",
    'MODE = "' + config.mode + '"',
    "N_SITES = 8",
    "HIDDEN_DIM = " + Math.max(16, config.hiddenDim * 4),
    "BATCH_SIZE = 64",
    "T0 = " + config.t0.toFixed(2),
    "GAMMA0 = " + config.gamma0.toFixed(2),
    "N_WARMUP = 200",
    "N_ANNEALING = 300",
    "N_TRAIN = 2",
    "LR = " + config.learningRate,
    "LAMBDA_1 = " + config.lambda1.toFixed(1),
    "",
    "class NonWeightSharedAutoregressiveRNN(nn.Module):",
    "    def __init__(self, n_sites: int, dh: int):",
    "        super().__init__()",
    "        self.n_sites = n_sites",
    "        self.dh = dh",
    "        self.cells = nn.ModuleList([nn.GRUCell(1, dh) for _ in range(n_sites)])",
    "        self.heads = nn.ModuleList([nn.Linear(dh, 1) for _ in range(n_sites)])",
    "",
    "    def sample_and_log_prob(self, batch_size: int):",
    "        h = torch.zeros(batch_size, self.dh)",
    "        x = torch.zeros(batch_size, 1)",
    "        samples, log_probs = [], []",
    "        for n in range(self.n_sites):",
    "            h = self.cells[n](x, h)",
    "            p = torch.sigmoid(self.heads[n](h)).clamp(1e-6, 1 - 1e-6)",
    "            bit = torch.bernoulli(p)",
    "            lp = bit * torch.log(p) + (1.0 - bit) * torch.log(1.0 - p)",
    "            samples.append(bit.squeeze(-1))",
    "            log_probs.append(lp.squeeze(-1))",
    "            x = 2.0 * bit - 1.0",
    "        return torch.stack(samples, dim=1), torch.stack(log_probs, dim=1).sum(dim=1)",
    "",
    "def accra_qubo_energy(z: torch.Tensor, lambda1: float = LAMBDA_1) -> torch.Tensor:",
    "    # Edges: e0..e7 (Madina -> Okponglo -> Shiashie -> BSF vs Madina -> Haatso -> Achimota -> BSF)",
    "    W = torch.tensor([19.44, 29.74, 17.64, 5.95, 6.66, 4.98, 10.67, 13.73], dtype=z.dtype)",
    "    linear_cost = (z * W).sum(dim=1)",
    "    f0 = z[:, 0] + z[:, 3] - 1.0",
    "    f1 = z[:, 1] + z[:, 6] - z[:, 0]",
    "    f2 = z[:, 2] - z[:, 1] - z[:, 7]",
    "    f3 = z[:, 4] + z[:, 7] - z[:, 3]",
    "    f4 = z[:, 5] - z[:, 4] - z[:, 6]",
    "    f5 = -z[:, 2] - z[:, 5] + 1.0",
    "    flow_pen = lambda1 * (f0**2 + f1**2 + f2**2 + f3**2 + f4**2 + f5**2)",
    "    return linear_cost + flow_pen",
    "",
    'if __name__ == "__main__":',
    "    torch.manual_seed(" + config.seed + ")",
    "    model = NonWeightSharedAutoregressiveRNN(N_SITES, HIDDEN_DIM)",
    "    opt = torch.optim.Adam(model.parameters(), lr=LR)",
    "    for step in range(N_WARMUP + N_ANNEALING * N_TRAIN):",
    "        prog = 0.0 if step < N_WARMUP else min(1.0, (step - N_WARMUP) / max(1, N_ANNEALING * N_TRAIN))",
    "        temp = T0 * (1.0 - prog) if MODE in ('VCA', 'RVQA') else 0.0",
    "        z, log_p = model.sample_and_log_prob(BATCH_SIZE)",
    "        with torch.no_grad():",
    "            e_target = accra_qubo_energy(z) / max(12.0, LAMBDA_1 * 0.85)",
    "            f_loc = e_target + temp * log_p",
    "            adv = f_loc - f_loc.mean()",
    "        loss = (log_p * adv).mean()",
    "        opt.zero_grad()",
    "        loss.backward()",
    "        opt.step()",
    "    with torch.no_grad():",
    "        z_final, _ = model.sample_and_log_prob(512)",
    "        e_final = accra_qubo_energy(z_final)",
    "        best_idx = torch.argmin(e_final).item()",
    '        print("Best Accra route bitstring:", z_final[best_idx].int().tolist(), "Energy:", round(e_final[best_idx].item(), 3))',
  ];
  return lines.join(NL) + NL;
}

export interface VppVcaConfig {
  t0: number;
  annealingSteps: number;
  hiddenDim: number;
  seed: number;
}

export interface VppVcaResult {
  hours: string[];
  applianceNames: string[];
  applianceKw: number[];
  kappaGrid: number[];
  loadUncoordinated: number[];
  loadVcaVpp: number[];
  bestSlots: number[];
  peakUncoordKw: number;
  peakVcaKw: number;
  peakShavingPct: number;
  emissionsBase: number;
  emissionsVca: number;
  emissionsReductionPct: number;
  groundEnergy: number;
  bestEnergy: number;
  finalResidual: number;
  groundFidelityPct: number;
  finalEntropy: number;
  totalAdamSteps: number;
  elapsedMs: number;
}

export function runVpp30QubitVca(config: VppVcaConfig): VppVcaResult {
  const tStart = typeof performance !== "undefined" ? performance.now() : Date.now();
  const hours = ["08:00", "11:00", "14:00", "17:00", "20:00", "23:00"];
  const applianceNames = [
    "Cluster A: Commercial Cooling (37 kW)",
    "Cluster B: Smart Washers (5 kW)",
    "Cluster C: Dishwashers / Dryers (13 kW)",
    "Cluster D: EV Fleet Chargers (47 kW)",
    "Cluster E: Thermal Water Heaters (20 kW)",
  ];
  const T = hours.length;
  const numApp = applianceNames.length;
  const kappaGrid = [0.62, 0.28, 0.18, 0.48, 0.74, 0.42];
  const pInflex = [68.0, 55.0, 50.0, 72.0, 78.0, 65.0];
  const P_a = [37.0, 5.0, 13.0, 47.0, 20.0];
  const pTarget = [0.0, 37.0, 65.0, 0.0, 0.0, 20.0];
  const lambda2 = 0.25;
  const lambda3 = 500.0;

  const uncoordSlots = [0, 0, 3, 4, 4];
  const loadUncoordinated = [...pInflex];
  for (let a = 0; a < numApp; a++) loadUncoordinated[uncoordSlots[a]] += P_a[a];

  // Build exact 30x30 VPP QUBO Q_grid
  const N = numApp * T;
  const Q: number[][] = Array.from({ length: N }, () => new Array(N).fill(0));
  let constOffset = lambda3 * numApp;
  for (let t = 0; t < T; t++) constOffset += lambda2 * pTarget[t] * pTarget[t];

  for (let a = 0; a < numApp; a++) {
    for (let t = 0; t < T; t++) {
      const p = a * T + t;
      Q[p][p] += kappaGrid[t] * P_a[a] + lambda2 * (P_a[a] * P_a[a] - 2 * P_a[a] * pTarget[t]) - lambda3;
      for (let t2 = t + 1; t2 < T; t2++) Q[p][a * T + t2] += 2 * lambda3;
    }
    for (let a2 = a + 1; a2 < numApp; a2++) {
      for (let t = 0; t < T; t++) {
        Q[a * T + t][a2 * T + t] += 2 * lambda2 * P_a[a] * P_a[a2];
      }
    }
  }

  const evalSlots = (slots: number[] | Uint8Array): number => {
    let e = constOffset;
    for (let a = 0; a < numApp; a++) {
      const p = a * T + slots[a];
      e += Q[p][p];
      for (let a2 = a + 1; a2 < numApp; a2++) {
        e += Q[p][a2 * T + slots[a2]];
      }
    }
    return e;
  };

  // Exact ground energy over feasible 30-qubit one-hot manifold (6^5 = 7,776)
  let groundEnergy = Infinity;
  for (let s0 = 0; s0 < T; s0++) {
    for (let s1 = 0; s1 < T; s1++) {
      for (let s2 = 0; s2 < T; s2++) {
        for (let s3 = 0; s3 < T; s3++) {
          for (let s4 = 0; s4 < T; s4++) {
            const e = evalSlots([s0, s1, s2, s3, s4]);
            if (e < groundEnergy) groundEnergy = e;
          }
        }
      }
    }
  }

  // Non-weight-shared autoregressive Softmax RNN over 5 clusters x 6 slots (30 qubits)
  const dh = Math.max(4, Math.min(12, Math.round(config.hiddenDim)));
  const annealSteps = Math.max(15, Math.min(80, Math.round(config.annealingSteps)));
  const warmupSteps = 12;
  const trainPerStep = 2;
  const batchSize = 32;
  const lr = 0.045;
  const energyScale = 220.0;
  const rng = createMulberry32(config.seed);
  const scale = 1 / Math.sqrt(dh + T);

  const W = Array.from({ length: numApp }, () => {
    const arr = new Float64Array(dh * dh);
    for (let i = 0; i < arr.length; i++) arr[i] = (rng() * 2 - 1) * scale;
    return arr;
  });
  const U = Array.from({ length: numApp }, () => {
    const arr = new Float64Array(dh * T);
    for (let i = 0; i < arr.length; i++) arr[i] = (rng() * 2 - 1) * scale;
    return arr;
  });
  const b = Array.from({ length: numApp }, () => new Float64Array(dh));
  const V = Array.from({ length: numApp }, () => {
    const arr = new Float64Array(T * dh);
    for (let i = 0; i < arr.length; i++) arr[i] = (rng() * 2 - 1) * scale;
    return arr;
  });
  const c = Array.from({ length: numApp }, () => new Float64Array(T));

  const mkZeros = (arrs: Float64Array[]) => arrs.map((a) => new Float64Array(a.length));
  const mW = mkZeros(W), vW = mkZeros(W);
  const mU = mkZeros(U), vU = mkZeros(U);
  const mb = mkZeros(b), vb = mkZeros(b);
  const mV = mkZeros(V), vV = mkZeros(V);
  const mc = mkZeros(c), vc = mkZeros(c);
  let adamT = 0;

  const softmax = (logits: Float64Array): Float64Array => {
    let maxL = -Infinity;
    for (let i = 0; i < logits.length; i++) if (logits[i] > maxL) maxL = logits[i];
    const out = new Float64Array(logits.length);
    let sum = 0;
    for (let i = 0; i < logits.length; i++) {
      out[i] = Math.exp(logits[i] - maxL);
      sum += out[i];
    }
    for (let i = 0; i < logits.length; i++) out[i] /= Math.max(1e-12, sum);
    return out;
  };

  interface CatTrace {
    slots: Uint8Array;
    probs: Float64Array[];
    hStates: Float64Array[];
    logP: number;
  }

  const sampleCat = (): CatTrace => {
    const slots = new Uint8Array(numApp);
    const probs: Float64Array[] = [];
    const hStates: Float64Array[] = [];
    let hPrev = new Float64Array(dh);
    let logP = 0;

    for (let a = 0; a < numApp; a++) {
      const hCurr = new Float64Array(dh);
      const Wa = W[a], Ua = U[a], ba = b[a], Va = V[a], ca = c[a];
      const prevSlot = a > 0 ? slots[a - 1] : -1;
      for (let j = 0; j < dh; j++) {
        let acc = ba[j];
        if (prevSlot >= 0) acc += Ua[j * T + prevSlot];
        const row = j * dh;
        for (let k = 0; k < dh; k++) acc += Wa[row + k] * hPrev[k];
        hCurr[j] = Math.tanh(acc);
      }
      const logits = new Float64Array(T);
      for (let s = 0; s < T; s++) {
        let acc = ca[s];
        const row = s * dh;
        for (let j = 0; j < dh; j++) acc += Va[row + j] * hCurr[j];
        logits[s] = acc;
      }
      const p = softmax(logits);
      probs.push(p);
      const r = rng();
      let chosen = T - 1;
      let cdf = 0;
      for (let s = 0; s < T; s++) {
        cdf += p[s];
        if (r <= cdf) {
          chosen = s;
          break;
        }
      }
      slots[a] = chosen;
      logP += Math.log(Math.max(1e-12, p[chosen]));
      hStates.push(hCurr);
      hPrev = hCurr;
    }
    return { slots, probs, hStates, logP };
  };

  const runStep = (temp: number) => {
    const traces: CatTrace[] = new Array(batchSize);
    const localF = new Float64Array(batchSize);
    let sumF = 0;
    for (let i = 0; i < batchSize; i++) {
      const tr = sampleCat();
      traces[i] = tr;
      const eScaled = (evalSlots(tr.slots) - groundEnergy) / energyScale;
      const fLoc = eScaled + temp * tr.logP;
      localF[i] = fLoc;
      sumF += fLoc;
    }
    const meanF = sumF / batchSize;

    const gW = mkZeros(W), gU = mkZeros(U), gb = mkZeros(b), gV = mkZeros(V), gc = mkZeros(c);
    for (let i = 0; i < batchSize; i++) {
      const tr = traces[i];
      const coeff = (localF[i] - meanF) / batchSize;
      let dhNext = new Float64Array(dh);
      for (let a = numApp - 1; a >= 0; a--) {
        const p = tr.probs[a];
        const chosen = tr.slots[a];
        const hCurr = tr.hStates[a];
        const hPrev = a > 0 ? tr.hStates[a - 1] : null;
        const prevSlot = a > 0 ? tr.slots[a - 1] : -1;

        const Va = V[a], Wa = W[a];
        const gVa = gV[a], gca = gc[a], gWa = gW[a], gUa = gU[a], gba = gb[a];
        const dhCurr = new Float64Array(dh);
        for (let j = 0; j < dh; j++) dhCurr[j] = dhNext[j];

        for (let s = 0; s < T; s++) {
          const dLogit = (s === chosen ? 1 : 0) - p[s];
          gca[s] += coeff * dLogit;
          const row = s * dh;
          for (let j = 0; j < dh; j++) {
            gVa[row + j] += coeff * dLogit * hCurr[j];
            dhCurr[j] += dLogit * Va[row + j];
          }
        }

        const nextDh = new Float64Array(dh);
        for (let j = 0; j < dh; j++) {
          const hj = hCurr[j];
          const dz = dhCurr[j] * (1 - hj * hj);
          gba[j] += coeff * dz;
          if (prevSlot >= 0) gUa[j * T + prevSlot] += coeff * dz;
          if (hPrev) {
            const row = j * dh;
            for (let k = 0; k < dh; k++) {
              gWa[row + k] += coeff * dz * hPrev[k];
              nextDh[k] += Wa[row + k] * dz;
            }
          }
        }
        dhNext = nextDh;
      }
    }

    adamT += 1;
    const bc1 = 1 - Math.pow(0.9, adamT);
    const bc2 = 1 - Math.pow(0.999, adamT);
    for (let a = 0; a < numApp; a++) {
      adamUpdateArray(W[a], gW[a], mW[a], vW[a], lr, bc1, bc2);
      adamUpdateArray(U[a], gU[a], mU[a], vU[a], lr, bc1, bc2);
      adamUpdateArray(b[a], gb[a], mb[a], vb[a], lr, bc1, bc2);
      adamUpdateArray(V[a], gV[a], mV[a], vV[a], lr, bc1, bc2);
      adamUpdateArray(c[a], gc[a], mc[a], vc[a], lr, bc1, bc2);
    }
  };

  for (let w = 0; w < warmupSteps; w++) runStep(config.t0);
  for (let step = 1; step <= annealSteps; step++) {
    const temp = config.t0 * (1 - step / annealSteps);
    for (let k = 0; k < trainPerStep; k++) runStep(temp);
  }

  // Final exact sampling at T(1) = 0
  const evalDraws = 160;
  let bestSlots = [0, 0, 0, 0, 0];
  let bestEnergy = Infinity;
  let sumE = 0;
  let sumEntropy = 0;
  let groundHits = 0;

  for (let i = 0; i < evalDraws; i++) {
    const tr = sampleCat();
    const e = evalSlots(tr.slots);
    sumE += e;
    sumEntropy += -tr.logP;
    if (Math.abs(e - groundEnergy) < 1e-4) groundHits += 1;
    if (e < bestEnergy) {
      bestEnergy = e;
      bestSlots = Array.from(tr.slots);
    }
  }

  const loadVcaVpp = [...pInflex];
  for (let a = 0; a < numApp; a++) loadVcaVpp[bestSlots[a]] += P_a[a];

  const peakUncoordKw = loadUncoordinated[4];
  const peakVcaKw = loadVcaVpp[4];
  const peakShavingPct = ((peakUncoordKw - peakVcaKw) / peakUncoordKw) * 100;

  let emissionsBase = 0;
  let emissionsVca = 0;
  for (let t = 0; t < T; t++) {
    emissionsBase += kappaGrid[t] * loadUncoordinated[t];
    emissionsVca += kappaGrid[t] * loadVcaVpp[t];
  }

  const tEnd = typeof performance !== "undefined" ? performance.now() : Date.now();
  return {
    hours,
    applianceNames,
    applianceKw: P_a,
    kappaGrid,
    loadUncoordinated,
    loadVcaVpp,
    bestSlots,
    peakUncoordKw,
    peakVcaKw,
    peakShavingPct,
    emissionsBase,
    emissionsVca,
    emissionsReductionPct: ((emissionsBase - emissionsVca) / emissionsBase) * 100,
    groundEnergy,
    bestEnergy,
    finalResidual: Math.max(0, sumE / evalDraws - groundEnergy),
    groundFidelityPct: (groundHits / evalDraws) * 100,
    finalEntropy: sumEntropy / evalDraws,
    totalAdamSteps: adamT,
    elapsedMs: Math.max(1, Math.round(tEnd - tStart)),
  };
}
