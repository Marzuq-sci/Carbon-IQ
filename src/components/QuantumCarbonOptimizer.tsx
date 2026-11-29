"use client";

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
