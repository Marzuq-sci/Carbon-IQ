"use client";

import React, { useMemo, useState } from "react";
import {
  ACCRA_EDGES,
  autoTuneAccraQaoa,
  buildHardwareBqmExportJson,
  computeLambdaPhaseSweep,
  generateExactOpenQasm3,
  runAccraRoutingQaoa,
  runGamaMonteCarloStressTest,
  runVpp30QubitAnnealing,
} from "@/lib/quantumQubo";
import {
  VnaMode,
  generatePytorchVnaScript,
  runVariationalNeuralAnnealing,
} from "@/lib/variationalNeuralAnnealing";

type QuantumTab = "ROUTING_QAOA" | "VPP_30Q" | "CONVERGENCE_MC" | "VNA_RNN";

function QuantumOrbitalIcon() {
  return (
    <svg className="ciq-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(30 12 12)" />
      <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-30 12 12)" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function QuantumCarbonOptimizer() {
  const [activeTab, setActiveTab] = useState<QuantumTab>("ROUTING_QAOA");
  const [lambda1, setLambda1] = useState<number>(25);
  const [layers, setLayers] = useState<number>(3);
  const [gammas, setGammas] = useState<number[]>([0.75, 1.1, 1.45, 1.75, 2.0]);
  const [betas, setBetas] = useState<number[]>([0.72, 0.48, 0.25, 0.18, 0.12]);
  const [showQasm, setShowQasm] = useState<boolean>(false);
  const [mcSeed, setMcSeed] = useState<number>(42);
  const [annealSweeps, setAnnealSweeps] = useState<number>(120);

  // Variational Neural Annealing (VCA / VQA / RVQA) state
  const [vnaMode, setVnaMode] = useState<VnaMode>("RVQA");
  const [vnaT0, setVnaT0] = useState<number>(1.5);
  const [vnaGamma0, setVnaGamma0] = useState<number>(1.2);
  const [vnaHidden, setVnaHidden] = useState<number>(8);
  const [vnaSteps, setVnaSteps] = useState<number>(40);
  const [vnaSeed, setVnaSeed] = useState<number>(42);

  const routing = useMemo(
    () => runAccraRoutingQaoa(lambda1, layers, gammas, betas),
    [lambda1, layers, gammas, betas]
  );

  const lambdaSweep = useMemo(() => computeLambdaPhaseSweep(), []);
  const vpp = useMemo(() => runVpp30QubitAnnealing(30, annealSweeps, 42), [annealSweeps]);
  const monteCarlo = useMemo(() => runGamaMonteCarloStressTest(400, mcSeed), [mcSeed]);
  const qasmText = useMemo(() => generateExactOpenQasm3(routing), [routing]);

  const vnaConfig = useMemo(
    () => ({
      mode: vnaMode,
      lambda1,
      t0: vnaT0,
      gamma0: vnaGamma0,
      hiddenDim: vnaHidden,
      batchSize: 32,
      warmupSteps: 18,
      annealingSteps: vnaSteps,
      trainPerStep: 2,
      learningRate: 0.035,
      seed: vnaSeed,
    }),
    [vnaMode, lambda1, vnaT0, vnaGamma0, vnaHidden, vnaSteps, vnaSeed]
  );

  const vnaResult = useMemo(() => runVariationalNeuralAnnealing(vnaConfig), [vnaConfig]);

  const handleAutoTune = () => {
    const tuned = autoTuneAccraQaoa(lambda1, layers);
    const nextG = [...gammas];
    const nextB = [...betas];
    for (let i = 0; i < tuned.gammas.length; i++) {
      nextG[i] = tuned.gammas[i];
      nextB[i] = tuned.betas[i];
    }
    setGammas(nextG);
    setBetas(nextB);
  };

  const handleDownloadQasm = () => {
    downloadTextFile(
      "carboniq-accra-8qubit-qaoa-p" + layers + "-lam" + lambda1 + ".qasm",
      qasmText,
      "text/plain;charset=utf-8"
    );
  };

  const handleDownloadBqm = () => {
    downloadTextFile(
      "carboniq-qubo-ising-bqm-pack.json",
      buildHardwareBqmExportJson(routing, vpp),
      "application/json;charset=utf-8"
    );
  };

  const handleDownloadPytorchVna = () => {
    downloadTextFile(
      "carboniq-vna-" + vnaMode.toLowerCase() + "-pytorch.py",
      generatePytorchVnaScript(vnaConfig),
      "text/x-python;charset=utf-8"
    );
  };

  const maxVppKw = Math.max(...vpp.loadUncoordinated, ...vpp.loadQuboVpp, 150);

  // Build SVG polyline coordinates for VNA trajectory
  const vnaTrajectorySvg = useMemo(() => {
    const pts = vnaResult.trajectory;
    if (pts.length < 2) return { energyPath: "", freePath: "", entropyPath: "" };
    const maxE = Math.max(...pts.map((p) => Math.max(p.meanEnergy, p.freeEnergy)), vnaResult.groundEnergy + 10);
    const minE = Math.min(...pts.map((p) => Math.min(p.meanEnergy, p.freeEnergy)), vnaResult.groundEnergy);
    const spanE = Math.max(1e-6, maxE - minE);
    const maxS = Math.max(...pts.map((p) => p.entropy), 1);

    const toX = (idx: number) => 28 + (idx / (pts.length - 1)) * 364;
    const toYE = (val: number) => 145 - ((val - minE) / spanE) * 115;
    const toYS = (val: number) => 145 - (val / maxS) * 115;

    return {
      energyPath: pts.map((p, i) => toX(i).toFixed(1) + "," + toYE(p.meanEnergy).toFixed(1)).join(" "),
      freePath: pts.map((p, i) => toX(i).toFixed(1) + "," + toYE(p.freeEnergy).toFixed(1)).join(" "),
      entropyPath: pts.map((p, i) => toX(i).toFixed(1) + "," + toYS(p.entropy).toFixed(1)).join(" "),
    };
  }, [vnaResult]);

  return (
    <section className="ciq-card" aria-labelledby="ciq-quantum-heading">
      <div className="ciq-header">
        <div className="ciq-header-row" style={{ alignItems: "center" }}>
          <div>
            <div className="ciq-pills-row">
              <span className="ciq-pill-gold">★ Tier-3 Quantum &amp; Neural QUBO Engine</span>
              <span className="ciq-pill-glass">8-Qubit QAOA</span>
              <span className="ciq-pill-glass">30-Qubit VPP</span>
              <span className="ciq-pill-glass">Variational Neural Annealing</span>
            </div>
            <h2 id="ciq-quantum-heading" className="ciq-title">
              CarbonIQ Quantum &amp; Variational Neural Annealing Lab
            </h2>
            <p className="ciq-subtitle">
              Exact Ising-mapped 8-qubit QAOA simulator, 30-qubit VPP annealer, GAMA Monte Carlo verifier, and autoregressive RNN Variational Neural Annealing (VCA, VQA &amp; RVQA with Adam) with OpenQASM 3.0, D-Wave BQM, and PyTorch exports.
            </p>
          </div>
          <div className="ciq-stat-box">
            <div className="ciq-stat-label">Accra Route / VPP Peak</div>
            <div className="ciq-stat-value">
              -{routing.costReductionPct.toFixed(2)}% / -{vpp.peakShavingPct.toFixed(2)}%
            </div>
          </div>
        </div>
      </div>

      <div className="ciq-body">
        <div className="ciq-tabs" role="tablist" aria-label="Quantum Optimization Modules">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "ROUTING_QAOA"}
            className={activeTab === "ROUTING_QAOA" ? "ciq-tab ciq-tab-active" : "ciq-tab"}
            onClick={() => setActiveTab("ROUTING_QAOA")}
          >
            1. 8-Qubit Accra QAOA
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "VPP_30Q"}
            className={activeTab === "VPP_30Q" ? "ciq-tab ciq-tab-active" : "ciq-tab"}
            onClick={() => setActiveTab("VPP_30Q")}
          >
            2. 30-Qubit VPP Annealing
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "CONVERGENCE_MC"}
            className={activeTab === "CONVERGENCE_MC" ? "ciq-tab ciq-tab-active" : "ciq-tab"}
            onClick={() => setActiveTab("CONVERGENCE_MC")}
          >
            3. Phase &amp; GAMA Monte Carlo
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "VNA_RNN"}
            className={activeTab === "VNA_RNN" ? "ciq-tab ciq-tab-active" : "ciq-tab"}
            onClick={() => setActiveTab("VNA_RNN")}
          >
            4. Variational Neural Annealing
          </button>
        </div>

        <div className="ciq-dual-notice" style={{ marginBottom: 14 }}>
          <strong>Execution Honesty:</strong> Browser tabs run exact classical statevector evolution (256 amplitudes), Metropolis-Hastings annealing, and autoregressive RNN gradient training (BPTT + Adam) offline on your device. Export <strong>OpenQASM 3.0</strong>, <strong>Ising BQM JSON</strong>, or <strong>PyTorch VNA (.py)</strong> to run on physical QPU or GPU hardware.
        </div>

        {activeTab === "ROUTING_QAOA" && (
          <div>
            <div className="ciq-grid-3" style={{ marginBottom: 14 }}>
              <div className="ciq-tile">
                <div className="ciq-kicker">Shortest GPS (Okponglo–Shiashie)</div>
                <div className="ciq-value-lg">{routing.gpsCost.toFixed(3)} cost · {routing.gpsDistanceKm.toFixed(1)} km</div>
                <p className="ciq-note">Routes directly through peak stop-and-go PM2.5 / NOx idling corridors.</p>
              </div>
              <div className="ciq-tile ciq-tile-cbam">
                <div className="ciq-kicker" style={{ color: "#003399" }}>QUBO Ground State (lambda_1 = {lambda1})</div>
                <div className="ciq-value-lg">
                  {routing.quboOptimalCost.toFixed(3)} cost · {routing.quboOptimalDistanceKm.toFixed(1)} km
                </div>
                <p className="ciq-note">
                  {lambda1 >= routing.lambdaCrit
                    ? "Haatso–Achimota green bypass locked (-" + routing.costReductionPct.toFixed(2) + "% emission cost)."
                    : "Below critical threshold (8.793) — vacuum collapse! Raise lambda_1 above 8.793."}
                </p>
              </div>
              <div className="ciq-tile">
                <div className="ciq-kicker">Ising Hamiltonian Structure</div>
                <div className="ciq-value-lg">
                  8 Z-fields · {routing.ising.couplings.length} ZZ-couplings
                </div>
                <p className="ciq-note">
                  QAOA Feasible Mass: {(routing.qaoaFeasibleProb * 100).toFixed(1)}% · Exact Bypass Prob: {(routing.qaoaOptimalProb * 100).toFixed(1)}%
                </p>
              </div>
            </div>

            <div className="ciq-form-grid">
              <div className="ciq-field">
                <label htmlFor="ciq-q-lambda" className="ciq-label">
                  Flow Penalty lambda_1 = {lambda1} (Critical = {routing.lambdaCrit.toFixed(3)})
                </label>
                <input
                  id="ciq-q-lambda"
                  type="range"
                  min="2"
                  max="150"
                  step="1"
                  value={lambda1}
                  onChange={(e) => setLambda1(Number(e.target.value))}
                  style={{ width: "100%", minHeight: 44 }}
                />
              </div>

              <div className="ciq-field">
                <label htmlFor="ciq-q-depth" className="ciq-label">
                  QAOA Depth (p = {layers} layers · {layers * routing.ising.couplings.length * 2} CNOTs)
                </label>
                <select
                  id="ciq-q-depth"
                  className="ciq-select"
                  value={layers}
                  onChange={(e) => setLayers(Number(e.target.value))}
                >
                  <option value={1}>p = 1 Layer (NISQ Shallow)</option>
                  <option value={2}>p = 2 Layers</option>
                  <option value={3}>p = 3 Layers (Recommended)</option>
                  <option value={4}>p = 4 Layers</option>
                  <option value={5}>p = 5 Layers (Deep Adiabatic)</option>
                </select>
              </div>

              <div className="ciq-field">
                <label htmlFor="ciq-q-g0" className="ciq-label">
                  Layer-1 Phase gamma_1 ({gammas[0].toFixed(2)}) · Mixer beta_1 ({betas[0].toFixed(2)})
                </label>
                <input
                  id="ciq-q-g0"
                  type="range"
                  min="0.1"
                  max="3.1"
                  step="0.05"
                  value={gammas[0]}
                  onChange={(e) => {
                    const next = [...gammas];
                    next[0] = Number(e.target.value);
                    setGammas(next);
                  }}
                  style={{ width: "100%", minHeight: 44 }}
                />
              </div>
            </div>

            <div className="ciq-action-row" style={{ marginBottom: 14 }}>
              <button type="button" className="ciq-btn-primary" onClick={handleAutoTune}>
                <QuantumOrbitalIcon />
                <span>Auto-Tune Multi-Layer QAOA</span>
              </button>
              <button type="button" className="ciq-btn-outline" onClick={handleDownloadQasm}>
                <span>Export Exact OpenQASM 3.0 (.qasm)</span>
              </button>
              <button type="button" className="ciq-btn-outline" onClick={handleDownloadBqm}>
                <span>Export QUBO / Ising BQM (.json)</span>
              </button>
              <button
                type="button"
                className="ciq-btn-outline"
                aria-pressed={showQasm}
                onClick={() => setShowQasm(!showQasm)}
              >
                <span>{showQasm ? "Hide OpenQASM 3.0" : "Inspect Circuit Code"}</span>
              </button>
            </div>

            <div className="ciq-grid-2">
              <div className="ciq-tile ciq-tile-cbam">
                <div className="ciq-kicker" style={{ color: "#003399" }}>
                  Top 5 Measured 8-Qubit Basis States (|e7...e0&gt;)
                </div>
                <div className="ciq-sos-log-list">
                  {routing.topStates.map((st) => (
                    <div key={st.bitstring} className="ciq-sos-log-item">
                      <div className="ciq-batch-top">
                        <span className="ciq-mono-id">|{st.bitstring}&gt;</span>
                        <span className={st.feasible ? "ciq-badge-locked" : "ciq-badge-alert"}>
                          {(st.probability * 100).toFixed(2)}% prob · {st.feasible ? "Flow Valid" : "Residual " + st.flowResidual.toFixed(2)}
                        </span>
                      </div>
                      <p className="ciq-note" style={{ marginTop: 4 }}>
                        Cost: {st.emissionCost.toFixed(3)} ({st.distanceKm.toFixed(1)} km) ·{" "}
                        {st.edgeLabels.length > 0 ? st.edgeLabels.join(" -> ") : "Zero-flow vacuum state"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="ciq-tile">
                <div className="ciq-kicker" style={{ color: "#003399" }}>
                  Accra Directed Edge Tensor (ST-GNN Idling &amp; Weight W_ij)
                </div>
                <ul className="ciq-list">
                  {ACCRA_EDGES.map((e, idx) => (
                    <li key={e.id}>
                      <span className="ciq-mono-id">q[{e.id}]</span>
                      <span>
                        <strong>{e.label}</strong> — idling {routing.idlingIndex[idx].toFixed(2)}x, PM2.5 {e.pm25UgM3} ug/m3,{" "}
                        <strong>W = {routing.edgeWeights[idx].toFixed(2)}</strong>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {showQasm && (
              <pre className="ciq-hash-box" style={{ margin: "14px 0 0", whiteSpace: "pre-wrap", maxHeight: 320, overflowY: "auto" }}>
                {qasmText}
              </pre>
            )}
          </div>
        )}

        {activeTab === "VPP_30Q" && (
          <div>
            <div className="ciq-grid-3" style={{ marginBottom: 14 }}>
              <div className="ciq-tile ciq-tile-cbam">
                <div className="ciq-kicker" style={{ color: "#003399" }}>20:00 GMT Evening Peak Shaved</div>
                <div className="ciq-value-lg">
                  {vpp.peakUncoordKw.toFixed(0)} kW &rarr; {vpp.peakVppKw.toFixed(0)} kW (-{vpp.peakShavingPct.toFixed(2)}%)
                </div>
                <p className="ciq-note">Flexible EV &amp; thermal clusters shifted into the 11:00–14:00 solar trough and 23:00 off-peak.</p>
              </div>
              <div className="ciq-tile">
                <div className="ciq-kicker">30-Qubit Annealing Convergence</div>
                <div className="ciq-value-lg">
                  {vpp.groundFidelityPct.toFixed(0)}% Ground Fidelity ({vpp.sweeps} sweeps)
                </div>
                <p className="ciq-note">
                  Final Energy Residual: {vpp.finalResidual.toFixed(4)} · Matrix Non-Zeros: {vpp.nonZeroQEntries}
                </p>
              </div>
              <div className="ciq-tile">
                <div className="ciq-kicker">Grid Carbon Emissions</div>
                <div className="ciq-value-lg">
                  {vpp.emissionsBase.toFixed(1)} &rarr; {vpp.emissionsOpt.toFixed(1)} kg CO2
                </div>
                <p className="ciq-note">-{vpp.emissionsReductionPct.toFixed(2)}% daily feeder emissions across 30 ensembles.</p>
              </div>
            </div>

            <div className="ciq-field" style={{ maxWidth: 360, marginBottom: 14 }}>
              <label htmlFor="ciq-vpp-sweeps" className="ciq-label">
                Simulated Annealing Sweeps (Geometric Cooling: {annealSweeps} sweeps)
              </label>
              <input
                id="ciq-vpp-sweeps"
                type="range"
                min="20"
                max="150"
                step="10"
                value={annealSweeps}
                onChange={(e) => setAnnealSweeps(Number(e.target.value))}
                style={{ width: "100%", minHeight: 44 }}
              />
            </div>

            <div className="ciq-grid-2">
              <div className="ciq-tile">
                <div className="ciq-kicker" style={{ color: "#003399" }}>
                  Uncoordinated vs. QUBO VPP Load Profile (kW by Time Slot)
                </div>
                <svg viewBox="0 0 420 190" width="100%" role="img" aria-label="Bar chart comparing uncoordinated grid load against QUBO VPP load across six time slots">
                  {vpp.hours.map((hr, idx) => {
                    const xBase = 24 + idx * 64;
                    const hUnc = (vpp.loadUncoordinated[idx] / maxVppKw) * 130;
                    const hOpt = (vpp.loadQuboVpp[idx] / maxVppKw) * 130;
                    return (
                      <g key={hr}>
                        <rect x={xBase} y={150 - hUnc} width="20" height={hUnc} fill="#94A3B8" rx="2" />
                        <rect x={xBase + 23} y={150 - hOpt} width="20" height={hOpt} fill="#003399" rx="2" />
                        <text x={xBase + 21} y="168" fontSize="10" textAnchor="middle" fill="#0B1324" fontWeight="700">
                          {hr}
                        </text>
                        <text x={xBase + 10} y={145 - hUnc} fontSize="9" textAnchor="middle" fill="#2B3B55">
                          {vpp.loadUncoordinated[idx]}
                        </text>
                        <text x={xBase + 33} y={145 - hOpt} fontSize="9" textAnchor="middle" fill="#003399" fontWeight="700">
                          {vpp.loadQuboVpp[idx]}
                        </text>
                      </g>
                    );
                  })}
                  <rect x="24" y="176" width="10" height="8" fill="#94A3B8" />
                  <text x="38" y="184" fontSize="10" fill="#0B1324">Uncoordinated (kW)</text>
                  <rect x="165" y="176" width="10" height="8" fill="#003399" />
                  <text x="179" y="184" fontSize="10" fill="#003399" fontWeight="700">30-Qubit QUBO VPP (kW)</text>
                </svg>
              </div>

              <div className="ciq-tile">
                <div className="ciq-kicker" style={{ color: "#003399" }}>
                  Optimal 30-Qubit Appliance Dispatch Matrix
                </div>
                <ul className="ciq-list">
                  {vpp.applianceNames.map((name, idx) => (
                    <li key={name}>
                      <span className="ciq-badge-locked">{vpp.hours[vpp.optimalSlots[idx]]}</span>
                      <span>
                        <strong>{name}</strong> (grid intensity {vpp.kappaGrid[vpp.optimalSlots[idx]]} kg/kWh)
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === "CONVERGENCE_MC" && (
          <div className="ciq-grid-2">
            <div className="ciq-tile ciq-tile-cbam">
              <div className="ciq-kicker" style={{ color: "#003399" }}>
                Eq. (8) — First-Order Lagrange Phase Transition (lambda_1,crit = 8.793)
              </div>
              <p className="ciq-note">
                Below 8.793, the unconstrained QUBO collapses to the zero-flow vacuum state (residual = 1.4142). Above 8.793, flow conservation locks exactly at 0.0000 and selects the 17.586 green bypass.
              </p>
              <div className="ciq-sos-log-list">
                {lambdaSweep.filter((pt) => [3, 8.5, 8.75, 8.85, 15, 150].includes(pt.lambda1)).map((pt) => (
                  <div key={pt.lambda1} className="ciq-sos-log-item">
                    <span className="ciq-mono-id">lambda_1 = {pt.lambda1.toFixed(2)}</span>
                    <span className={pt.flowResidual < 0.01 ? "ciq-badge-locked" : "ciq-badge-alert"}>
                      Cost: {pt.routeCost.toFixed(3)} · Residual: {pt.flowResidual.toFixed(4)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="ciq-tile">
              <div className="ciq-batch-top">
                <span className="ciq-kicker" style={{ color: "#003399" }}>
                  Eq. (10) — 400-Frame GAMA Telemetry Monte Carlo (Seed #{mcSeed})
                </span>
                <button
                  type="button"
                  className="ciq-mini-btn-primary"
                  onClick={() => setMcSeed((s) => s + 17)}
                >
                  Resample 400 Frames
                </button>
              </div>
              <div className="ciq-value-lg" style={{ marginTop: 6 }}>
                {monteCarlo.meanReductionPct.toFixed(2)}% &plusmn; {monteCarlo.ci95Pct.toFixed(2)}% (95% CI)
              </div>
              <p className="ciq-note">
                Log-normal PM2.5 noise (sigma = 0.18) seeded on empirical GAMA medians (54.90 / 34.26 / 16.75 ug/m3) proving O(N^-1/2) convergence.
              </p>
              <div className="ciq-sos-log-list">
                {monteCarlo.checkpoints.slice(-5).map((cp) => (
                  <div key={cp.n} className="ciq-sos-log-item">
                    <span className="ciq-mono-id">N = {cp.n} frames</span>
                    <span className="ciq-badge-locked">
                      {cp.mean.toFixed(2)}% &plusmn; {cp.ci95.toFixed(2)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "VNA_RNN" && (
          <div>
            <div className="ciq-grid-3" style={{ marginBottom: 14 }}>
              <div className="ciq-tile ciq-tile-cbam">
                <div className="ciq-kicker" style={{ color: "#003399" }}>
                  Best Autoregressive RNN Solution ({vnaMode})
                </div>
                <div className="ciq-value-lg">
                  {vnaResult.bestSampleCost.toFixed(3)} cost ({vnaResult.bestSampleDistanceKm.toFixed(1)} km)
                </div>
                <p className="ciq-note">
                  Bitstring |{vnaResult.bestSampleBitstring}&gt; ·{" "}
                  {vnaResult.bestSampleFeasible
                    ? "Flow Valid (-" + vnaResult.costReductionPct.toFixed(2) + "% vs GPS)"
                    : "Raise annealing steps or lambda_1"}
                </p>
              </div>
              <div className="ciq-tile">
                <div className="ciq-kicker">Zero-Variance &amp; Residual Entropy</div>
                <div className="ciq-value-lg">
                  S = {vnaResult.finalEntropy.toFixed(3)} · Var/N = {vnaResult.finalVariancePerSpin.toFixed(4)}
                </div>
                <p className="ciq-note">
                  Exact Model Prob on Green Bypass: {(vnaResult.optimalModelProb * 100).toFixed(1)}% (zero MCMC autocorrelation).
                </p>
              </div>
              <div className="ciq-tile">
                <div className="ciq-kicker">Autoregressive RNN + Adam Engine</div>
                <div className="ciq-value-lg">
                  d_h = {vnaHidden} · {vnaResult.totalAdamSteps} Adam steps
                </div>
                <p className="ciq-note">
                  Trained in {vnaResult.elapsedMs} ms offline in browser via BPTT (beta_1=0.9, beta_2=0.999).
                </p>
              </div>
            </div>

            <div className="ciq-form-grid">
              <div className="ciq-field">
                <label htmlFor="ciq-vna-mode" className="ciq-label">
                  Annealing Protocol (Hibat-Allah et al., 2021)
                </label>
                <select
                  id="ciq-vna-mode"
                  className="ciq-select"
                  value={vnaMode}
                  onChange={(e) => setVnaMode(e.target.value as VnaMode)}
                >
                  <option value="VCA">VCA — Variational Classical Annealing (Thermal T(t))</option>
                  <option value="VQA">VQA — Variational Quantum Annealing (Transverse Field Gamma(t))</option>
                  <option value="RVQA">RVQA — Regularized VQA (Hybrid Thermal + Quantum Tunneling)</option>
                </select>
              </div>

              <div className="ciq-field">
                <label htmlFor="ciq-vna-t0" className="ciq-label">
                  Initial T_0 = {vnaT0.toFixed(1)} · Field Gamma_0 = {vnaGamma0.toFixed(1)}
                </label>
                <input
                  id="ciq-vna-t0"
                  type="range"
                  min="0.4"
                  max="3.0"
                  step="0.2"
                  value={vnaT0}
                  onChange={(e) => setVnaT0(Number(e.target.value))}
                  style={{ width: "100%", minHeight: 44 }}
                />
              </div>

              <div className="ciq-field">
                <label htmlFor="ciq-vna-steps" className="ciq-label">
                  Annealing Schedule ({vnaSteps} steps) · RNN Hidden d_h = {vnaHidden}
                </label>
                <div style={{ display: "flex", gap: 8 }}>
                  <select
                    id="ciq-vna-steps"
                    className="ciq-select"
                    value={vnaSteps}
                    onChange={(e) => setVnaSteps(Number(e.target.value))}
                  >
                    <option value={20}>20 Annealing Steps (Fast)</option>
                    <option value={40}>40 Annealing Steps (Balanced)</option>
                    <option value={65}>65 Annealing Steps (Deep Adiabatic)</option>
                  </select>
                  <select
                    aria-label="RNN Hidden Units"
                    className="ciq-select"
                    value={vnaHidden}
                    onChange={(e) => setVnaHidden(Number(e.target.value))}
                  >
                    <option value={6}>d_h = 6</option>
                    <option value={8}>d_h = 8</option>
                    <option value={12}>d_h = 12</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="ciq-action-row" style={{ marginBottom: 14 }}>
              <button
                type="button"
                className="ciq-btn-primary"
                onClick={() => setVnaSeed((s) => s + 13)}
              >
                <QuantumOrbitalIcon />
                <span>Re-Run Neural Annealing (Seed #{vnaSeed})</span>
              </button>
              <button
                type="button"
                className="ciq-btn-outline"
                onClick={() => setVnaGamma0((g) => (g >= 2.2 ? 0.6 : +(g + 0.4).toFixed(1)))}
              >
                <span>Cycle Quantum Field Gamma_0 ({vnaGamma0.toFixed(1)})</span>
              </button>
              <button
                type="button"
                className="ciq-btn-outline"
                onClick={handleDownloadPytorchVna}
              >
                <span>Export PyTorch VNA Script (.py)</span>
              </button>
            </div>

            <div className="ciq-grid-2">
              <div className="ciq-tile">
                <div className="ciq-kicker" style={{ color: "#003399" }}>
                  Variational Annealing Trajectory (t = 0 &rarr; 1)
                </div>
                <svg viewBox="0 0 420 185" width="100%" role="img" aria-label="Line chart of Variational Neural Annealing mean energy, free energy, and entropy over annealing progress">
                  <line x1="28" y1="145" x2="392" y2="145" stroke="#94A3B8" strokeWidth="1" />
                  <line x1="28" y1="30" x2="28" y2="145" stroke="#94A3B8" strokeWidth="1" />
                  {vnaTrajectorySvg.energyPath && (
                    <polyline
                      fill="none"
                      stroke="#003399"
                      strokeWidth="2.4"
                      points={vnaTrajectorySvg.energyPath}
                    />
                  )}
                  {vnaTrajectorySvg.freePath && (
                    <polyline
                      fill="none"
                      stroke="#0F766E"
                      strokeWidth="2"
                      strokeDasharray="5 3"
                      points={vnaTrajectorySvg.freePath}
                    />
                  )}
                  {vnaTrajectorySvg.entropyPath && (
                    <polyline
                      fill="none"
                      stroke="#B45309"
                      strokeWidth="1.8"
                      points={vnaTrajectorySvg.entropyPath}
                    />
                  )}
                  <text x="28" y="160" fontSize="10" fill="#2B3B55">t = 0 (Hot / High Gamma)</text>
                  <text x="392" y="160" fontSize="10" textAnchor="end" fill="#2B3B55">t = 1 (Ground State)</text>
                  <rect x="28" y="170" width="10" height="6" fill="#003399" />
                  <text x="42" y="176" fontSize="9.5" fill="#0B1324">&lt;H_target&gt;</text>
                  <rect x="122" y="170" width="10" height="6" fill="#0F766E" />
                  <text x="136" y="176" fontSize="9.5" fill="#0B1324">Free Energy F(t)</text>
                  <rect x="236" y="170" width="10" height="6" fill="#B45309" />
                  <text x="250" y="176" fontSize="9.5" fill="#0B1324">Entropy S(p_lambda)</text>
                </svg>
              </div>

              <div className="ciq-tile ciq-tile-cbam">
                <div className="ciq-kicker" style={{ color: "#003399" }}>
                  Top Exact Autoregressive Samples at T(1) = 0 (256 Draws)
                </div>
                <div className="ciq-sos-log-list">
                  {vnaResult.topSamples.map((st) => (
                    <div key={st.bitstring} className="ciq-sos-log-item">
                      <div className="ciq-batch-top">
                        <span className="ciq-mono-id">|{st.bitstring}&gt;</span>
                        <span className={st.feasible ? "ciq-badge-locked" : "ciq-badge-alert"}>
                          {(st.probEmpirical * 100).toFixed(1)}% draw · {(st.probModel * 100).toFixed(1)}% exact p
                        </span>
                      </div>
                      <p className="ciq-note" style={{ marginTop: 4 }}>
                        Cost: {st.emissionCost.toFixed(3)} ({st.distanceKm.toFixed(1)} km) ·{" "}
                        {st.edges.length > 0 ? st.edges.join(" -> ") : "Zero-flow vacuum state"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}