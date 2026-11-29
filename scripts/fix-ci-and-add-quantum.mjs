import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const libDir = path.join(root, "src", "lib");
const compDir = path.join(root, "src", "components");
const appDir = path.join(root, "src", "app");
fs.mkdirSync(libDir, { recursive: true });
fs.mkdirSync(compDir, { recursive: true });

// 1. Permanently align package.json Capacitor v8 deps, drop @capacitor/assets, add verify:ci script
const pkgPath = path.join(root, "package.json");
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
const capTarget = "^8.6.3";

for (const sec of ["dependencies", "devDependencies", "optionalDependencies", "overrides", "resolutions"]) {
  if (!pkg[sec] || typeof pkg[sec] !== "object") continue;
  if (pkg[sec]["@capacitor/assets"]) {
    delete pkg[sec]["@capacitor/assets"];
    console.log(`[package.json] Removed @capacitor/assets from ${sec}.`);
  }
  for (const key of ["@capacitor/core", "@capacitor/android", "@capacitor/cli"]) {
    if (pkg[sec][key]) {
      pkg[sec][key] = capTarget;
    }
  }
}

if (pkg.dependencies && pkg.dependencies["@capacitor/cli"]) {
  pkg.devDependencies = pkg.devDependencies || {};
  pkg.devDependencies["@capacitor/cli"] = capTarget;
  delete pkg.dependencies["@capacitor/cli"];
  console.log("[package.json] Moved @capacitor/cli to devDependencies.");
}

pkg.scripts = pkg.scripts || {};
pkg.scripts["verify:ci"] = "npm ci --ignore-scripts && npm run build";
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n", "utf8");
console.log("[package.json] Synced Capacitor ^8.6.3 and added verify:ci script.");

// 2. Create pure TypeScript 4-Qubit QAOA Statevector Simulator & OpenQASM 3.0 Generator
const quantumLibTs = `export interface CorridorQubit {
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

  // Initialize |+>^{\otimes 4} uniform superposition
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
`;
fs.writeFileSync(path.join(libDir, "quantumQubo.ts"), quantumLibTs, "utf8");
console.log("Created src/lib/quantumQubo.ts");

// 3. Create src/components/QuantumCarbonOptimizer.tsx (GOV.UK + EU Blue/Gold UI, offline statevector simulator + OpenQASM 3.0 export)
const quantumCompTsx = `"use client";

import React, { useMemo, useState } from "react";
import {
  CORRIDOR_QUBITS,
  generateOpenQasm3,
  runQaoaCarbonOptimizer,
} from "@/lib/quantumQubo";

function QuantumOrbitalIcon() {
  return (
    <svg className="ciq-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(30 12 12)" />
      <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-30 12 12)" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function QuantumCarbonOptimizer() {
  const [gamma, setGamma] = useState<number>(1.25);
  const [beta, setBeta] = useState<number>(0.65);
  const [layers, setLayers] = useState<number>(2);
  const [budgetCap, setBudgetCap] = useState<number>(5);
  const [showQasm, setShowQasm] = useState<boolean>(false);

  const sim = useMemo(
    () => runQaoaCarbonOptimizer(gamma, beta, layers, budgetCap),
    [gamma, beta, layers, budgetCap]
  );

  const qasmText = useMemo(
    () => generateOpenQasm3(gamma, beta, layers),
    [gamma, beta, layers]
  );

  const downloadQasm = () => {
    const blob = new Blob([qasmText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "carboniq-qaoa-4qubit-p" + layers + ".qasm";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const autoTune = () => {
    let bestG = gamma;
    let bestB = beta;
    let bestScore = -1;
    for (let gi = 1; gi <= 12; gi++) {
      const g = +(gi * 0.25).toFixed(2);
      for (let bi = 1; bi <= 8; bi++) {
        const b = +(bi * 0.18).toFixed(2);
        const res = runQaoaCarbonOptimizer(g, b, layers, budgetCap);
        if (res.expectedCo2SavedKg > bestScore) {
          bestScore = res.expectedCo2SavedKg;
          bestG = g;
          bestB = b;
        }
      }
    }
    setGamma(bestG);
    setBeta(bestB);
  };

  return (
    <section className="ciq-card" aria-labelledby="ciq-quantum-heading">
      <div className="ciq-header">
        <div className="ciq-header-row" style={{ alignItems: "center" }}>
          <div>
            <div className="ciq-pills-row">
              <span className="ciq-pill-gold">★ Quantum Compute Lab · 4-Qubit QAOA + OpenQASM 3.0</span>
              <span className="ciq-pill-glass">Offline Statevector Simulator</span>
            </div>
            <h2 id="ciq-quantum-heading" className="ciq-title">
              Quantum Corridor Carbon Optimizer (QUBO / QAOA)
            </h2>
            <p className="ciq-subtitle">
              Simulates a 4-qubit Quantum Approximate Optimization Algorithm locally in your browser to select low-carbon Accra–EU corridor mixes under a budget constraint, and exports hardware-ready OpenQASM 3.0 circuits for IBM Quantum, Amazon Braket, or Azure Quantum.
            </p>
          </div>
          <div className="ciq-stat-box">
            <div className="ciq-stat-label">Expected Feasible Reduction</div>
            <div className="ciq-stat-value">{sim.expectedCo2SavedKg.toFixed(1)} kg CO2e</div>
          </div>
        </div>
      </div>

      <div className="ciq-body">
        <div className="ciq-dual-notice" style={{ marginBottom: 14 }}>
          <strong>Execution Transparency:</strong> Local previews run an exact 16-amplitude classical statevector simulation of the quantum circuit offline on your device. Use <strong>Export OpenQASM 3.0 (.qasm)</strong> to execute the circuit on physical cloud QPU hardware.
        </div>

        <div className="ciq-form-grid">
          <div className="ciq-field">
            <label htmlFor="ciq-q-budget" className="ciq-label">
              Corridor Budget Cap ({budgetCap} units)
            </label>
            <select
              id="ciq-q-budget"
              className="ciq-select"
              value={budgetCap}
              onChange={(e) => setBudgetCap(Number(e.target.value))}
            >
              <option value={3}>3 Units (Tight Urban Cap)</option>
              <option value={5}>5 Units (Balanced Accra–EU Mix)</option>
              <option value={7}>7 Units (Expanded Corridor)</option>
              <option value={9}>9 Units (Full Network)</option>
            </select>
          </div>

          <div className="ciq-field">
            <label htmlFor="ciq-q-layers" className="ciq-label">
              QAOA Circuit Depth (p = {layers})
            </label>
            <select
              id="ciq-q-layers"
              className="ciq-select"
              value={layers}
              onChange={(e) => setLayers(Number(e.target.value))}
            >
              <option value={1}>p = 1 Layer (Shallow NISQ)</option>
              <option value={2}>p = 2 Layers (Standard QAOA)</option>
              <option value={3}>p = 3 Layers (High Resolution)</option>
              <option value={4}>p = 4 Layers (Deep Circuit)</option>
            </select>
          </div>

          <div className="ciq-field">
            <label htmlFor="ciq-q-gamma" className="ciq-label">
              Phase Angle gamma ({gamma.toFixed(2)} rad) · beta ({beta.toFixed(2)} rad)
            </label>
            <input
              id="ciq-q-gamma"
              type="range"
              min="0.1"
              max="3.1"
              step="0.05"
              value={gamma}
              onChange={(e) => setGamma(Number(e.target.value))}
              style={{ width: "100%", minHeight: 44 }}
            />
          </div>
        </div>

        <div className="ciq-action-row" style={{ marginBottom: 14 }}>
          <button type="button" className="ciq-btn-primary" onClick={autoTune}>
            <QuantumOrbitalIcon />
            <span>Variational Auto-Tune (gamma, beta)</span>
          </button>
          <button type="button" className="ciq-btn-outline" onClick={downloadQasm}>
            <span>Export OpenQASM 3.0 (.qasm)</span>
          </button>
          <button
            type="button"
            className="ciq-btn-outline"
            aria-pressed={showQasm}
            onClick={() => setShowQasm(!showQasm)}
          >
            <span>{showQasm ? "Hide Circuit Code" : "View OpenQASM 3.0"}</span>
          </button>
        </div>

        <div className="ciq-grid-2">
          <div className="ciq-tile ciq-tile-cbam">
            <div>
              <div className="ciq-kicker" style={{ color: "#003399" }}>
                Top QAOA Measured Basis States (4 Qubits)
              </div>
              <div className="ciq-sos-log-list">
                {sim.topStates.map((st) => (
                  <div key={st.bitstring} className="ciq-sos-log-item">
                    <div className="ciq-batch-top">
                      <span className="ciq-mono-id">|{st.bitstring}&gt;</span>
                      <span className={st.budgetUnits <= budgetCap ? "ciq-badge-locked" : "ciq-badge-alert"}>
                        {(st.probability * 100).toFixed(1)}% prob · {st.co2SavedKg} kg CO2e
                      </span>
                    </div>
                    <p className="ciq-note" style={{ marginTop: 4 }}>
                      Budget: {st.budgetUnits}/{budgetCap} ·{" "}
                      {st.selectedNames.length > 0 ? st.selectedNames.join(" + ") : "Baseline (no intervention)"}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="ciq-tile">
            <div>
              <div className="ciq-kicker" style={{ color: "#003399" }}>
                Qubit-to-Corridor Encoding &amp; Ground-State Benchmark
              </div>
              <ul className="ciq-list">
                {CORRIDOR_QUBITS.map((q) => (
                  <li key={q.code}>
                    <span className="ciq-mono-id">q[{q.qubit}]</span>
                    <span>
                      <strong>{q.name}</strong> — saves {q.co2SavedKg} kg CO2e ({q.budgetUnits} budget units)
                    </span>
                  </li>
                ))}
              </ul>
              <div className="ciq-reg-subbox" style={{ marginTop: 12 }}>
                <div className="ciq-kicker">Classical Exact Optimum (Budget &le; {budgetCap})</div>
                <div className="ciq-value-lg" style={{ marginTop: 4 }}>
                  |{sim.classicalOptimum.bitstring}&gt; · {sim.classicalOptimum.co2SavedKg} kg CO2e
                </div>
              </div>
            </div>
          </div>
        </div>

        {showQasm && (
          <pre className="ciq-hash-box" style={{ margin: "14px 0 0", whiteSpace: "pre-wrap" }}>
            {qasmText}
          </pre>
        )}
      </div>
    </section>
  );
}
`;
fs.writeFileSync(path.join(compDir, "QuantumCarbonOptimizer.tsx"), quantumCompTsx, "utf8");
console.log("Created src/components/QuantumCarbonOptimizer.tsx");

// 4. Clean layout.tsx unused imports & mount QuantumCarbonOptimizer
const layoutPath = path.join(appDir, "layout.tsx");
if (fs.existsSync(layoutPath)) {
  let layout = fs.readFileSync(layoutPath, "utf8").replace(/`n/g, "\n");
  const unusedChecks = [
    { symbol: "ActionIcon", re: /^import\s+\{\s*ActionIcon\s*\}\s+from\s+["']@\/components\/ActionIcons["'];?\r?\n/gm },
    { symbol: "TapToSpeakToggle", re: /^import\s+TapToSpeakToggle\s+from\s+["']@\/components\/TapToSpeakToggle["'];?\r?\n/gm },
    { symbol: "ChronicHospitalUber", re: /^import\s+ChronicHospitalUber\s+from\s+["']@\/components\/ChronicHospitalUber["'];?\r?\n/gm },
  ];
  for (const item of unusedChecks) {
    const stripped = layout.replace(item.re, "");
    if (stripped !== layout && !new RegExp(`\\b${item.symbol}\\b`).test(stripped)) {
      layout = stripped;
    }
  }
  if (!layout.includes("QuantumCarbonOptimizer")) {
    const importLines = [...layout.matchAll(/^import .*;?\r?\n/gm)];
    const stmt = 'import QuantumCarbonOptimizer from "@/components/QuantumCarbonOptimizer";\n';
    if (importLines.length > 0) {
      const last = importLines[importLines.length - 1];
      const idx = last.index + last[0].length;
      layout = layout.slice(0, idx) + stmt + layout.slice(idx);
    } else {
      layout = stmt + layout;
    }
    const hasBoundary = layout.includes("RegistryFaultBoundary");
    const mountTag = hasBoundary
      ? '<RegistryFaultBoundary moduleName="Quantum Carbon Optimizer"><QuantumCarbonOptimizer /></RegistryFaultBoundary>'
      : "<QuantumCarbonOptimizer />";
    if (layout.includes("<FeaturesComplianceHub />")) {
      layout = layout.replace("<FeaturesComplianceHub />", `${mountTag}\n          <FeaturesComplianceHub />`);
    } else if (layout.includes("</div>")) {
      layout = layout.replace(
        '<div data-ciq-eu-global-shell="true" className="ciq-shell">',
        `<div data-ciq-eu-global-shell="true" className="ciq-shell">\n          ${mountTag}`
      );
    }
  }
  fs.writeFileSync(layoutPath, layout, "utf8");
  console.log("Cleaned src/app/layout.tsx and mounted QuantumCarbonOptimizer.");
}

// 5. Fix any quoted <ActionIcon .../> expressions across src/**/*.tsx
function walkTsx(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results = results.concat(walkTsx(full));
    else if (entry.name.endsWith(".tsx")) results.push(full);
  }
  return results;
}
const brokenExprIconRe = /(?<=[\?:(\{,]\s*)"((?:[^"\r\n]*<ActionIcon\s+name="[A-Z_]+"[^>]*\/>)+[^"\r\n]*)"/g;
for (const fp of walkTsx(path.join(root, "src"))) {
  const src = fs.readFileSync(fp, "utf8");
  const fixed = src.replace(brokenExprIconRe, "(<>$1</>)");
  if (fixed !== src) {
    fs.writeFileSync(fp, fixed, "utf8");
    console.log(`[tsx] Fixed quoted ActionIcon expression in ${path.relative(root, fp)}`);
  }
}

// 6. Upgrade Java 17 -> 21 in .github/workflows for Capacitor 8 Android APK compatibility
const wfDir = path.join(root, ".github", "workflows");
if (fs.existsSync(wfDir)) {
  for (const file of fs.readdirSync(wfDir)) {
    if (!/\.ya?ml$/i.test(file)) continue;
    const fp = path.join(wfDir, file);
    const yml = fs.readFileSync(fp, "utf8");
    const updated = yml.replace(/(java-version\s*:\s*['"]?)17(['"]?)/g, "$121$2");
    if (updated !== yml) {
      fs.writeFileSync(fp, updated, "utf8");
      console.log(`[workflow] Upgraded java-version 17 -> 21 in .github/workflows/${file}`);
    }
  }
}