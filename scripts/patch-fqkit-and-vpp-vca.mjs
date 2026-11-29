import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

// A. Append generateFqkitPythonRunner to src/lib/quantumQubo.ts (idempotent)
const quboPath = path.join(root, "src", "lib", "quantumQubo.ts");
let quboSrc = fs.readFileSync(quboPath, "utf8");

const fqkitFn = `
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
    "    # Uniform superposition |+>^{\\\\otimes 8}",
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
`;

if (!quboSrc.includes("export function generateFqkitPythonRunner")) {
  quboSrc = quboSrc.trimEnd() + "\n" + fqkitFn;
  fs.writeFileSync(quboPath, quboSrc, "utf8");
  console.log("Added generateFqkitPythonRunner() to src/lib/quantumQubo.ts");
} else {
  console.log("generateFqkitPythonRunner() already present in src/lib/quantumQubo.ts");
}

// B. Append 30-Qubit VPP Binary VCA (Autoregressive Softmax RNN + BPTT + Adam) to src/lib/variationalNeuralAnnealing.ts
const vnaPath = path.join(root, "src", "lib", "variationalNeuralAnnealing.ts");
let vnaSrc = fs.readFileSync(vnaPath, "utf8");

const vppVcaBlock = `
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
`;

if (!vnaSrc.includes("export function runVpp30QubitVca")) {
  vnaSrc = vnaSrc.trimEnd() + "\n" + vppVcaBlock;
  fs.writeFileSync(vnaPath, vnaSrc, "utf8");
  console.log("Added runVpp30QubitVca() to src/lib/variationalNeuralAnnealing.ts");
} else {
  console.log("runVpp30QubitVca() already present in src/lib/variationalNeuralAnnealing.ts");
}