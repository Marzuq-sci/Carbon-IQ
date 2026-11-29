export interface AccraEdge {
  id: number;
  from: number;
  to: number;
  distanceKm: number;
  vMaxKmh: number;
  tauPredHr: number;
  pm25UgM3: number;
  noxUgM3: number;
  label: string;
}

export interface IsingModel {
  numQubits: number;
  h: number[];
  couplings: Array<{ i: number; j: number; J: number }>;
  offset: number;
  energyScale: number;
}

export interface RoutingStateProb {
  bitstring: string;
  probability: number;
  emissionCost: number;
  distanceKm: number;
  flowResidual: number;
  feasible: boolean;
  edgeLabels: string[];
}

export interface RoutingQaoaResult {
  lambda1: number;
  lambdaCrit: number;
  layers: number;
  gammas: number[];
  betas: number[];
  gpsCost: number;
  gpsDistanceKm: number;
  quboOptimalCost: number;
  quboOptimalDistanceKm: number;
  costReductionPct: number;
  optimalBitstring: string;
  optimalEdges: string[];
  qaoaFeasibleProb: number;
  qaoaOptimalProb: number;
  topStates: RoutingStateProb[];
  ising: IsingModel;
  Q: number[][];
  constOffset: number;
  edgeWeights: number[];
  idlingIndex: number[];
}

export interface LambdaSweepPoint {
  lambda1: number;
  routeCost: number;
  flowResidual: number;
}

export interface MonteCarloSummary {
  frames: number;
  meanReductionPct: number;
  semPct: number;
  ci95Pct: number;
  checkpoints: Array<{ n: number; mean: number; ci95: number }>;
}

export interface VppAnnealResult {
  hours: string[];
  applianceNames: string[];
  applianceKw: number[];
  solarKw: number[];
  kappaGrid: number[];
  loadUncoordinated: number[];
  loadQuboVpp: number[];
  optimalSlots: number[];
  peakUncoordKw: number;
  peakVppKw: number;
  peakShavingPct: number;
  emissionsBase: number;
  emissionsOpt: number;
  emissionsReductionPct: number;
  groundEnergy: number;
  sweeps: number;
  ensembleRuns: number;
  finalResidual: number;
  groundFidelityPct: number;
  convergenceCurve: Array<{ sweep: number; residual: number; fidelityPct: number }>;
  nonZeroQEntries: number;
}

export const ACCRA_NODES = [
  "v0: Madina",
  "v1: Okponglo",
  "v2: Shiashie",
  "v3: Haatso",
  "v4: Achimota",
  "v5: BSF Hub",
];

export const ACCRA_EDGES: AccraEdge[] = [
  { id: 0, from: 0, to: 1, distanceKm: 3.2, vMaxKmh: 50.0, tauPredHr: 0.2176, pm25UgM3: 85.0, noxUgM3: 110.0, label: "e0: Madina -> Okponglo" },
  { id: 1, from: 1, to: 2, distanceKm: 2.8, vMaxKmh: 50.0, tauPredHr: 0.2352, pm25UgM3: 120.0, noxUgM3: 155.0, label: "e1: Okponglo -> Shiashie" },
  { id: 2, from: 2, to: 5, distanceKm: 4.5, vMaxKmh: 50.0, tauPredHr: 0.2610, pm25UgM3: 75.0, noxUgM3: 95.0, label: "e2: Shiashie -> BSF Hub" },
  { id: 3, from: 0, to: 3, distanceKm: 3.8, vMaxKmh: 50.0, tauPredHr: 0.0988, pm25UgM3: 28.0, noxUgM3: 35.0, label: "e3: Madina -> Haatso" },
  { id: 4, from: 3, to: 4, distanceKm: 4.1, vMaxKmh: 50.0, tauPredHr: 0.1148, pm25UgM3: 32.0, noxUgM3: 40.0, label: "e4: Haatso -> Achimota" },
  { id: 5, from: 4, to: 5, distanceKm: 3.6, vMaxKmh: 50.0, tauPredHr: 0.0864, pm25UgM3: 25.0, noxUgM3: 30.0, label: "e5: Achimota -> BSF Hub" },
  { id: 6, from: 1, to: 4, distanceKm: 4.4, vMaxKmh: 50.0, tauPredHr: 0.1584, pm25UgM3: 45.0, noxUgM3: 60.0, label: "e6: Okponglo -> Achimota" },
  { id: 7, from: 3, to: 2, distanceKm: 3.5, vMaxKmh: 50.0, tauPredHr: 0.1820, pm25UgM3: 65.0, noxUgM3: 85.0, label: "e7: Haatso -> Shiashie" },
];

const B_FLOW = [1, 0, 0, 0, 0, -1];
const GAMA_EMPIRICAL_PM25 = [54.9, 82.5, 54.9, 16.75, 22.4, 16.75, 34.26, 48.0];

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

function sampleStandardNormal(rng: () => number): number {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

export function buildAccraRoutingQubo(lambda1: number, customPm25?: number[]) {
  const n = ACCRA_EDGES.length;
  const alpha = 1.0;
  const beta = 0.05;
  const phiBc = 0.6;
  const phiNox = 0.4;

  const W: number[] = new Array(n).fill(0);
  const idling: number[] = new Array(n).fill(1);
  const Q: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));

  for (let m = 0; m < n; m++) {
    const e = ACCRA_EDGES[m];
    const pm25 = customPm25 ? customPm25[m] : e.pm25UgM3;
    const tauFree = e.distanceKm / e.vMaxKmh;
    const iota = e.tauPredHr / tauFree;
    idling[m] = iota;
    W[m] = alpha * e.distanceKm + beta * iota * (phiBc * pm25 + phiNox * e.noxUgM3);
    Q[m][m] += W[m];
  }

  let constOffset = 0;
  for (let node = 0; node < B_FLOW.length; node++) {
    const b = B_FLOW[node];
    const outEdges: number[] = [];
    const inEdges: number[] = [];
    for (let m = 0; m < n; m++) {
      if (ACCRA_EDGES[m].from === node) outEdges.push(m);
      if (ACCRA_EDGES[m].to === node) inEdges.push(m);
    }

    for (const mOut of outEdges) Q[mOut][mOut] += lambda1 * (1 - 2 * b);
    for (const mIn of inEdges) Q[mIn][mIn] += lambda1 * (1 + 2 * b);

    for (let a = 0; a < outEdges.length; a++) {
      for (let c = a + 1; c < outEdges.length; c++) {
        const p = Math.min(outEdges[a], outEdges[c]);
        const q = Math.max(outEdges[a], outEdges[c]);
        Q[p][q] += 2 * lambda1;
      }
    }
    for (let a = 0; a < inEdges.length; a++) {
      for (let c = a + 1; c < inEdges.length; c++) {
        const p = Math.min(inEdges[a], inEdges[c]);
        const q = Math.max(inEdges[a], inEdges[c]);
        Q[p][q] += 2 * lambda1;
      }
    }
    for (const mOut of outEdges) {
      for (const mIn of inEdges) {
        const p = Math.min(mOut, mIn);
        const q = Math.max(mOut, mIn);
        Q[p][q] += -2 * lambda1;
      }
    }
    constOffset += lambda1 * b * b;
  }

  return { Q, W, idling, constOffset };
}

export function quboToIsing(Q: number[][], constOffset: number): IsingModel {
  const n = Q.length;
  const h = new Array<number>(n).fill(0);
  const couplings: Array<{ i: number; j: number; J: number }> = [];
  let offset = constOffset;

  for (let p = 0; p < n; p++) {
    const qpp = Q[p][p];
    h[p] -= 0.5 * qpp;
    offset += 0.5 * qpp;
    for (let q = p + 1; q < n; q++) {
      const qpq = Q[p][q] + Q[q][p];
      if (Math.abs(qpq) > 1e-12) {
        const J = 0.25 * qpq;
        h[p] -= J;
        h[q] -= J;
        offset += J;
        couplings.push({ i: p, j: q, J });
      }
    }
  }

  let maxCoeff = 1e-9;
  for (const val of h) maxCoeff = Math.max(maxCoeff, Math.abs(val));
  for (const c of couplings) maxCoeff = Math.max(maxCoeff, Math.abs(c.J));

  return { numQubits: n, h, couplings, offset, energyScale: maxCoeff };
}

function flowResidualForState(stateIdx: number): number {
  const net = new Array<number>(B_FLOW.length).fill(0);
  for (let m = 0; m < ACCRA_EDGES.length; m++) {
    if (((stateIdx >> m) & 1) === 1) {
      net[ACCRA_EDGES[m].from] += 1;
      net[ACCRA_EDGES[m].to] -= 1;
    }
  }
  let sq = 0;
  for (let i = 0; i < B_FLOW.length; i++) {
    const diff = net[i] - B_FLOW[i];
    sq += diff * diff;
  }
  return Math.sqrt(sq);
}

function evalQuboState(stateIdx: number, Q: number[][], constOffset: number): number {
  const n = Q.length;
  let e = constOffset;
  for (let p = 0; p < n; p++) {
    if (((stateIdx >> p) & 1) === 0) continue;
    e += Q[p][p];
    for (let q = p + 1; q < n; q++) {
      if (((stateIdx >> q) & 1) === 1) {
        e += Q[p][q] + Q[q][p];
      }
    }
  }
  return e;
}

function simulateStatevector(
  energies: Float64Array,
  energyScale: number,
  nQubits: number,
  gammas: number[],
  betas: number[]
): Float64Array {
  const dim = 1 << nQubits;
  const re = new Float64Array(dim);
  const im = new Float64Array(dim);
  const initAmp = 1 / Math.sqrt(dim);
  re.fill(initAmp);

  const pLayers = Math.min(gammas.length, betas.length);
  for (let p = 0; p < pLayers; p++) {
    const g = gammas[p] / Math.max(1e-9, energyScale);
    for (let s = 0; s < dim; s++) {
      const angle = g * energies[s];
      const c = Math.cos(angle);
      const sn = Math.sin(angle);
      const r = re[s];
      const m = im[s];
      re[s] = r * c + m * sn;
      im[s] = m * c - r * sn;
    }

    const cosB = Math.cos(betas[p]);
    const sinB = Math.sin(betas[p]);
    for (let q = 0; q < nQubits; q++) {
      const step = 1 << q;
      for (let base = 0; base < dim; base += step << 1) {
        for (let off = 0; off < step; off++) {
          const i0 = base + off;
          const i1 = i0 + step;
          const r0 = re[i0];
          const m0 = im[i0];
          const r1 = re[i1];
          const m1 = im[i1];
          re[i0] = cosB * r0 + sinB * m1;
          im[i0] = cosB * m0 - sinB * r1;
          re[i1] = cosB * r1 + sinB * m0;
          im[i1] = cosB * m1 - sinB * r0;
        }
      }
    }
  }

  const probs = new Float64Array(dim);
  for (let s = 0; s < dim; s++) {
    probs[s] = re[s] * re[s] + im[s] * im[s];
  }
  return probs;
}

export function autoTuneAccraQaoa(
  lambda1: number,
  layers: number
): { gammas: number[]; betas: number[] } {
  const p = Math.max(1, Math.min(5, Math.round(layers)));
  const { Q, constOffset } = buildAccraRoutingQubo(lambda1);
  const ising = quboToIsing(Q, constOffset);
  const dim = 1 << 8;
  const energies = new Float64Array(dim);
  let minE = Infinity;
  for (let s = 0; s < dim; s++) {
    const e = evalQuboState(s, Q, constOffset);
    energies[s] = e;
    if (e < minE) minE = e;
  }

  // Linear adiabatic warm-start schedule + coordinate refinement minimizing <H_C>
  const gammas = Array.from({ length: p }, (_, k) => +(0.4 + ((k + 1) / (p + 1)) * 1.4).toFixed(3));
  const betas = Array.from({ length: p }, (_, k) => +(0.85 * (1 - (k + 0.5) / (p + 0.5)) + 0.12).toFixed(3));

  const expectedEnergy = (gs: number[], bs: number[]) => {
    const probs = simulateStatevector(energies, ising.energyScale, 8, gs, bs);
    let exp = 0;
    for (let s = 0; s < dim; s++) exp += probs[s] * (energies[s] - minE);
    return exp;
  };

  let bestVal = expectedEnergy(gammas, betas);
  const steps = [0.35, 0.14, 0.05];
  for (const step of steps) {
    for (let k = 0; k < p; k++) {
      for (const dir of [-1, 1]) {
        const candG = [...gammas];
        candG[k] = Math.max(0.05, Math.min(Math.PI, +(candG[k] + dir * step).toFixed(3)));
        const val = expectedEnergy(candG, betas);
        if (val < bestVal) {
          bestVal = val;
          gammas[k] = candG[k];
        }
      }
      for (const dir of [-1, 1]) {
        const candB = [...betas];
        candB[k] = Math.max(0.05, Math.min(Math.PI / 2, +(candB[k] + dir * step).toFixed(3)));
        const val = expectedEnergy(gammas, candB);
        if (val < bestVal) {
          bestVal = val;
          betas[k] = candB[k];
        }
      }
    }
  }
  return { gammas, betas };
}

export function runAccraRoutingQaoa(
  lambda1: number,
  layers: number,
  gammas: number[],
  betas: number[]
): RoutingQaoaResult {
  const safeLayers = Math.max(1, Math.min(5, Math.round(layers)));
  const { Q, W, idling, constOffset } = buildAccraRoutingQubo(lambda1);
  const ising = quboToIsing(Q, constOffset);
  const nQubits = ACCRA_EDGES.length;
  const dim = 1 << nQubits;

  const energies = new Float64Array(dim);
  let optState = 0;
  let optEnergy = Infinity;
  for (let s = 0; s < dim; s++) {
    const e = evalQuboState(s, Q, constOffset);
    energies[s] = e;
    if (e < optEnergy) {
      optEnergy = e;
      optState = s;
    }
  }

  const probs = simulateStatevector(
    energies,
    ising.energyScale,
    nQubits,
    gammas.slice(0, safeLayers),
    betas.slice(0, safeLayers)
  );

  const gpsCost = W[0] + W[1] + W[2];
  const gpsDistanceKm = ACCRA_EDGES[0].distanceKm + ACCRA_EDGES[1].distanceKm + ACCRA_EDGES[2].distanceKm;

  // Reference physical optimum (Haatso-Achimota bypass: e3+e4+e5)
  const refOptState = (1 << 3) | (1 << 4) | (1 << 5);
  const refOptCost = W[3] + W[4] + W[5];
  const lambdaCrit = refOptCost / 2.0;

  let quboOptimalCost = 0;
  let quboOptimalDistanceKm = 0;
  const optimalEdges: string[] = [];
  for (let m = 0; m < nQubits; m++) {
    if (((optState >> m) & 1) === 1) {
      quboOptimalCost += W[m];
      quboOptimalDistanceKm += ACCRA_EDGES[m].distanceKm;
      optimalEdges.push(ACCRA_EDGES[m].label);
    }
  }

  const stateRows: RoutingStateProb[] = [];
  let qaoaFeasibleProb = 0;
  for (let s = 0; s < dim; s++) {
    const res = flowResidualForState(s);
    const feasible = res < 1e-6;
    if (feasible) qaoaFeasibleProb += probs[s];
    let cost = 0;
    let dist = 0;
    const labels: string[] = [];
    for (let m = 0; m < nQubits; m++) {
      if (((s >> m) & 1) === 1) {
        cost += W[m];
        dist += ACCRA_EDGES[m].distanceKm;
        labels.push(ACCRA_EDGES[m].label);
      }
    }
    const bitstring = Array.from({ length: nQubits }, (_, idx) => ((s >> (nQubits - 1 - idx)) & 1).toString()).join("");
    stateRows.push({
      bitstring,
      probability: probs[s],
      emissionCost: cost,
      distanceKm: dist,
      flowResidual: res,
      feasible,
      edgeLabels: labels,
    });
  }

  stateRows.sort((a, b) => b.probability - a.probability);
  const optBitstring = Array.from({ length: nQubits }, (_, idx) => ((optState >> (nQubits - 1 - idx)) & 1).toString()).join("");

  return {
    lambda1,
    lambdaCrit,
    layers: safeLayers,
    gammas: gammas.slice(0, safeLayers),
    betas: betas.slice(0, safeLayers),
    gpsCost,
    gpsDistanceKm,
    quboOptimalCost,
    quboOptimalDistanceKm,
    costReductionPct: ((gpsCost - refOptCost) / gpsCost) * 100,
    optimalBitstring: optBitstring,
    optimalEdges,
    qaoaFeasibleProb,
    qaoaOptimalProb: probs[refOptState],
    topStates: stateRows.slice(0, 5),
    ising,
    Q,
    constOffset,
    edgeWeights: W,
    idlingIndex: idling,
  };
}

export function computeLambdaPhaseSweep(): LambdaSweepPoint[] {
  const lambdas = [1, 3, 5, 7, 8.5, 8.75, 8.85, 10, 15, 25, 40, 80, 150];
  return lambdas.map((lam) => {
    const { Q, W, constOffset } = buildAccraRoutingQubo(lam);
    let bestS = 0;
    let bestE = Infinity;
    for (let s = 0; s < 256; s++) {
      const e = evalQuboState(s, Q, constOffset);
      if (e < bestE) {
        bestE = e;
        bestS = s;
      }
    }
    let cost = 0;
    for (let m = 0; m < 8; m++) {
      if (((bestS >> m) & 1) === 1) cost += W[m];
    }
    return {
      lambda1: lam,
      routeCost: cost,
      flowResidual: flowResidualForState(bestS),
    };
  });
}

export function runGamaMonteCarloStressTest(frames = 400, seed = 42): MonteCarloSummary {
  const rng = createMulberry32(seed);
  const sigma = 0.18;
  const samples: number[] = [];
  let sum = 0;
  const checkpoints: Array<{ n: number; mean: number; ci95: number }> = [];
  const marks = new Set([25, 50, 100, 150, 200, 250, 300, 350, frames]);

  for (let f = 1; f <= frames; f++) {
    const pm25Frame = GAMA_EMPIRICAL_PM25.map((med) => med * Math.exp(sigma * sampleStandardNormal(rng)));
    const { Q, W, constOffset } = buildAccraRoutingQubo(150.0, pm25Frame);
    let bestS = 0;
    let bestE = Infinity;
    for (let s = 0; s < 256; s++) {
      const e = evalQuboState(s, Q, constOffset);
      if (e < bestE) {
        bestE = e;
        bestS = s;
      }
    }
    const wGps = W[0] + W[1] + W[2];
    let wQubo = 0;
    for (let m = 0; m < 8; m++) {
      if (((bestS >> m) & 1) === 1) wQubo += W[m];
    }
    const saving = ((wGps - wQubo) / wGps) * 100.0;
    samples.push(saving);
    sum += saving;

    if (marks.has(f)) {
      const mean = sum / f;
      let variance = 0;
      for (let k = 0; k < f; k++) {
        const d = samples[k] - mean;
        variance += d * d;
      }
      const sem = f > 1 ? Math.sqrt(variance / (f - 1)) / Math.sqrt(f) : 0;
      checkpoints.push({ n: f, mean, ci95: 1.96 * sem });
    }
  }

  const mean = sum / frames;
  let variance = 0;
  for (const x of samples) variance += (x - mean) * (x - mean);
  const sem = Math.sqrt(variance / Math.max(1, frames - 1)) / Math.sqrt(frames);

  return {
    frames,
    meanReductionPct: mean,
    semPct: sem,
    ci95Pct: 1.96 * sem,
    checkpoints,
  };
}

export function runVpp30QubitAnnealing(ensembleRuns = 30, sweeps = 120, seed = 42): VppAnnealResult {
  const hours = ["08:00", "11:00", "14:00", "17:00", "20:00", "23:00"];
  const applianceNames = [
    "Cluster A: Commercial Cooling (37 kW)",
    "Cluster B: Smart Washers (5 kW)",
    "Cluster C: Dishwashers / Dryers (13 kW)",
    "Cluster D: EV Fleet Chargers (47 kW)",
    "Cluster E: Thermal Water Heaters (20 kW)",
  ];
  const T = hours.length;
  const solarKw = [15.0, 75.0, 105.0, 45.0, 0.0, 0.0];
  const kappaGrid = [0.62, 0.28, 0.18, 0.48, 0.74, 0.42];
  const pInflex = [68.0, 55.0, 50.0, 72.0, 78.0, 65.0];
  const P_a = [37.0, 5.0, 13.0, 47.0, 20.0];
  const pTarget = [0.0, 37.0, 65.0, 0.0, 0.0, 20.0];
  const lambda2 = 0.25;
  const lambda3 = 500.0;
  const numApp = P_a.length;
  const N = numApp * T;

  const uncoordSlots = [0, 0, 3, 4, 4];
  const loadUncoordinated = [...pInflex];
  for (let a = 0; a < numApp; a++) loadUncoordinated[uncoordSlots[a]] += P_a[a];

  // Build 30x30 QUBO Q_grid
  const Q: number[][] = Array.from({ length: N }, () => new Array(N).fill(0));
  let constOffset = lambda3 * numApp;
  for (let t = 0; t < T; t++) constOffset += lambda2 * pTarget[t] * pTarget[t];

  for (let a = 0; a < numApp; a++) {
    for (let t = 0; t < T; t++) {
      const p = a * T + t;
      Q[p][p] += kappaGrid[t] * P_a[a] + lambda2 * (P_a[a] * P_a[a] - 2 * P_a[a] * pTarget[t]) - lambda3;
      for (let t2 = t + 1; t2 < T; t2++) {
        Q[p][a * T + t2] += 2 * lambda3;
      }
    }
    for (let a2 = a + 1; a2 < numApp; a2++) {
      for (let t = 0; t < T; t++) {
        Q[a * T + t][a2 * T + t] += 2 * lambda2 * P_a[a] * P_a[a2];
      }
    }
  }

  let nonZeroQEntries = 0;
  for (let r = 0; r < N; r++) {
    for (let c = r; c < N; c++) {
      if (Math.abs(Q[r][c]) > 1e-9) nonZeroQEntries++;
    }
  }

  const evalSlots = (slots: number[]): number => {
    let e = constOffset;
    for (let a = 0; a < numApp; a++) {
      const p = a * T + slots[a];
      e += Q[p][p];
      for (let a2 = a + 1; a2 < numApp; a2++) {
        const q = a2 * T + slots[a2];
        e += Q[p][q];
      }
    }
    return e;
  };

  // Exact ground state over 6^5 = 7,776 single-slot feasible schedules
  let groundEnergy = Infinity;
  let optimalSlots = [0, 0, 0, 0, 0];
  for (let s0 = 0; s0 < T; s0++) {
    for (let s1 = 0; s1 < T; s1++) {
      for (let s2 = 0; s2 < T; s2++) {
        for (let s3 = 0; s3 < T; s3++) {
          for (let s4 = 0; s4 < T; s4++) {
            const cand = [s0, s1, s2, s3, s4];
            const e = evalSlots(cand);
            if (e < groundEnergy) {
              groundEnergy = e;
              optimalSlots = cand;
            }
          }
        }
      }
    }
  }

  // Quantum-Inspired Metropolis-Hastings Simulated Annealing (geometric cooling)
  const rng = createMulberry32(seed);
  const beta0 = 0.005;
  const betaF = 0.5;
  const sumE = new Float64Array(sweeps);
  const hits = new Float64Array(sweeps);

  for (let run = 0; run < ensembleRuns; run++) {
    const cur = Array.from({ length: numApp }, () => Math.floor(rng() * T));
    let eCur = evalSlots(cur);
    for (let k = 0; k < sweeps; k++) {
      const betaK = beta0 * Math.pow(betaF / beta0, k / Math.max(1, sweeps - 1));
      const aFlip = Math.floor(rng() * numApp);
      const tNew = Math.floor(rng() * T);
      const oldT = cur[aFlip];
      cur[aFlip] = tNew;
      const eCand = evalSlots(cur);
      const dH = eCand - eCur;
      if (dH <= 0 || rng() < Math.exp(-betaK * dH)) {
        eCur = eCand;
      } else {
        cur[aFlip] = oldT;
      }
      sumE[k] += eCur;
      if (Math.abs(eCur - groundEnergy) < 1e-5) hits[k] += 1;
    }
  }

  const convergenceCurve: Array<{ sweep: number; residual: number; fidelityPct: number }> = [];
  const stride = Math.max(1, Math.floor(sweeps / 15));
  for (let k = 0; k < sweeps; k++) {
    if (k === 0 || k === sweeps - 1 || (k + 1) % stride === 0) {
      convergenceCurve.push({
        sweep: k + 1,
        residual: Math.max(0, sumE[k] / ensembleRuns - groundEnergy),
        fidelityPct: (hits[k] / ensembleRuns) * 100,
      });
    }
  }

  const loadQuboVpp = [...pInflex];
  for (let a = 0; a < numApp; a++) loadQuboVpp[optimalSlots[a]] += P_a[a];

  const peakUncoordKw = loadUncoordinated[4];
  const peakVppKw = loadQuboVpp[4];
  const peakShavingPct = ((peakUncoordKw - peakVppKw) / peakUncoordKw) * 100;

  let emissionsBase = 0;
  let emissionsOpt = 0;
  for (let t = 0; t < T; t++) {
    emissionsBase += kappaGrid[t] * loadUncoordinated[t];
    emissionsOpt += kappaGrid[t] * loadQuboVpp[t];
  }

  return {
    hours,
    applianceNames,
    applianceKw: P_a,
    solarKw,
    kappaGrid,
    loadUncoordinated,
    loadQuboVpp,
    optimalSlots,
    peakUncoordKw,
    peakVppKw,
    peakShavingPct,
    emissionsBase,
    emissionsOpt,
    emissionsReductionPct: ((emissionsBase - emissionsOpt) / emissionsBase) * 100,
    groundEnergy,
    sweeps,
    ensembleRuns,
    finalResidual: Math.max(0, sumE[sweeps - 1] / ensembleRuns - groundEnergy),
    groundFidelityPct: (hits[sweeps - 1] / ensembleRuns) * 100,
    convergenceCurve,
    nonZeroQEntries,
  };
}

export function generateExactOpenQasm3(result: RoutingQaoaResult): string {
  const NL = String.fromCharCode(10);
  const { ising, gammas, betas, layers, lambda1 } = result;
  const scale = Math.max(1e-9, ising.energyScale);
  const lines: string[] = [
    "OPENQASM 3.0;",
    'include "stdgates.inc";',
    "// CarbonIQ 8-Qubit Greater Accra Green Fleet Routing QAOA Circuit",
    "// Exact Ising Hamiltonian H_C = sum_i h_i Z_i + sum_{i<j} J_{ij} Z_i Z_j (lambda_1 = " + lambda1.toFixed(2) + ")",
    "// Compatible with IBM Quantum (Torino/Brisbane), Amazon Braket, and Azure Quantum",
    "qubit[8] q;",
    "bit[8] c;",
    "",
    "// Prepare uniform superposition |+>^{\\otimes 8}",
  ];

  for (let i = 0; i < 8; i++) lines.push("h q[" + i + "];");

  for (let p = 0; p < layers; p++) {
    const g = gammas[p] / scale;
    const b2 = (2 * betas[p]).toFixed(5);
    lines.push("", "// Layer " + (p + 1) + ": Cost Unitary exp(-i * gamma_" + (p + 1) + " * H_C)");
    for (let i = 0; i < 8; i++) {
      const theta = 2 * g * ising.h[i];
      if (Math.abs(theta) > 1e-6) {
        lines.push("rz(" + theta.toFixed(5) + ") q[" + i + "];");
      }
    }
    for (const c of ising.couplings) {
      const phi = 2 * g * c.J;
      if (Math.abs(phi) > 1e-6) {
        lines.push("cx q[" + c.i + "], q[" + c.j + "];");
        lines.push("rz(" + phi.toFixed(5) + ") q[" + c.j + "];");
        lines.push("cx q[" + c.i + "], q[" + c.j + "];");
      }
    }
    lines.push("// Layer " + (p + 1) + ": Transverse-Field X-Mixer exp(-i * beta_" + (p + 1) + " * sum X_i)");
    for (let i = 0; i < 8; i++) {
      lines.push("rx(" + b2 + ") q[" + i + "];");
    }
  }

  lines.push("", "// Computational basis readout", "c = measure q;");
  return lines.join(NL) + NL;
}

export function buildHardwareBqmExportJson(routing: RoutingQaoaResult, vpp: VppAnnealResult): string {
  const linear: Record<string, number> = {};
  const quadratic: Record<string, number> = {};
  for (let i = 0; i < routing.Q.length; i++) {
    linear["e" + i] = +routing.Q[i][i].toFixed(6);
    for (let j = i + 1; j < routing.Q.length; j++) {
      const val = routing.Q[i][j] + routing.Q[j][i];
      if (Math.abs(val) > 1e-9) {
        quadratic["e" + i + ",e" + j] = +val.toFixed(6);
      }
    }
  }

  const payload = {
    schema: "carboniq.quantum.bqm.v2",
    exportedAtUtc: new Date().toISOString(),
    accraRouting8Qubit: {
      lambda1: routing.lambda1,
      lambdaCrit: +routing.lambdaCrit.toFixed(4),
      gpsBaselineCost: +routing.gpsCost.toFixed(4),
      quboOptimalCost: +routing.quboOptimalCost.toFixed(4),
      costReductionPct: +routing.costReductionPct.toFixed(2),
      optimalBitstring: routing.optimalBitstring,
      optimalEdges: routing.optimalEdges,
      quboOffset: +routing.constOffset.toFixed(6),
      quboLinear: linear,
      quboQuadratic: quadratic,
      ising: {
        offset: +routing.ising.offset.toFixed(6),
        h: routing.ising.h.map((v) => +v.toFixed(6)),
        J: routing.ising.couplings.map((c) => ({ i: c.i, j: c.j, J: +c.J.toFixed(6) })),
      },
    },
    vppMicrogrid30Qubit: {
      qubits: 30,
      nonZeroMatrixTerms: vpp.nonZeroQEntries,
      groundEnergy: +vpp.groundEnergy.toFixed(4),
      peak2000UncoordinatedKw: vpp.peakUncoordKw,
      peak2000QuboVppKw: vpp.peakVppKw,
      peakShavingPct: +vpp.peakShavingPct.toFixed(2),
      emissionsReductionPct: +vpp.emissionsReductionPct.toFixed(2),
      optimalScheduleByHour: vpp.applianceNames.map((name, idx) => ({
        appliance: name,
        assignedSlot: vpp.hours[vpp.optimalSlots[idx]],
      })),
    },
  };
  return JSON.stringify(payload, null, 2);
}

export function generateFqkitPythonRunner(result: RoutingQaoaResult): string {
  const NL = String.fromCharCode(10);
  const { ising, gammas, betas, layers, lambda1 } = result;
  const scale = Math.max(1e-9, ising.energyScale);
  const lines: string[] = [
    "#!/usr/bin/env python3",
    "# CarbonIQ 8-Qubit Greater Accra QAOA Runner using FQkit (Pure Python + NumPy)",
    "# Local simulator: pip install fqkit",
    '# Optional QPU hardware: pip install "fqkit[ibm]"  OR  pip install "fqkit[braket]"',
    "import numpy as np",
    "from fqkit import QuantumCircuit, Hadamard, CNOT, RX, RZ, run, measure_all",
    "",
    "def build_accra_qaoa_circuit() -> QuantumCircuit:",
    "    qc = QuantumCircuit(8)",
    "    # Uniform superposition |+>^{\\otimes 8}",
    "    for q in range(8):",
    "        qc.add_gate(Hadamard(), [q])",
  ];

  for (let p = 0; p < layers; p++) {
    const g = gammas[p] / scale;
    const b2 = (2 * betas[p]).toFixed(5);
    lines.push("", "    # QAOA Layer " + (p + 1) + " (lambda_1 = " + lambda1.toFixed(1) + ")");
    for (let i = 0; i < 8; i++) {
      const theta = 2 * g * ising.h[i];
      if (Math.abs(theta) > 1e-6) {
        lines.push("    qc.add_gate(RZ(" + theta.toFixed(5) + "), [" + i + "])");
      }
    }
    for (const c of ising.couplings) {
      const phi = 2 * g * c.J;
      if (Math.abs(phi) > 1e-6) {
        lines.push("    qc.add_gate(CNOT(), [" + c.i + ", " + c.j + "])");
        lines.push("    qc.add_gate(RZ(" + phi.toFixed(5) + "), [" + c.j + "])");
        lines.push("    qc.add_gate(CNOT(), [" + c.i + ", " + c.j + "])");
      }
    }
    for (let i = 0; i < 8; i++) {
      lines.push("    qc.add_gate(RX(" + b2 + "), [" + i + "])");
    }
  }

  lines.push(
    "    return qc",
    "",
    'if __name__ == "__main__":',
    "    qc = build_accra_qaoa_circuit()",
    "    state = run(qc)",
    "    counts = measure_all(state, shots=2048)",
    "    top5 = sorted(counts.items(), key=lambda kv: kv[1], reverse=True)[:5]",
    '    print("CarbonIQ Accra 8-Qubit QAOA (FQkit Local Statevector, 2048 shots):")',
    "    for bitstr, shots in top5:",
    '        print(f"  |{bitstr}> : {shots} shots ({shots / 2048 * 100:.2f}%)")',
    '    # Reference Haatso-Achimota green bypass: e3=1, e4=1, e5=1 (cost 17.586 vs GPS 66.825)',
    "    # To run on physical IBM Quantum or Amazon Braket hardware, export OpenQASM from CarbonIQ",
    '    # or use FQkit hardware extras: pip install "fqkit[ibm]" / "fqkit[braket]".'
  );
  return lines.join(NL) + NL;
}
