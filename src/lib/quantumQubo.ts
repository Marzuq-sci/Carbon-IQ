export interface CorridorQubit {
  qubit: number;
  code: string;
  name: string;
  co2SavedKg: number;
  budgetUnits: number;
}

export interface QaoaStateResult {
  bitstring: string;
  probability: number;
  co2SavedKg: number;
  budgetUnits: number;
  selectedNames: string[];
}

export interface QaoaSimulationOutput {
  gamma: number;
  beta: number;
  layers: number;
  budgetCap: number;
  topStates: QaoaStateResult[];
  bestQuantumState: QaoaStateResult;
  classicalOptimum: QaoaStateResult;
  expectedCo2SavedKg: number;
}

export const CORRIDOR_QUBITS: CorridorQubit[] = [
  { qubit: 0, code: "ACC-EV", name: "Accra Electric BRT Feeder", co2SavedKg: 42, budgetUnits: 2 },
  { qubit: 1, code: "TMA-RL", name: "Tema-Accra Low-Carbon Rail", co2SavedKg: 58, budgetUnits: 3 },
  { qubit: 2, code: "EU-CB", name: "EU Corridor Bio-SAF / Rail Split", co2SavedKg: 65, budgetUnits: 3 },
  { qubit: 3, code: "HUB-MC", name: "Last-Mile EV Cargo & Accessible Hub", co2SavedKg: 34, budgetUnits: 1 },
];

// Pairwise synergy weights (negative value rewards joint deployment)
const COUPLINGS: Array<[number, number, number]> = [
  [0, 1, -12],
  [0, 3, -9],
  [1, 2, -14],
  [2, 3, -6],
];

function evaluateBitstring(stateIdx: number, budgetCap: number): { energy: number; co2: number; budget: number; bits: number[] } {
  const bits = [0, 1, 2, 3].map((q) => (stateIdx >> q) & 1);
  let co2 = 0;
  let budget = 0;
  for (let i = 0; i < 4; i++) {
    if (bits[i] === 1) {
      co2 += CORRIDOR_QUBITS[i].co2SavedKg;
      budget += CORRIDOR_QUBITS[i].budgetUnits;
    }
  }
  let synergyBonus = 0;
  for (const [i, j, weight] of COUPLINGS) {
    if (bits[i] === 1 && bits[j] === 1) {
      synergyBonus += weight;
    }
  }
  const excess = Math.max(0, budget - budgetCap);
  const penalty = excess * excess * 48;
  const energy = -co2 + synergyBonus + penalty;
  return { energy, co2, budget, bits };
}

export function runQaoaCarbonOptimizer(gamma: number, beta: number, layers: number, budgetCap: number): QaoaSimulationOutput {
  const nQubits = 4;
  const dim = 1 << nQubits;
  const energies = new Float64Array(dim);
  const co2Arr = new Float64Array(dim);
  const budgetArr = new Float64Array(dim);

  let minE = Infinity;
  let maxE = -Infinity;
  for (let s = 0; s < dim; s++) {
    const res = evaluateBitstring(s, budgetCap);
    energies[s] = res.energy;
    co2Arr[s] = res.co2;
    budgetArr[s] = res.budget;
    if (res.energy < minE) minE = res.energy;
    if (res.energy > maxE) maxE = res.energy;
  }

  const span = Math.max(1, maxE - minE);

  // Initialize |+>^{otimes 4} uniform superposition
  const re = new Float64Array(dim);
  const im = new Float64Array(dim);
  const initAmp = 1 / Math.sqrt(dim);
  for (let s = 0; s < dim; s++) {
    re[s] = initAmp;
    im[s] = 0;
  }

  const safeLayers = Math.max(1, Math.min(5, Math.round(layers)));
  const cosB = Math.cos(beta);
  const sinB = Math.sin(beta);

  for (let p = 0; p < safeLayers; p++) {
    // Cost Unitary: exp(-i * gamma * H_C)
    for (let s = 0; s < dim; s++) {
      const normE = ((energies[s] - minE) / span) * Math.PI;
      const angle = gamma * normE;
      const c = Math.cos(angle);
      const sn = Math.sin(angle);
      const r = re[s];
      const m = im[s];
      re[s] = r * c + m * sn;
      im[s] = m * c - r * sn;
    }

    // Mixer Unitary: prod_q exp(-i * beta * X_q)
    for (let q = 0; q < nQubits; q++) {
      const step = 1 << q;
      for (let base = 0; base < dim; base += step << 1) {
        for (let offset = 0; offset < step; offset++) {
          const i0 = base + offset;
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

  const allStates: QaoaStateResult[] = [];
  let expectedCo2SavedKg = 0;

  for (let s = 0; s < dim; s++) {
    const prob = re[s] * re[s] + im[s] * im[s];
    const bitstring = [3, 2, 1, 0].map((q) => ((s >> q) & 1).toString()).join("");
    const selectedNames = CORRIDOR_QUBITS.filter((c) => ((s >> c.qubit) & 1) === 1).map((c) => c.name);
    if (budgetArr[s] <= budgetCap) {
      expectedCo2SavedKg += prob * co2Arr[s];
    }
    allStates.push({
      bitstring,
      probability: prob,
      co2SavedKg: co2Arr[s],
      budgetUnits: budgetArr[s],
      selectedNames,
    });
  }

  const byProb = [...allStates].sort((a, b) => b.probability - a.probability);
  const feasible = allStates
    .filter((st) => st.budgetUnits <= budgetCap)
    .sort((a, b) => b.co2SavedKg - a.co2SavedKg);

  return {
    gamma,
    beta,
    layers: safeLayers,
    budgetCap,
    topStates: byProb.slice(0, 4),
    bestQuantumState: byProb[0],
    classicalOptimum: feasible[0] || byProb[0],
    expectedCo2SavedKg,
  };
}

export function generateOpenQasm3(gamma: number, beta: number, layers: number): string {
  const safeLayers = Math.max(1, Math.min(5, Math.round(layers)));
  const g = gamma.toFixed(4);
  const b = (2 * beta).toFixed(4);
  const lines: string[] = [
    "OPENQASM 3.0;",
    'include "stdgates.inc";',
    "// CarbonIQ 4-Qubit QAOA Corridor Carbon Optimizer Circuit",
    "qubit[4] q;",
    "bit[4] c;",
    "",
    "// Uniform superposition |+>^4",
    "h q[0];",
    "h q[1];",
    "h q[2];",
    "h q[3];",
  ];

  for (let p = 1; p <= safeLayers; p++) {
    lines.push("", "// QAOA Layer " + p + " - Cost Hamiltonian U_C(gamma)");
    lines.push("rz(" + g + ") q[0];");
    lines.push("rz(" + (gamma * 1.15).toFixed(4) + ") q[1];");
    lines.push("rz(" + (gamma * 1.25).toFixed(4) + ") q[2];");
    lines.push("rz(" + (gamma * 0.85).toFixed(4) + ") q[3];");
    lines.push("cx q[0], q[1]; rz(" + (gamma * 0.4).toFixed(4) + ") q[1]; cx q[0], q[1];");
    lines.push("cx q[1], q[2]; rz(" + (gamma * 0.45).toFixed(4) + ") q[2]; cx q[1], q[2];");
    lines.push("cx q[0], q[3]; rz(" + (gamma * 0.3).toFixed(4) + ") q[3]; cx q[0], q[3];");
    lines.push("// QAOA Layer " + p + " - X-Mixer Hamiltonian U_B(beta)");
    lines.push("rx(" + b + ") q[0];");
    lines.push("rx(" + b + ") q[1];");
    lines.push("rx(" + b + ") q[2];");
    lines.push("rx(" + b + ") q[3];");
  }

  lines.push("", "// Measure all 4 corridor qubits", "c = measure q;");
  return lines.join("\n") + "\n";
}
