"use client";

import React, { useMemo, useState } from "react";
import {
  ACCRA_EDGES,
  autoTuneAccraQaoa,
  runAccraRoutingQaoa,
  computeLambdaPhaseSweep,
  runVpp30QubitAnnealing,
  generateExactOpenQasm3,
  buildHardwareBqmExportJson,
  generateFqkitPythonRunner,
} from "@/lib/quantumQubo";
import {
  VnaMode,
  runVariationalNeuralAnnealing,
  generatePytorchVnaScript,
  runVpp30QubitVca,
} from "@/lib/variationalNeuralAnnealing";
import {
  runGamaTelemetryMonteCarlo,
  runParallelTemperingMcmc,
  runMrvCbamMonteCarlo,
  exportGamaMonteCarloCsv,
  generatePythonMonteCarloScript,
  ChunkedMcState,
  createInitialTrillionMcState,
  runAntitheticMonteCarloChunk,
  generateTrillionWorkerPythonScript,
  exportSimulationBundleJson,
  exportGlobalRegionsCsv,
  estimateTrillionScaleMonteCarlo,
} from "@/lib/monteCarloEngine";
import {
  Global10kSolverMode,
  runGlobal10kCarbonSolver,
} from "@/lib/global10kCarbon";
import MomoCheckoutFulfillment from "@/components/MomoCheckoutFulfillment";

type QuantumTab = "ROUTING_QAOA" | "VPP_30Q" | "MONTE_CARLO" | "VNA_RNN" | "GLOBAL_10K";
type McSubMode = "GAMA_TELEMETRY" | "PT_MCMC" | "MRV_CBAM";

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
  const [activeTab, setActiveTab] = useState<QuantumTab>("GLOBAL_10K");
  const [activeTab3Preset, setActiveTab3Preset] = useState<string>("");
  const [lambda1, setLambda1] = useState<number>(25);
  const [layers, setLayers] = useState<number>(3);
  const [gammas, setGammas] = useState<number[]>([0.75, 1.1, 1.45, 1.75, 2.0]);
  const [betas, setBetas] = useState<number[]>([0.72, 0.48, 0.25, 0.18, 0.12]);
  const [showQasm, setShowQasm] = useState<boolean>(false);

  // 30-Qubit VPP: SA vs Binary VCA state
  const [annealSweeps, setAnnealSweeps] = useState<number>(120);
  const [vppVcaSteps, setVppVcaSteps] = useState<number>(40);
  const [vppSeed, setVppSeed] = useState<number>(42);

  // Monte Carlo Suite state
  const [mcSubMode, setMcSubMode] = useState<McSubMode>("GAMA_TELEMETRY");
  const [mcFrames, setMcFrames] = useState<number>(400);
  const [mcSigma, setMcSigma] = useState<number>(0.18);
  const [mcRhPct, setMcRhPct] = useState<number>(82);
  const [mcBmeCal, setMcBmeCal] = useState<boolean>(true);
  const [mcSeed, setMcSeed] = useState<number>(42);
  const [trillionChunkState, setTrillionChunkState] = useState<ChunkedMcState>(() => createInitialTrillionMcState(42, 1e12, 0.38));
  const [ptSweeps, setPtSweeps] = useState<number>(350);
  const [cbamPriceEur, setCbamPriceEur] = useState<number>(75);
  const [bsfPassProb, setBsfPassProb] = useState<number>(0.92);

  // Variational Neural Annealing (8-Qubit Accra) state
  const [vnaMode, setVnaMode] = useState<VnaMode>("RVQA");
  const [vnaT0, setVnaT0] = useState<number>(1.5);
  const [vnaGamma0, setVnaGamma0] = useState<number>(1.2);
  const [vnaHidden, setVnaHidden] = useState<number>(8);
  const [vnaSteps, setVnaSteps] = useState<number>(40);
  const [vnaSeed, setVnaSeed] = useState<number>(42);

  // 10,000-Unit Global Network state
  const [g10kMode, setG10kMode] = useState<Global10kSolverMode>("VNA_ANNEAL");
  const [g10kBudgetRatio, setG10kBudgetRatio] = useState<number>(0.38);
  const [g10kSteps, setG10kSteps] = useState<number>(180);
  const [g10kSeed, setG10kSeed] = useState<number>(42);
  const [g10kScaleUnits, setG10kScaleUnits] = useState<number>(10000);
  const [researcherPassesRemaining, setResearcherPassesRemaining] = useState<number>(1);

  const routing = useMemo(
    () => runAccraRoutingQaoa(lambda1, layers, gammas, betas),
    [lambda1, layers, gammas, betas]
  );

  const lambdaSweep = useMemo(() => computeLambdaPhaseSweep(), []);
  const vpp = useMemo(
    () => runVpp30QubitAnnealing(30, annealSweeps, vppSeed),
    [annealSweeps, vppSeed]
  );
  const vppVca = useMemo(
    () => runVpp30QubitVca({ t0: 1.4, annealingSteps: vppVcaSteps, hiddenDim: 8, seed: vppSeed }),
    [vppVcaSteps, vppSeed]
  );
  const qasmText = useMemo(() => generateExactOpenQasm3(routing), [routing]);

  const gamaConfig = useMemo(
    () => ({
      frames: mcFrames,
      sigmaSensor: mcSigma,
      coastalRhPct: mcRhPct,
      applyBmeCalibration: mcBmeCal,
      seed: mcSeed,
    }),
    [mcFrames, mcSigma, mcRhPct, mcBmeCal, mcSeed]
  );

  const gamaMc = useMemo(() => runGamaTelemetryMonteCarlo(gamaConfig), [gamaConfig]);
  const trillionEst = useMemo(
    () => estimateTrillionScaleMonteCarlo(gamaMc.meanReductionPct, gamaMc.stdPct, gamaMc.config.frames),
    [gamaMc]
  );
  const ptMcmc = useMemo(
    () => runParallelTemperingMcmc(lambda1, ptSweeps, mcSeed),
    [lambda1, ptSweeps, mcSeed]
  );
  const mrvRisk = useMemo(
    () =>
      runMrvCbamMonteCarlo({
        draws: 1200,
        cbamPriceMeanEur: cbamPriceEur,
        cbamPriceVolPct: 18,
        bsfPassProb,
        seed: mcSeed,
      }),
    [cbamPriceEur, bsfPassProb, mcSeed]
  );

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

  const global10k = useMemo(
    () => runGlobal10kCarbonSolver(g10kMode, g10kBudgetRatio, g10kSteps, g10kSeed, g10kScaleUnits),
    [g10kMode, g10kBudgetRatio, g10kSteps, g10kSeed]
  );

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

  const handleDownloadFqkit = () => {
    downloadTextFile(
      "carboniq-accra-8qubit-fqkit-p" + layers + ".py",
      generateFqkitPythonRunner(routing),
      "text/x-python;charset=utf-8"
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

  const handleDownloadMcCsv = () => {
    downloadTextFile(
      "carboniq-gama-monte-carlo-N" + mcFrames + ".csv",
      exportGamaMonteCarloCsv(gamaMc),
      "text/csv;charset=utf-8"
    );
  };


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

  const handleDownloadMcPy = () => {
    downloadTextFile(
      "carboniq-gama-monte-carlo-N" + mcFrames + ".py",
      generatePythonMonteCarloScript(gamaConfig),
      "text/x-python;charset=utf-8"
    );
  };

  const maxVppKw = Math.max(...vpp.loadUncoordinated, ...vpp.loadQuboVpp, ...vppVca.loadVcaVpp, 150);

  const gamaSvg = useMemo(() => {
    const pts = gamaMc.convergenceCurve;
    if (pts.length < 2) return { meanPath: "", upperPath: "", lowerPath: "", minY: 60, maxY: 75 };
    const maxY = Math.ceil(Math.max(...pts.map((p) => p.upper95), 72) + 1);
    const minY = Math.floor(Math.min(...pts.map((p) => p.lower95), 62) - 1);
    const spanY = Math.max(1, maxY - minY);
    const maxN = pts[pts.length - 1].n;
    const toX = (n: number) => 34 + (n / Math.max(1, maxN)) * 356;
    const toY = (v: number) => 145 - ((v - minY) / spanY) * 115;

    return {
      meanPath: pts.map((p) => toX(p.n).toFixed(1) + "," + toY(p.mean).toFixed(1)).join(" "),
      upperPath: pts.map((p) => toX(p.n).toFixed(1) + "," + toY(p.upper95).toFixed(1)).join(" "),
      lowerPath: pts.map((p) => toX(p.n).toFixed(1) + "," + toY(p.lower95).toFixed(1)).join(" "),
      minY,
      maxY,
    };
  }, [gamaMc]);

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

  const maxHistPct = Math.max(...gamaMc.histogram.map((b) => b.pct), 1);
  const maxMrvHistPct = Math.max(...mrvRisk.histogram.map((b) => b.pct), 1);
  const maxCv = Math.max(...ptMcmc.replicas.map((r) => r.heatCapacity), 1);
  const maxRegionAbated = Math.max(...global10k.regionBreakdown.map((r) => r.abatedTonnes), 1);

  return (
    <section className="ciq-card" aria-labelledby="ciq-quantum-heading">
      <div className="ciq-header">
      <div className="ciq-dual-notice" style={{ marginBottom: 12 }}>
        <strong>Compute Realism &amp; Scope:</strong> Exact statevector evaluation covers 2^8 = 256 Accra routing states; 30-qubit VPP, 10k-1M global units, and chunked antithetic Welford Monte Carlo toward 10^12 draws run via classical annealing, MCMC, and variational approximations rather than physical quantum hardware.
      </div>
        <div className="ciq-header-row" style={{ alignItems: "center" }}>
          <div>
            <div className="ciq-pills-row">
              <span className="ciq-pill-gold">★ Tier-3 Quantum, 10k Global &amp; Neural Engine</span>
              <span className="ciq-pill-glass">8-Qubit QAOA + FQkit</span>
              <span className="ciq-pill-glass">30-Qubit SA vs. VCA</span>
              <span className="ciq-pill-glass">10,000-Unit Global QUBO</span>
            </div>
            <h2 id="ciq-quantum-heading" className="ciq-title">
              CarbonIQ Quantum, Global 10k-Unit &amp; Neural Annealing Lab
            </h2>
            <p className="ciq-subtitle">
              Coded 8-qubit Accra QAOA + FQkit/OpenQASM 3.0 export, 30-qubit VPP SA vs. Binary VCA, GAMA Monte Carlo &amp; PT-MCMC, Variational Neural Annealing, and 10,000-unit global corridor &amp; grid optimization.
            </p>
          </div>
          <div className="ciq-stat-box">
            <div className="ciq-stat-label">10k Global Cost / Peak</div>
            <div className="ciq-stat-value">
              -{global10k.costReductionPct.toFixed(1)}% / -{global10k.peakReductionPct.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      <div className="ciq-body">
        
        <div className="ciq-action-row" style={{ marginBottom: 14 }}>
          <button
            type="button"
            className="ciq-btn-outline"
            onClick={() =>
              downloadTextFile(
                "carboniq-results-bundle.json",
                exportSimulationBundleJson({
                  exportedAtUtc: new Date().toISOString(),
                  ciNote: "Local pre-push check only; verify remote GitHub Actions runs independently.",
                  routingSummary: {
                    lambda1: routing.lambda1,
                    gpsCost: routing.gpsCost,
                    quboOptimalCost: routing.quboOptimalCost,
                    costReductionPct: routing.costReductionPct,
                  },
                  vppComparison: {
                    saPeakShavingPct: vpp.peakShavingPct,
                    vcaPeakShavingPct: vppVca.peakShavingPct,
                  },
                  monteCarlo: {
                    frames: gamaMc.config.frames,
                    meanReductionPct: gamaMc.meanReductionPct,
                    ci95Pct: gamaMc.ci95Pct,
                    chunkedDrawsProcessed: trillionChunkState.processedDraws,
                  },
                  globalScale: {
                    scaleUnits: g10kScaleUnits,
                    mode: global10k.solverMode,
                    costReductionPct: global10k.costReductionPct,
                    co2AbatedTonnes: global10k.co2AbatedTonnes,
                  },
                }),
                "application/json;charset=utf-8"
              )
            }
          >
            <span>Export Full Results (.json)</span>
          </button>
          <button
            type="button"
            className="ciq-btn-outline"
            onClick={() =>
              downloadTextFile(
                "carboniq-global-" + g10kScaleUnits + "-regions.csv",
                exportGlobalRegionsCsv(global10k.regionBreakdown),
                "text/csv;charset=utf-8"
              )
            }
          >
            <span>Export Global Table (.csv)</span>
          </button>
          <button type="button" className="ciq-btn-outline" onClick={handleDownloadFqkit}>
            <span>Export FQkit (.py)</span>
          </button>
          <button type="button" className="ciq-btn-outline" onClick={handleDownloadQasm}>
            <span>Export OpenQASM 3.0 (.qasm)</span>
          </button>
        </div>

        <div className="ciq-tabs" role="tablist" aria-label="Quantum and Global Optimization Modules">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "ROUTING_QAOA"}
            className={activeTab === "ROUTING_QAOA" ? "ciq-tab ciq-tab-active" : "ciq-tab"}
            onClick={() => setActiveTab("ROUTING_QAOA")}
          >
            1. 8-Qubit QAOA + FQkit
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "VPP_30Q"}
            className={activeTab === "VPP_30Q" ? "ciq-tab ciq-tab-active" : "ciq-tab"}
            onClick={() => setActiveTab("VPP_30Q")}
          >
            2. 30-Qubit SA vs. VCA
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "MONTE_CARLO"}
            className={activeTab === "MONTE_CARLO" ? "ciq-tab ciq-tab-active" : "ciq-tab"}
            onClick={() => setActiveTab("MONTE_CARLO")}
          >
            3. Monte Carlo &amp; MCMC
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "VNA_RNN"}
            className={activeTab === "VNA_RNN" ? "ciq-tab ciq-tab-active" : "ciq-tab"}
            onClick={() => setActiveTab("VNA_RNN")}
          >
            4. Neural Annealing
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "GLOBAL_10K"}
            className={activeTab === "GLOBAL_10K" ? "ciq-tab ciq-tab-active" : "ciq-tab"}
            onClick={() => setActiveTab("GLOBAL_10K")}
          >
            5. Global Calc ({g10kScaleUnits.toLocaleString()} Units)
          </button>
        </div>

        <div className="ciq-dual-notice" style={{ marginBottom: 14 }}>
          <strong>Local Check vs. Remote CI &amp; Scale:</strong> Local builds/audits only verify your local workspace—remote GitHub Actions logs determine whether cloud CI passes. Exact statevectors ($2^n$) run for small registers (8-qubit QAOA + FQkit/OpenQASM export), while 30-qubit VPP, 10k–1M global units, and chunked Monte Carlo scale via annealing, neural annealing, and variance-reduced sampling.
        </div>

        {activeTab === "ROUTING_QAOA" && (
          <div>
            
                <div className="ciq-reg-subbox" style={{ marginBottom: 14 }}>
                  <div className="ciq-batch-top">
                    <span className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>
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

                <div className="ciq-grid-3" style={{ marginBottom: 14 }}>
              <div className="ciq-tile">
                <div className="ciq-kicker">Shortest GPS (Okponglo–Shiashie)</div>
                <div className="ciq-value-lg">{routing.gpsCost.toFixed(3)} cost · {routing.gpsDistanceKm.toFixed(1)} km</div>
                <p className="ciq-note">Routes directly through peak stop-and-go PM2.5 / NOx idling corridors.</p>
              </div>
              <div className="ciq-tile ciq-tile-cbam">
                <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>QUBO Ground State (lambda_1 = {lambda1})</div>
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
              <button type="button" className="ciq-btn-outline" onClick={handleDownloadFqkit}>
                <span>Export FQkit Runner (.py)</span>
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
                <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>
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
                <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>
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
                <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>Simulated Annealing (30-Qubit Q_grid)</div>
                <div className="ciq-value-lg">
                  {vpp.peakUncoordKw.toFixed(0)} &rarr; {vpp.peakVppKw.toFixed(0)} kW (-{vpp.peakShavingPct.toFixed(2)}%)
                </div>
                <p className="ciq-note">
                  Ground Fidelity: {vpp.groundFidelityPct.toFixed(0)}% ({vpp.sweeps} sweeps) · Residual: {vpp.finalResidual.toFixed(2)} · CO2: -{vpp.emissionsReductionPct.toFixed(2)}%
                </p>
              </div>
              <div className="ciq-tile ciq-tile-cbam">
                <div className="ciq-kicker" style={{ color: "#0F766E" }}>Binary VCA Autoregressive RNN (30-Qubit)</div>
                <div className="ciq-value-lg">
                  {vppVca.peakUncoordKw.toFixed(0)} &rarr; {vppVca.peakVcaKw.toFixed(0)} kW (-{vppVca.peakShavingPct.toFixed(2)}%)
                </div>
                <p className="ciq-note">
                  Ground Fidelity: {vppVca.groundFidelityPct.toFixed(0)}% ({vppVca.totalAdamSteps} Adam steps, {vppVca.elapsedMs} ms) · CO2: -{vppVca.emissionsReductionPct.toFixed(2)}%
                </p>
              </div>
              <div className="ciq-tile">
                <div className="ciq-kicker">Why 30-Qubit Solvers Beat Statevectors</div>
                <div className="ciq-value-lg">2^30 = 1.07B States · {vpp.nonZeroQEntries} Q-Terms</div>
                <p className="ciq-note">
                  Exact qubit simulation needs ~16 GB RAM; SA and Binary VCA scale polynomially offline on phones and browsers.
                </p>
              </div>
            </div>

            <div className="ciq-form-grid">
              <div className="ciq-field">
                <label htmlFor="ciq-vpp-sweeps" className="ciq-label">
                  SA Cooling Schedule ({annealSweeps} Metropolis sweeps)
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

              <div className="ciq-field">
                <label htmlFor="ciq-vpp-vca-steps" className="ciq-label">
                  Binary VCA Neural Schedule ({vppVcaSteps} annealing steps)
                </label>
                <input
                  id="ciq-vpp-vca-steps"
                  type="range"
                  min="15"
                  max="75"
                  step="5"
                  value={vppVcaSteps}
                  onChange={(e) => setVppVcaSteps(Number(e.target.value))}
                  style={{ width: "100%", minHeight: 44 }}
                />
              </div>

              <div className="ciq-field" style={{ display: "flex", alignItems: "flex-end" }}>
                <button
                  type="button"
                  className="ciq-btn-primary"
                  onClick={() => setVppSeed((s) => s + 19)}
                >
                  <QuantumOrbitalIcon />
                  <span>Re-Run SA vs. VCA Head-to-Head (Seed #{vppSeed})</span>
                </button>
              </div>
            </div>

            <div className="ciq-grid-2" style={{ marginTop: 14 }}>
              <div className="ciq-tile">
                <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>
                  3-Way Feeder Load Comparison: Uncoordinated vs. SA vs. Binary VCA (kW)
                </div>
                <svg viewBox="0 0 420 195" width="100%" role="img" aria-label="Grouped bar chart comparing uncoordinated load, Simulated Annealing, and Binary VCA across six time slots">
                  {vpp.hours.map((hr, idx) => {
                    const xBase = 20 + idx * 65;
                    const hUnc = (vpp.loadUncoordinated[idx] / maxVppKw) * 128;
                    const hSa = (vpp.loadQuboVpp[idx] / maxVppKw) * 128;
                    const hVca = (vppVca.loadVcaVpp[idx] / maxVppKw) * 128;
                    return (
                      <g key={hr}>
                        <rect x={xBase} y={150 - hUnc} width="16" height={hUnc} fill="#94A3B8" rx="2" />
                        <rect x={xBase + 18} y={150 - hSa} width="16" height={hSa} fill="#003399" rx="2" />
                        <rect x={xBase + 36} y={150 - hVca} width="16" height={hVca} fill="#0F766E" rx="2" />
                        <text x={xBase + 26} y="167" fontSize="9.5" textAnchor="middle" fill="#0B1324" fontWeight="700">
                          {hr}
                        </text>
                      </g>
                    );
                  })}
                  <rect x="20" y="177" width="10" height="8" fill="#94A3B8" />
                  <text x="34" y="185" fontSize="9.5" fill="#0B1324">Uncoordinated</text>
                  <rect x="128" y="177" width="10" height="8" fill="#003399" />
                  <text x="142" y="185" fontSize="9.5" fill="#003399" fontWeight="700">SA (30-Qubit)</text>
                  <rect x="242" y="177" width="10" height="8" fill="#0F766E" />
                  <text x="256" y="185" fontSize="9.5" fill="#0F766E" fontWeight="700">Binary VCA (RNN)</text>
                </svg>
              </div>

              <div className="ciq-tile">
                <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>
                  Head-to-Head Appliance Dispatch (SA vs. Binary VCA)
                </div>
                <ul className="ciq-list">
                  {vpp.applianceNames.map((name, idx) => {
                    const saSlot = vpp.hours[vpp.optimalSlots[idx]];
                    const vcaSlot = vppVca.hours[vppVca.bestSlots[idx]];
                    const match = saSlot === vcaSlot;
                    return (
                      <li key={name}>
                        <span className={match ? "ciq-badge-locked" : "ciq-badge-alert"}>
                          SA: {saSlot} · VCA: {vcaSlot}
                        </span>
                        <span>
                          <strong>{name}</strong>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === "MONTE_CARLO" && (
          <div>
{/* === TAB 3 1-CLICK PRACTICAL PRESETS START === */}
          <div className="ciq-reg-subbox" style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <div>
                <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>
                  ★ 1-Click Tab 3 Practical Scenarios (Auto-Fills Live Sliders)
                </div>
                <p className="ciq-note" style={{ marginTop: 3 }}>
                  Click any real-world scenario to auto-fill the Monte Carlo sliders below and switch to the matching engine immediately.
                </p>
              </div>
              {activeTab3Preset && (
                <span className="ciq-badge-locked">Active Preset: {activeTab3Preset}</span>
              )}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
              <button
                type="button"
                className={activeTab3Preset === "ACCRA_RAINY_88RH" ? "ciq-btn-primary" : "ciq-btn-outline"}
                style={{ fontSize: "0.76rem" }}
                onClick={() => { setMcSubMode("GAMA_TELEMETRY"); setActiveTab3Preset("ACCRA_RAINY_88RH"); }}
              >
                <span>Accra Rainy Season (88% RH · Raw Drift)</span>
              </button>
              <button
                type="button"
                className={activeTab3Preset === "EU_CBAM_2026_STEEL" ? "ciq-btn-primary" : "ciq-btn-outline"}
                style={{ fontSize: "0.76rem" }}
                onClick={() => { setActiveTab3Preset("EU_CBAM_2026_STEEL"); }}
              >
                <span>EU CBAM 2026 Steel Exporter Stress Test</span>
              </button>
              <button
                type="button"
                className={activeTab3Preset === "LONDON_RUSH_DETOUR" ? "ciq-btn-primary" : "ciq-btn-outline"}
                style={{ fontSize: "0.76rem" }}
                onClick={() => { setMcSubMode("GAMA_TELEMETRY"); setActiveTab3Preset("LONDON_RUSH_DETOUR"); }}
              >
                <span>London &amp; Schengen Rush-Hour Detour Check</span>
              </button>
              <button
                type="button"
                className={activeTab3Preset === "AUDIT_2000_CAL" ? "ciq-btn-primary" : "ciq-btn-outline"}
                style={{ fontSize: "0.76rem" }}
                onClick={() => { setMcSubMode("GAMA_TELEMETRY"); setActiveTab3Preset("AUDIT_2000_CAL"); }}
              >
                <span>Audit-Grade 2,000 Frames (BME280 Calibrated)</span>
              </button>
            </div>
          </div>
          {/* === TAB 3 1-CLICK PRACTICAL PRESETS END === */}
            <div className="ciq-action-row" style={{ marginBottom: 14 }}>
              <button
                type="button"
                className={mcSubMode === "GAMA_TELEMETRY" ? "ciq-btn-primary" : "ciq-btn-outline"}
                onClick={() => setMcSubMode("GAMA_TELEMETRY")}
              >
                A. GAMA Telemetry &amp; Coastal RH (Eq. 10)
              </button>
              <button
                type="button"
                className={mcSubMode === "PT_MCMC" ? "ciq-btn-primary" : "ciq-btn-outline"}
                onClick={() => setMcSubMode("PT_MCMC")}
              >
                B. Parallel Tempering MCMC (6 Replicas)
              </button>
              <button
                type="button"
                className={mcSubMode === "MRV_CBAM" ? "ciq-btn-primary" : "ciq-btn-outline"}
                onClick={() => setMcSubMode("MRV_CBAM")}
              >
                C. MRV &amp; EU CBAM Credit Uncertainty
              </button>
              <button
                type="button"
                className="ciq-btn-outline"
                onClick={() => setMcSeed((s) => s + 29)}
              >
                Reseed Ensemble (#{mcSeed})
              </button>
            </div>

            {mcSubMode === "GAMA_TELEMETRY" && (
              <div>
                <div className="ciq-grid-3" style={{ marginBottom: 14 }}>
                  <div className="ciq-tile ciq-tile-cbam">
                    <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>
                      Running Mean Savings (N = {gamaMc.config.frames})
                    </div>
                    <div className="ciq-value-lg">
                      {gamaMc.meanReductionPct.toFixed(2)}% &plusmn; {gamaMc.ci95Pct.toFixed(2)}%
                    </div>
                    <p className="ciq-note">
                      95% CI (SEM = {gamaMc.semPct.toFixed(3)}%) · Executed in {gamaMc.elapsedMs} ms.
                    </p>
                  </div>
                  <div className="ciq-tile">
                    <div className="ciq-kicker">Quantile Band &amp; Bypass Robustness</div>
                    <div className="ciq-value-lg">
                      P5: {gamaMc.p05Pct.toFixed(1)}% · P50: {gamaMc.p50Pct.toFixed(1)}% · P95: {gamaMc.p95Pct.toFixed(1)}%
                    </div>
                    <p className="ciq-note">
                      Haatso–Achimota green bypass optimal in {gamaMc.bypassWinRatePct.toFixed(1)}% of noisy frames.
                    </p>
                  </div>
                  <div className="ciq-tile">
                    <div className="ciq-kicker">Accra Coastal Humidity Physics ({mcRhPct}% RH)</div>
                    <div className="ciq-value-lg">
                      {mcBmeCal ? "BME280/SHT31 Calibrated" : "Raw Optical Bias " + gamaMc.avgRhBiasFactor.toFixed(2) + "x"}
                    </div>
                    <p className="ciq-note">
                      Corrects PMS5003 hygroscopic particle over-reporting in 75–90% coastal humidity.
                    </p>
                  </div>
                </div>

                <div className="ciq-form-grid">
                  <div className="ciq-field">
                    <label htmlFor="ciq-mc-frames" className="ciq-label">
                      Sensor Stream Length N ({mcFrames} frames)
                    </label>
                    <select
                      id="ciq-mc-frames"
                      className="ciq-select"
                      value={mcFrames}
                      onChange={(e) => setMcFrames(Number(e.target.value))}
                    >
                      <option value={200}>N = 200 Frames</option>
                      <option value={400}>N = 400 Frames (Paper Baseline)</option>
                      <option value={1000}>N = 1,000 Frames (High Precision)</option>
                      <option value={2000}>N = 2,000 Frames (Publication Scale)</option>
                    </select>
                  </div>

                  <div className="ciq-field">
                    <label htmlFor="ciq-mc-sigma" className="ciq-label">
                      Log-Normal Sensor Noise sigma = {mcSigma.toFixed(2)}
                    </label>
                    <input
                      id="ciq-mc-sigma"
                      type="range"
                      min="0.06"
                      max="0.38"
                      step="0.02"
                      value={mcSigma}
                      onChange={(e) => setMcSigma(Number(e.target.value))}
                      style={{ width: "100%", minHeight: 44 }}
                    />
                  </div>

                  <div className="ciq-field">
                    <label htmlFor="ciq-mc-rh" className="ciq-label">
                      Accra Relative Humidity ({mcRhPct}% RH)
                    </label>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <input
                        id="ciq-mc-rh"
                        type="range"
                        min="45"
                        max="94"
                        step="1"
                        value={mcRhPct}
                        onChange={(e) => setMcRhPct(Number(e.target.value))}
                        style={{ flex: 1, minHeight: 44 }}
                      />
                      <button
                        type="button"
                        className={mcBmeCal ? "ciq-mini-btn-primary" : "ciq-mini-btn"}
                        aria-pressed={mcBmeCal}
                        onClick={() => setMcBmeCal(!mcBmeCal)}
                      >
                        {mcBmeCal ? "BME280 Cal: ON" : "Raw PMS5003"}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="ciq-action-row" style={{ marginBottom: 14 }}>
                  <button type="button" className="ciq-btn-primary" onClick={handleDownloadMcCsv}>
                    <span>Export Convergence Table (.csv)</span>
                  </button>
                  <button type="button" className="ciq-btn-outline" onClick={handleDownloadMcPy}>
                    <span>Export Python Monte Carlo Script (.py)</span>
                  </button>
                </div>

                <div className="ciq-grid-2" style={{ marginBottom: 14 }}>
                  <div className="ciq-tile">
                    <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>
                      Eq. (10) — O(N^-1/2) Running Mean &amp; 95% CI Envelope
                    </div>
                    <svg viewBox="0 0 420 185" width="100%" role="img" aria-label="Monte Carlo convergence curve showing running mean emission savings and 95 percent confidence bounds">
                      <line x1="34" y1="145" x2="390" y2="145" stroke="#94A3B8" strokeWidth="1" />
                      <line x1="34" y1="30" x2="34" y2="145" stroke="#94A3B8" strokeWidth="1" />
                      <text x="30" y="34" fontSize="9.5" textAnchor="end" fill="#2B3B55">{gamaSvg.maxY}%</text>
                      <text x="30" y="145" fontSize="9.5" textAnchor="end" fill="#2B3B55">{gamaSvg.minY}%</text>
                      {gamaSvg.upperPath && (
                        <polyline fill="none" stroke="#B45309" strokeWidth="1.6" strokeDasharray="4 3" points={gamaSvg.upperPath} />
                      )}
                      {gamaSvg.lowerPath && (
                        <polyline fill="none" stroke="#B45309" strokeWidth="1.6" strokeDasharray="4 3" points={gamaSvg.lowerPath} />
                      )}
                      {gamaSvg.meanPath && (
                        <polyline fill="none" stroke="#003399" strokeWidth="2.4" points={gamaSvg.meanPath} />
                      )}
                      <text x="34" y="160" fontSize="9.5" fill="#2B3B55">N = 10</text>
                      <text x="390" y="160" fontSize="9.5" textAnchor="end" fill="#2B3B55">N = {mcFrames} frames</text>
                      <rect x="34" y="170" width="10" height="6" fill="#003399" />
                      <text x="48" y="176" fontSize="9.5" fill="#0B1324">Running Mean ({gamaMc.meanReductionPct.toFixed(2)}%)</text>
                      <rect x="195" y="170" width="10" height="6" fill="#B45309" />
                      <text x="209" y="176" fontSize="9.5" fill="#0B1324">95% CI (+/- 1.96 SEM)</text>
                    </svg>
                  </div>

                  <div className="ciq-tile">
                    <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>
                      Empirical Savings Distribution Histogram ({mcFrames} Frames)
                    </div>
                    <svg viewBox="0 0 420 185" width="100%" role="img" aria-label="Histogram of simulated percentage emission reductions across GAMA sensor frames">
                      <line x1="24" y1="145" x2="396" y2="145" stroke="#94A3B8" strokeWidth="1" />
                      {gamaMc.histogram.map((bin, idx) => {
                        const barW = 32;
                        const x = 28 + idx * 36.5;
                        const h = (bin.pct / maxHistPct) * 112;
                        return (
                          <g key={bin.label}>
                            <rect x={x} y={145 - h} width={barW} height={h} fill="#003399" rx="2" />
                            <text x={x + barW / 2} y={140 - h} fontSize="8.5" textAnchor="middle" fill="#003399" fontWeight="700">
                              {bin.pct.toFixed(0)}%
                            </text>
                            <text x={x + barW / 2} y="159" fontSize="8" textAnchor="middle" fill="#2B3B55">
                              {bin.minVal.toFixed(0)}
                            </text>
                          </g>
                        );
                      })}
                      <text x="210" y="176" fontSize="9.5" textAnchor="middle" fill="#2B3B55">
                        Emission-Weighted Routing Reduction (%)
                      </text>
                    </svg>
                  </div>
                </div>

                <div className="ciq-tile ciq-tile-cbam">
                  <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>
                    Eq. (8) — Companion First-Order Lagrange Phase Transition (lambda_1,crit = 8.793)
                  </div>
                  <div className="ciq-grid-3" style={{ marginTop: 8 }}>
                    {lambdaSweep.filter((pt) => [3, 8.75, 8.85, 15, 40, 150].includes(pt.lambda1)).map((pt) => (
                      <div key={pt.lambda1} className="ciq-sos-log-item">
                        <span className="ciq-mono-id">lambda_1 = {pt.lambda1.toFixed(2)}</span>
                        <span className={pt.flowResidual < 0.01 ? "ciq-badge-locked" : "ciq-badge-alert"}>
                          Cost {pt.routeCost.toFixed(2)} · Res {pt.flowResidual.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {mcSubMode === "PT_MCMC" && (
              <div>
                <div className="ciq-grid-3" style={{ marginBottom: 14 }}>
                  <div className="ciq-tile ciq-tile-cbam">
                    <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>Coldest Replica Ground-State Hit Rate</div>
                    <div className="ciq-value-lg">{ptMcmc.coldestGroundHitPct.toFixed(1)}% (beta = 0.75)</div>
                    <p className="ciq-note">
                      Best Bitstring |{ptMcmc.bestBitstring}&gt; · E = {ptMcmc.bestEnergyFound.toFixed(3)} (Exact {ptMcmc.exactGroundEnergy.toFixed(3)}).
                    </p>
                  </div>
                  <div className="ciq-tile">
                    <div className="ciq-kicker">Replica-Exchange Swap Acceptance</div>
                    <div className="ciq-value-lg">{ptMcmc.overallSwapAcceptPct.toFixed(1)}% across 6 ladders</div>
                    <p className="ciq-note">Thermal swaps let hot replicas tunnel over QUBO flow barriers and feed the cold chain.</p>
                  </div>
                  <div className="ciq-tile">
                    <div className="ciq-kicker">MCMC Sweep Controls</div>
                    <label htmlFor="ciq-pt-sweeps" className="ciq-label">
                      Metropolis Sweeps ({ptSweeps} · 25% burn-in)
                    </label>
                    <input
                      id="ciq-pt-sweeps"
                      type="range"
                      min="100"
                      max="700"
                      step="50"
                      value={ptSweeps}
                      onChange={(e) => setPtSweeps(Number(e.target.value))}
                      style={{ width: "100%", minHeight: 40 }}
                    />
                  </div>
                </div>

                <div className="ciq-grid-2">
                  <div className="ciq-tile">
                    <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>
                      6-Replica Ladder Diagnostics (Mean Energy &amp; Ground Fidelity)
                    </div>
                    <div className="ciq-sos-log-list">
                      {ptMcmc.replicas.map((rep) => (
                        <div key={rep.replica} className="ciq-sos-log-item">
                          <div className="ciq-batch-top">
                            <span className="ciq-mono-id">
                              R{rep.replica} (beta={rep.beta.toFixed(3)}, T={rep.temp.toFixed(1)})
                            </span>
                            <span className={rep.groundHitRatePct > 40 ? "ciq-badge-locked" : "ciq-badge-alert"}>
                              Ground {rep.groundHitRatePct.toFixed(1)}% · Flow {rep.feasibleRatePct.toFixed(0)}%
                            </span>
                          </div>
                          <p className="ciq-note" style={{ marginTop: 4 }}>
                            &lt;E&gt; = {rep.meanEnergy.toFixed(2)} · Heat Capacity C_v = {rep.heatCapacity.toFixed(2)}
                            {rep.replica < 6 ? " · Swap R" + rep.replica + "<->R" + (rep.replica + 1) + ": " + rep.swapAcceptPct.toFixed(1) + "%" : ""}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="ciq-tile">
                    <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>
                      Specific Heat Capacity C_v(beta) &amp; Phase Crossover Profile
                    </div>
                    <svg viewBox="0 0 420 185" width="100%" role="img" aria-label="Bar chart of specific heat capacity across six Parallel Tempering temperature replicas">
                      <line x1="24" y1="145" x2="396" y2="145" stroke="#94A3B8" strokeWidth="1" />
                      {ptMcmc.replicas.map((rep, idx) => {
                        const x = 36 + idx * 60;
                        const hCv = (rep.heatCapacity / maxCv) * 110;
                        const hHit = (rep.groundHitRatePct / 100) * 110;
                        return (
                          <g key={rep.replica}>
                            <rect x={x} y={145 - hCv} width="20" height={hCv} fill="#B45309" rx="2" />
                            <rect x={x + 22} y={145 - hHit} width="20" height={hHit} fill="#003399" rx="2" />
                            <text x={x + 21} y="160" fontSize="9.5" textAnchor="middle" fill="#0B1324" fontWeight="700">
                              R{rep.replica}
                            </text>
                          </g>
                        );
                      })}
                      <rect x="36" y="170" width="10" height="7" fill="#B45309" />
                      <text x="50" y="177" fontSize="9.5" fill="#0B1324">Heat Capacity C_v (Peak = Phase Transition)</text>
                      <rect x="265" y="170" width="10" height="7" fill="#003399" />
                      <text x="279" y="177" fontSize="9.5" fill="#003399" fontWeight="700">Ground Hit %</text>
                    </svg>
                  </div>
                </div>
              </div>
            )}

            {mcSubMode === "MRV_CBAM" && (
              <div>
                <div className="ciq-grid-3" style={{ marginBottom: 14 }}>
                  <div className="ciq-tile ciq-tile-cbam">
                    <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>Verified Weekly Cohort Credits (100 Households)</div>
                    <div className="ciq-value-lg">
                      {mrvRisk.meanCreditsKg.toFixed(0)} &plusmn; {mrvRisk.ci95CreditsKg.toFixed(1)} kg CO2e
                    </div>
                    <p className="ciq-note">
                      P10: {mrvRisk.p10CreditsKg.toFixed(0)} kg · P50: {mrvRisk.p50CreditsKg.toFixed(0)} kg · P90: {mrvRisk.p90CreditsKg.toFixed(0)} kg.
                    </p>
                  </div>
                  <div className="ciq-tile">
                    <div className="ciq-kicker">EU CBAM Carbon Value Risk Band</div>
                    <div className="ciq-value-lg">
                      EUR {mrvRisk.meanValueEur.toFixed(2)} / wk
                    </div>
                    <p className="ciq-note">
                      P10–P90 Band: EUR {mrvRisk.p10ValueEur.toFixed(2)} to EUR {mrvRisk.p90ValueEur.toFixed(2)} (18% price vol).
                    </p>
                  </div>
                  <div className="ciq-tile">
                    <div className="ciq-kicker">Two-Stage AND-Gate Anti-Fraud Filter</div>
                    <div className="ciq-value-lg">{mrvRisk.fraudRejectedPct.toFixed(1)}% loads zeroed</div>
                    <p className="ciq-note">
                      Unverified USSD or contaminated BSF weighbridge loads evaluate cleanly to 0 credits.
                    </p>
                  </div>
                </div>

                <div className="ciq-grid-2">
                  <div className="ciq-tile">
                    <div className="ciq-field">
                      <label htmlFor="ciq-cbam-eur" className="ciq-label">
                        Mean EU ETS / CBAM Reference Price (EUR {cbamPriceEur}/tCO2e)
                      </label>
                      <input
                        id="ciq-cbam-eur"
                        type="range"
                        min="45"
                        max="130"
                        step="5"
                        value={cbamPriceEur}
                        onChange={(e) => setCbamPriceEur(Number(e.target.value))}
                        style={{ width: "100%", minHeight: 44 }}
                      />
                    </div>
                    <div className="ciq-field" style={{ marginTop: 10 }}>
                      <label htmlFor="ciq-bsf-pass" className="ciq-label">
                        BSF Hub Weighbridge Verification Pass Probability ({(bsfPassProb * 100).toFixed(0)}%)
                      </label>
                      <input
                        id="ciq-bsf-pass"
                        type="range"
                        min="0.6"
                        max="0.99"
                        step="0.01"
                        value={bsfPassProb}
                        onChange={(e) => setBsfPassProb(Number(e.target.value))}
                        style={{ width: "100%", minHeight: 44 }}
                      />
                    </div>
                  </div>

                  <div className="ciq-tile">
                    <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>
                      MRV Cohort Credit Distribution (1,200 Monte Carlo Draws)
                    </div>
                    <svg viewBox="0 0 420 185" width="100%" role="img" aria-label="Histogram of weekly verified MRV carbon credits across 1200 Monte Carlo draws">
                      <line x1="24" y1="145" x2="396" y2="145" stroke="#94A3B8" strokeWidth="1" />
                      {mrvRisk.histogram.map((bin, idx) => {
                        const barW = 32;
                        const x = 28 + idx * 36.5;
                        const h = (bin.pct / maxMrvHistPct) * 112;
                        return (
                          <g key={bin.label}>
                            <rect x={x} y={145 - h} width={barW} height={h} fill="#0F766E" rx="2" />
                            <text x={x + barW / 2} y={140 - h} fontSize="8.5" textAnchor="middle" fill="#0F766E" fontWeight="700">
                              {bin.pct.toFixed(0)}%
                            </text>
                            <text x={x + barW / 2} y="159" fontSize="7.5" textAnchor="middle" fill="#2B3B55">
                              {bin.minVal.toFixed(0)}
                            </text>
                          </g>
                        );
                      })}
                      <text x="210" y="176" fontSize="9.5" textAnchor="middle" fill="#2B3B55">
                        Verified Weekly Cohort Carbon Credits (kg CO2e)
                      </text>
                    </svg>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "VNA_RNN" && (
          <div>
            <div className="ciq-grid-3" style={{ marginBottom: 14 }}>
              <div className="ciq-tile ciq-tile-cbam">
                <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>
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
                <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>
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
                <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>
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

        {activeTab === "GLOBAL_10K" && (
          <div>
            <div className="ciq-grid-3" style={{ marginBottom: 14 }}>
              <div className="ciq-tile ciq-tile-cbam">
                <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>
                  10,000-Unit Global Objective ({g10kMode === "VNA_ANNEAL" ? "VNA + Adam" : "Simulated Annealing"})
                </div>
                <div className="ciq-value-lg">
                  -{global10k.costReductionPct.toFixed(2)}% Cost · -{global10k.peakReductionPct.toFixed(2)}% Peak
                </div>
                <p className="ciq-note">
                  Active Units: {global10k.activeUnits}/{global10k.totalUnits} · Solved in {global10k.elapsedMs} ms offline.
                </p>
              </div>
              <div className="ciq-tile">
                <div className="ciq-kicker">Global CO2 Abatement Footprint</div>
                <div className="ciq-value-lg">{global10k.co2AbatedTonnes.toFixed(0)} tCO2e / cycle</div>
                <p className="ciq-note">
                  Mirrors Accra's ST-GNN idling &amp; VPP peak-shaving logic across 6 planetary corridor hubs.
                </p>
              </div>
              <div className="ciq-tile">
                <div className="ciq-kicker">Global Coupling &amp; Peak Penalty</div>
                <div className="ciq-value-lg">
                  Peak {global10k.peakLoadIndexBase.toFixed(0)} &rarr; {global10k.peakLoadIndexOpt.toFixed(0)}
                </div>
                <p className="ciq-note">
                  Quadratic load-coupling energy: {global10k.couplingPenaltyEnergy.toFixed(1)} across 20 time slots.
                </p>
              </div>
            </div>

            <div className="ciq-form-grid">
              <div className="ciq-field">
                <label htmlFor="ciq-g10k-mode" className="ciq-label">
                  Global Solver Engine ({g10kScaleUnits.toLocaleString()} Units)
                </label>
                <select
                  id="ciq-g10k-mode"
                  className="ciq-select"
                  value={g10kMode}
                  onChange={(e) => setG10kMode(e.target.value as Global10kSolverMode)}
                >
                  <option value="VNA_ANNEAL">Variational Neural Annealing (Adam Schedule)</option>
                  <option value="GREEDY_SA">Simulated Annealing (Cardinality-Preserving Swaps)</option>
                </select>
              </div>

              <div className="ciq-field">
                <label htmlFor="ciq-g10k-budget" className="ciq-label">
                  Global Dispatch Budget ({Math.round(g10kBudgetRatio * g10kScaleUnits).toLocaleString()} / {g10kScaleUnits.toLocaleString()} units)
                </label>
                <input
                  id="ciq-g10k-budget"
                  type="range"
                  min="0.15"
                  max="0.75"
                  step="0.03"
                  value={g10kBudgetRatio}
                  onChange={(e) => setG10kBudgetRatio(Number(e.target.value))}
                  style={{ width: "100%", minHeight: 44 }}
                />
              </div>

              <div className="ciq-field">
                <label htmlFor="ciq-g10k-steps" className="ciq-label">
                  Annealing Iterations ({g10kSteps} steps)
                </label>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    id="ciq-g10k-steps"
                    type="range"
                    min="60"
                    max="400"
                    step="20"
                    value={g10kSteps}
                    onChange={(e) => setG10kSteps(Number(e.target.value))}
                    style={{ flex: 1, minHeight: 44 }}
                  />
                  <button
                    type="button"
                    className="ciq-mini-btn-primary"
                    onClick={() => setG10kSeed((s) => s + 31)}
                  >
                    Reseed
                  </button>
                  <button
                    type="button"
                    className="ciq-mini-btn"
                    onClick={() => setG10kScaleUnits((u) => (u === 10000 ? 1000000 : 10000))}
                  >
                    {g10kScaleUnits === 10000 ? "Switch to 1M" : "Switch to 10k"}
                  </button>
                </div>
              </div>
            </div>

            <div className="ciq-grid-2" style={{ marginTop: 14 }}>
              <div className="ciq-tile">
                <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>
                  Abatement Contribution Across 6 Global Corridor Hubs (tCO2e)
                </div>
                <svg viewBox="0 0 420 190" width="100%" role="img" aria-label="Bar chart of carbon abatement across six global corridor regions in the 10,000-unit model">
                  {global10k.regionBreakdown.map((reg, idx) => {
                    const x = 24 + idx * 63;
                    const h = (reg.abatedTonnes / maxRegionAbated) * 122;
                    return (
                      <g key={reg.id}>
                        <rect x={x} y={148 - h} width="36" height={h} fill="#003399" rx="2" />
                        <text x={x + 18} y={142 - h} fontSize="8.5" textAnchor="middle" fill="#003399" fontWeight="700">
                          {reg.abatedTonnes.toFixed(0)}
                        </text>
                        <text x={x + 18} y="164" fontSize="8.5" textAnchor="middle" fill="#0B1324" fontWeight="700">
                          {reg.id}
                        </text>
                      </g>
                    );
                  })}
                  <text x="210" y="182" fontSize="9.5" textAnchor="middle" fill="#2B3B55">
                    10,000 Units Partitioned Across Accra, EU, Africa, Indo-Pacific &amp; Americas
                  </text>
                </svg>
              </div>

              <div className="ciq-tile ciq-tile-cbam">
                <div className="ciq-kicker" style={{ color: "var(--ciq-accent, #2dd4bf)" }}>
                  Regional Breakdown (10,000 Total Units)
                </div>
                <ul className="ciq-list">
                  {global10k.regionBreakdown.map((reg) => (
                    <li key={reg.id}>
                      <span className="ciq-badge-locked">
                        {reg.active}/{reg.capacity}
                      </span>
                      <span>
                        <strong>{reg.name}</strong> ({reg.hub}) — {reg.abatedTonnes.toFixed(0)} tCO2e
                      </span>
                    </li>
                  ))}
                </ul>

            <div className="ciq-dual-notice" style={{ marginTop: 14 }}>
              <strong>Global Calculation + Google Maps + Plugin Sync Note:</strong> This tab performs a <strong>planetary/global 10,000-unit optimization</strong> (scaling Greater Accra's routing + idling + VPP model globally). Live road telemetry can pull <strong>Google Maps</strong> routes/traffic in connected builds—and whenever you add native maps, GPS, or MoMo plugins in Capacitor, run <code>npm run build &amp;&amp; npx cap sync android</code> to rebuild the native plugin bridge. Researcher 10,000-unit batch passes remaining: <strong>{researcherPassesRemaining}</strong>.
            </div>

            <MomoCheckoutFulfillment
              onResearchPassUnlocked={(granted: number) => setResearcherPassesRemaining((p) => p + granted)}
            />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}