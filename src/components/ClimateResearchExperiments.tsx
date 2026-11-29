"use client";

import React, { useMemo, useState } from "react";

type ExperimentId =
  | "ENSO_WET_CORRIDOR"
  | "HUMIDITY_CALIBRATION_EXP"
  | "CBAM_CARBON_PRICE_SWEEP";

interface ExperimentPreset {
  id: ExperimentId;
  code: string;
  title: string;
  climateContext: string;
  researchQuestion: string;
  metricLabel: string;
  metricUnit: string;
  controlLabel: string;
  treatmentLabel: string;
  defaultTrials: number;
  defaultStress: number;
  defaultLiftFactor: number;
  defaultSeed: number;
}

interface ArmStats {
  mean: number;
  sd: number;
  p10: number;
  p50: number;
  p90: number;
}

interface TrialRow {
  trial: number;
  shock: number;
  armA: number;
  armB: number;
  delta: number;
}

interface AbExperimentOutcome {
  trials: number;
  armA: ArmStats;
  armB: ArmStats;
  diffMean: number;
  ci95Low: number;
  ci95High: number;
  welchT: number;
  pValue: number;
  cohenD: number;
  winRatePct: number;
  isSignificant: boolean;
  verdict: string;
  rows: TrialRow[];
}

const EXPERIMENTS: ExperimentPreset[] = [
  {
    id: "ENSO_WET_CORRIDOR",
    code: "EXP-CLIMATE-01",
    title: "ENSO Wet-Season Regime Shift on Corridor Routing",
    climateContext:
      "Framed with Climate.us ENSO (El Nino / La Nina) & seasonal precipitation volatility context",
    researchQuestion:
      "Does low-idling QUBO bypass routing deliver statistically significant emissions savings over standard GPS arterial routing during wet-season slowdowns?",
    metricLabel: "Corridor Emissions Saved vs. Unoptimized Baseline",
    metricUnit: "%",
    controlLabel: "Condition A (Control): Standard Shortest-Distance GPS Route",
    treatmentLabel: "Condition B (Intervention): CarbonIQ Low-Idling QUBO Bypass",
    defaultTrials: 800,
    defaultStress: 1.25,
    defaultLiftFactor: 1.0,
    defaultSeed: 202611,
  },
  {
    id: "HUMIDITY_CALIBRATION_EXP",
    code: "EXP-CLIMATE-02",
    title: "Coastal Humidity Drift vs. BME280 Calibration",
    climateContext:
      "Framed with Climate.us atmospheric moisture & observation-quality concepts",
    researchQuestion:
      "Does co-located BME280/SHT31 humidity calibration significantly improve PM2.5 telemetry accuracy over raw optical dust sensors (PMS5003)?",
    metricLabel: "PM2.5 Telemetry Accuracy Retention",
    metricUnit: "%",
    controlLabel: "Condition A (Control): Raw Uncalibrated PMS5003 Optical Sensor",
    treatmentLabel: "Condition B (Intervention): BME280/SHT31 Co-Location Calibrated Node",
    defaultTrials: 800,
    defaultStress: 1.35,
    defaultLiftFactor: 1.0,
    defaultSeed: 202622,
  },
  {
    id: "CBAM_CARBON_PRICE_SWEEP",
    code: "EXP-CLIMATE-03",
    title: "EU / UK CBAM Secondary-Metal Provenance Sensitivity",
    climateContext:
      "Framed with Climate.us greenhouse-gas trend & global climate policy context (Metals Scope Only)",
    researchQuestion:
      "Does two-stage Gate + Hub weighbridge provenance significantly increase realized CBAM value retention compared to informal paper receipts?",
    metricLabel: "Realized Secondary-Metal CBAM Value Retention",
    metricUnit: "%",
    controlLabel: "Condition A (Control): Informal Paper Receipts (Default-Value Risk)",
    treatmentLabel: "Condition B (Intervention): Two-Stage Gate + Hub Weighbridge Lock",
    defaultTrials: 800,
    defaultStress: 1.15,
    defaultLiftFactor: 1.0,
    defaultSeed: 202633,
  },
];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function boxMuller(rng: () => number): number {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

function summarizeArm(values: number[]): ArmStats {
  const n = Math.max(1, values.length);
  const mean = values.reduce((s, v) => s + v, 0) / n;
  const variance =
    values.reduce((s, v) => s + (v - mean) * (v - mean), 0) / Math.max(1, n - 1);
  const sorted = [...values].sort((a, b) => a - b);
  const pct = (p: number) =>
    sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(p * (sorted.length - 1))))] ?? 0;
  return {
    mean,
    sd: Math.sqrt(variance),
    p10: pct(0.1),
    p50: pct(0.5),
    p90: pct(0.9),
  };
}

function twoSidedNormalPValue(zAbs: number): number {
  // Abramowitz & Stegun 7.1.26 approximation for erfc(|z| / sqrt(2))
  const x = Math.abs(zAbs) / Math.SQRT2;
  const t = 1.0 / (1.0 + 0.3275911 * x);
  const poly =
    t *
    (0.254829592 +
      t *
        (-0.284496736 +
          t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  const erfcVal = poly * Math.exp(-x * x);
  return Math.max(0, Math.min(1, erfcVal));
}

function runAbExperiment(
  expId: ExperimentId,
  trials: number,
  stress: number,
  liftFactor: number,
  seed: number,
  alpha: number
): AbExperimentOutcome {
  const safeTrials = Math.max(100, Math.min(3000, Math.round(trials)));
  const k = Math.max(0.5, Math.min(2.2, stress));
  const lift = Math.max(0.0, Math.min(1.8, liftFactor));
  const rng = mulberry32(seed);

  const valuesA: number[] = [];
  const valuesB: number[] = [];
  const rows: TrialRow[] = [];
  let winsB = 0;

  for (let i = 0; i < safeTrials; i++) {
    const zEnv = boxMuller(rng);
    const zNoiseA = boxMuller(rng);
    const zNoiseB = boxMuller(rng);
    const shock = 1.0 + 0.22 * k * zEnv;

    let valA = 0;
    let valB = 0;

    if (expId === "ENSO_WET_CORRIDOR") {
      // Condition A: Standard GPS arterial routing has low baseline emission avoidance under wet congestion
      valA = Math.max(0, Math.min(95, 9.5 + 2.4 * zEnv + 3.1 * zNoiseA - 1.6 * (k - 1.0)));
      // Condition B: CarbonIQ QUBO bypass routing avoids stop-and-go idling hotspots
      valB = Math.max(
        0,
        Math.min(95, valA + 11.8 * lift * (1.0 + 0.14 * (k - 1.0)) + 2.6 * zNoiseB)
      );
    } else if (expId === "HUMIDITY_CALIBRATION_EXP") {
      // Condition A: Raw optical dust sensor suffers hygroscopic inflation as coastal humidity stress k rises
      const rawDriftPenalty = 19.0 * k + 4.8 * zEnv + 3.4 * zNoiseA;
      valA = Math.max(15, Math.min(99, 92.0 - rawDriftPenalty));
      // Condition B: BME280/SHT31 co-location calibration removes most moisture drift
      const calGain = 17.5 * lift * k + 2.4 * zNoiseB;
      valB = Math.max(15, Math.min(99.5, valA + calGain));
    } else {
      // CBAM_CARBON_PRICE_SWEEP (Secondary Metals Scope Only)
      valA = Math.max(20, Math.min(99, 64.0 - 4.2 * (k - 1.0) + 5.8 * zEnv + 4.2 * zNoiseA));
      valB = Math.max(
        20,
        Math.min(99.5, valA + 16.5 * lift * (1.0 + 0.08 * (k - 1.0)) + 3.5 * zNoiseB)
      );
    }

    const delta = valB - valA;
    if (delta > 0) winsB += 1;

    valuesA.push(valA);
    valuesB.push(valB);
    rows.push({
      trial: i + 1,
      shock: +shock.toFixed(4),
      armA: +valA.toFixed(3),
      armB: +valB.toFixed(3),
      delta: +delta.toFixed(3),
    });
  }

  const armA = summarizeArm(valuesA);
  const armB = summarizeArm(valuesB);
  const diffMean = armB.mean - armA.mean;

  const seDiff = Math.sqrt(
    (armA.sd * armA.sd) / safeTrials + (armB.sd * armB.sd) / safeTrials
  );
  const welchT = seDiff > 1e-12 ? diffMean / seDiff : 0;
  const pValue = twoSidedNormalPValue(Math.abs(welchT));
  const ci95Low = diffMean - 1.96 * seDiff;
  const ci95High = diffMean + 1.96 * seDiff;
  const pooledSd = Math.sqrt(0.5 * (armA.sd * armA.sd + armB.sd * armB.sd));
  const cohenD = pooledSd > 1e-12 ? diffMean / pooledSd : 0;
  const winRatePct = (winsB / safeTrials) * 100;
  const isSignificant = pValue < alpha && diffMean > 0;

  const verdict = isSignificant
    ? `Reject H0 at alpha = ${alpha}: Condition B outperforms Condition A by +${diffMean.toFixed(2)}% (95% CI: [${ci95Low.toFixed(2)}%, ${ci95High.toFixed(2)}%], Cohen's d = ${cohenD.toFixed(2)}).`
    : `Fail to reject H0 at alpha = ${alpha}: Observed difference (${diffMean >= 0 ? "+" : ""}${diffMean.toFixed(2)}%, p = ${pValue.toFixed(4)}) is not statistically decisive under current settings.`;

  return {
    trials: safeTrials,
    armA,
    armB,
    diffMean,
    ci95Low,
    ci95High,
    welchT,
    pValue,
    cohenD,
    winRatePct,
    isSignificant,
    verdict,
    rows,
  };
}

function generateStandalonePythonScript(
  preset: ExperimentPreset,
  trials: number,
  stress: number,
  liftFactor: number,
  seed: number,
  alpha: number
): string {
  const NL = "\n";
  return [
    "#!/usr/bin/env python3",
    "# =============================================================================",
    `# CarbonIQ Standalone A/B Climate Research Experiment (${preset.code})`,
    `# Experiment: ${preset.title}`,
    `# Context:    ${preset.climateContext}`,
    "# Reproducibility: Pure Python stdlib (zero pip packages required).",
    "# Uses the exact 32-bit Mulberry32 PRNG and Box-Muller sampler as CarbonIQ.",
    "# =============================================================================",
    "",
    "import csv",
    "import math",
    "import statistics",
    "",
    `EXPERIMENT_ID = ${JSON.stringify(preset.id)}`,
    `TRIALS = ${Math.max(100, Math.min(3000, Math.round(trials)))}`,
    `STRESS_MULTIPLIER = ${stress.toFixed(4)}`,
    `LIFT_FACTOR = ${liftFactor.toFixed(4)}`,
    `SEED = ${seed}`,
    `ALPHA = ${alpha}`,
    "",
    "",
    "def make_mulberry32(seed: int):",
    "    a = seed & 0xFFFFFFFF",
    "    def nxt() -> float:",
    "        nonlocal a",
    "        a = (a + 0x6D2B79F5) & 0xFFFFFFFF",
    "        t = ((a ^ (a >> 15)) * (1 | a)) & 0xFFFFFFFF",
    "        t = ((t + (((t ^ (t >> 7)) * (61 | t)) & 0xFFFFFFFF)) & 0xFFFFFFFF) ^ t",
    "        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296.0",
    "    return nxt",
    "",
    "",
    "def box_muller(rng) -> float:",
    "    u1 = max(1e-12, rng())",
    "    u2 = rng()",
    "    return math.sqrt(-2.0 * math.log(u1)) * math.cos(2.0 * math.pi * u2)",
    "",
    "",
    "def percentile(sorted_vals, p: float) -> float:",
    "    idx = min(len(sorted_vals) - 1, max(0, int(math.floor(p * (len(sorted_vals) - 1)))))",
    "    return sorted_vals[idx]",
    "",
    "",
    "def run_ab_experiment():",
    "    rng = make_mulberry32(SEED)",
    "    k = max(0.5, min(2.2, STRESS_MULTIPLIER))",
    "    lift = max(0.0, min(1.8, LIFT_FACTOR))",
    "    vals_a, vals_b, rows = [], [], []",
    "    wins_b = 0",
    "",
    "    for i in range(TRIALS):",
    "        z_env = box_muller(rng)",
    "        z_a = box_muller(rng)",
    "        z_b = box_muller(rng)",
    "        shock = 1.0 + 0.22 * k * z_env",
    "",
    '        if EXPERIMENT_ID == "ENSO_WET_CORRIDOR":',
    "            val_a = max(0.0, min(95.0, 9.5 + 2.4 * z_env + 3.1 * z_a - 1.6 * (k - 1.0)))",
    "            val_b = max(0.0, min(95.0, val_a + 11.8 * lift * (1.0 + 0.14 * (k - 1.0)) + 2.6 * z_b))",
    '        elif EXPERIMENT_ID == "HUMIDITY_CALIBRATION_EXP":',
    "            raw_drift = 19.0 * k + 4.8 * z_env + 3.4 * z_a",
    "            val_a = max(15.0, min(99.0, 92.0 - raw_drift))",
    "            val_b = max(15.0, min(99.5, val_a + 17.5 * lift * k + 2.4 * z_b))",
    "        else:",
    "            val_a = max(20.0, min(99.0, 64.0 - 4.2 * (k - 1.0) + 5.8 * z_env + 4.2 * z_a))",
    "            val_b = max(20.0, min(99.5, val_a + 16.5 * lift * (1.0 + 0.08 * (k - 1.0)) + 3.5 * z_b))",
    "",
    "        delta = val_b - val_a",
    "        if delta > 0.0:",
    "            wins_b += 1",
    "        vals_a.append(val_a)",
    "        vals_b.append(val_b)",
    "        rows.append((i + 1, round(shock, 4), round(val_a, 3), round(val_b, 3), round(delta, 3)))",
    "",
    "    mean_a, sd_a = statistics.mean(vals_a), statistics.stdev(vals_a)",
    "    mean_b, sd_b = statistics.mean(vals_b), statistics.stdev(vals_b)",
    "    diff = mean_b - mean_a",
    "    se_diff = math.sqrt((sd_a ** 2) / TRIALS + (sd_b ** 2) / TRIALS)",
    "    welch_t = diff / se_diff if se_diff > 1e-12 else 0.0",
    "    p_val = math.erfc(abs(welch_t) / math.sqrt(2.0))",
    "    pooled_sd = math.sqrt(0.5 * (sd_a ** 2 + sd_b ** 2))",
    "    cohen_d = diff / pooled_sd if pooled_sd > 1e-12 else 0.0",
    "    ci_low, ci_high = diff - 1.96 * se_diff, diff + 1.96 * se_diff",
    "    sorted_a, sorted_b = sorted(vals_a), sorted(vals_b)",
    "",
    '    print(f"=== CarbonIQ A/B Experiment: {EXPERIMENT_ID} (N={TRIALS}, seed={SEED}) ===")',
    '    print(f"Condition A (Control):      mean={mean_a:.2f}%  sd={sd_a:.2f}%  P10={percentile(sorted_a, 0.1):.2f}%  P90={percentile(sorted_a, 0.9):.2f}%")',
    '    print(f"Condition B (Intervention): mean={mean_b:.2f}%  sd={sd_b:.2f}%  P10={percentile(sorted_b, 0.1):.2f}%  P90={percentile(sorted_b, 0.9):.2f}%")',
    '    print(f"Delta (B - A):              {diff:+.2f}%  95% CI=[{ci_low:.2f}%, {ci_high:.2f}%]")',
    '    print(f"Welch t = {welch_t:.3f} | two-sided p = {p_val:.6f} | Cohen d = {cohen_d:.3f} | Win rate = {(wins_b / TRIALS) * 100:.1f}%")',
    '    print(f"Decision (alpha={ALPHA}):   {\'REJECT H0 (Significant)\' if (p_val < ALPHA and diff > 0) else \'FAIL TO REJECT H0\'}")',
    "",
    '    csv_name = f"carboniq_ab_{EXPERIMENT_ID.lower()}_seed{SEED}.csv"',
    '    with open(csv_name, "w", newline="", encoding="utf-8") as fh:',
    "        writer = csv.writer(fh)",
    '        writer.writerow(["trial", "stress_shock", "condition_a_pct", "condition_b_pct", "delta_b_minus_a"])',
    "        writer.writerows(rows)",
    '    print(f"Saved full {TRIALS}-row trial log to {csv_name}")',
    "",
    "",
    'if __name__ == "__main__":',
    "    run_ab_experiment()",
  ].join(NL) + NL;
}

export default function ClimateResearchExperiments() {
  const [selectedId, setSelectedId] = useState<ExperimentId>("ENSO_WET_CORRIDOR");
  const preset = EXPERIMENTS.find((e) => e.id === selectedId) || EXPERIMENTS[0];
  const [trials, setTrials] = useState<number>(preset.defaultTrials);
  const [stress, setStress] = useState<number>(preset.defaultStress);
  const [liftFactor, setLiftFactor] = useState<number>(preset.defaultLiftFactor);
  const [seed, setSeed] = useState<number>(preset.defaultSeed);
  const [alpha, setAlpha] = useState<number>(0.05);
  const [copiedPy, setCopiedPy] = useState<boolean>(false);

  const handlePickPreset = (nextId: ExperimentId) => {
    setSelectedId(nextId);
    const next = EXPERIMENTS.find((e) => e.id === nextId) || EXPERIMENTS[0];
    setTrials(next.defaultTrials);
    setStress(next.defaultStress);
    setLiftFactor(next.defaultLiftFactor);
    setSeed(next.defaultSeed);
  };

  const result = useMemo(
    () => runAbExperiment(selectedId, trials, stress, liftFactor, seed, alpha),
    [selectedId, trials, stress, liftFactor, seed, alpha]
  );

  const pythonCode = useMemo(
    () => generateStandalonePythonScript(preset, trials, stress, liftFactor, seed, alpha),
    [preset, trials, stress, liftFactor, seed, alpha]
  );

  const downloadCsv = () => {
    if (typeof window === "undefined") return;
    const header = "experiment_id,seed,trial,stress_shock,condition_a_pct,condition_b_pct,delta_b_minus_a";
    const lines = result.rows.map(
      (r) => `${selectedId},${seed},${r.trial},${r.shock},${r.armA},${r.armB},${r.delta}`
    );
    const blob = new Blob([[header, ...lines].join("\n") + "\n"], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `carboniq_ab_${selectedId.toLowerCase()}_seed${seed}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPython = () => {
    if (typeof window === "undefined") return;
    const blob = new Blob([pythonCode], { type: "text/x-python;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `carboniq_ab_${selectedId.toLowerCase()}_seed${seed}.py`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyPython = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(pythonCode).catch(() => {});
    }
    setCopiedPy(true);
    window.setTimeout(() => setCopiedPy(false), 2200);
  };

  const formatPVal = (p: number) => (p < 0.0001 ? "< 0.0001" : p.toFixed(4));

  return (
    <section
      id="ciq-climate-experiments"
      className="ciq-surface-shell overflow-hidden rounded-2xl border border-[#C5D5EC] bg-white text-[#0B1B36] shadow-sm dark:border-[#1E3A6E] dark:bg-[#091326] dark:text-[#EAF1FB]"
    >
      <div className="ciq-eu-banner px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="ciq-eu-pill">
              ★ Researcher Lab · Side-by-Side A/B Hypothesis Testing + Python Export
            </span>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-white">
              Climate Regime A/B Experiment Workbench
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#DCE7FA]">
              Test Control (Condition A) vs. Intervention (Condition B) under Climate.us ENSO,
              humidity, and CBAM policy regimes—with Welch&apos;s t-test, Cohen&apos;s d, and a
              bit-for-bit reproducible standalone Python script (.py).
            </p>
          </div>
          <a
            href="https://www.climate.us/climatedashboard"
            target="_blank"
            rel="noopener noreferrer"
            className="ciq-btn-outline"
          >
            <span>Climate.us Dashboard ↗</span>
          </a>
        </div>
      </div>

      <div className="p-6">
        {/* Preset Selector */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {EXPERIMENTS.map((exp) => {
            const active = exp.id === selectedId;
            return (
              <button
                key={exp.id}
                type="button"
                onClick={() => handlePickPreset(exp.id)}
                className={active ? "ciq-btn-primary" : "ciq-btn-outline"}
                style={{ fontSize: "0.78rem" }}
              >
                <span>
                  {exp.code}: {exp.title}
                </span>
              </button>
            );
          })}
        </div>

        <div className="ciq-reg-subbox" style={{ marginTop: 14 }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
            <div className="ciq-kicker" style={{ color: "#003399" }}>
              {preset.code} · {preset.climateContext}
            </div>
            <span className="ciq-badge-locked">
              {result.isSignificant ? "SIGNIFICANT (B > A)" : "INCONCLUSIVE / H0"}
            </span>
          </div>

          <p className="ciq-note" style={{ marginTop: 6, fontWeight: 700 }}>
            Hypothesis Question: {preset.researchQuestion}
          </p>
          <p className="ciq-note" style={{ marginTop: 2, fontSize: "0.76rem" }}>
            <strong>Metric:</strong> {preset.metricLabel} ({preset.metricUnit}) ·{" "}
            <strong>Null Hypothesis (H0):</strong> mu_B &lt;= mu_A
          </p>

          {/* Interactive Controls */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr))",
              gap: 12,
              marginTop: 12,
            }}
          >
            <div>
              <label htmlFor="ciq-exp-trials" className="ciq-label block text-xs font-bold">
                Trials per Arm: <span className="ciq-tabular">{trials}</span>
              </label>
              <input
                id="ciq-exp-trials"
                type="range"
                min={200}
                max={2500}
                step={100}
                value={trials}
                onChange={(e) => setTrials(Number(e.target.value))}
                className="mt-2 w-full accent-[#003399]"
              />
            </div>

            <div>
              <label htmlFor="ciq-exp-stress" className="ciq-label block text-xs font-bold">
                Climate Stress: <span className="ciq-tabular">{stress.toFixed(2)}x</span>
              </label>
              <input
                id="ciq-exp-stress"
                type="range"
                min={0.6}
                max={2.0}
                step={0.05}
                value={stress}
                onChange={(e) => setStress(Number(e.target.value))}
                className="mt-2 w-full accent-[#003399]"
              />
            </div>

            <div>
              <label htmlFor="ciq-exp-lift" className="ciq-label block text-xs font-bold">
                Intervention Lift: <span className="ciq-tabular">{liftFactor.toFixed(2)}x</span>
              </label>
              <input
                id="ciq-exp-lift"
                type="range"
                min={0.0}
                max={1.6}
                step={0.05}
                value={liftFactor}
                onChange={(e) => setLiftFactor(Number(e.target.value))}
                className="mt-2 w-full accent-[#0044B8]"
              />
            </div>

            <div>
              <label htmlFor="ciq-exp-alpha" className="ciq-label block text-xs font-bold">
                Significance Level (alpha)
              </label>
              <select
                id="ciq-exp-alpha"
                className="ciq-select mt-1 w-full ciq-tabular"
                value={alpha}
                onChange={(e) => setAlpha(Number(e.target.value))}
              >
                <option value={0.05}>alpha = 0.05 (95% CI)</option>
                <option value={0.01}>alpha = 0.01 (99% strict)</option>
              </select>
            </div>

            <div>
              <label htmlFor="ciq-exp-seed" className="ciq-label block text-xs font-bold">
                Reproducible Seed
              </label>
              <input
                id="ciq-exp-seed"
                type="number"
                className="ciq-input mt-1 w-full ciq-tabular"
                value={seed}
                onChange={(e) => setSeed(Number(e.target.value) || 42)}
              />
            </div>
          </div>

          {/* Side-by-Side Condition A vs Condition B Cards */}
          <div
            className="ciq-tabular"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: 12,
              marginTop: 14,
            }}
          >
            <div className="ciq-tile" style={{ padding: "0.95rem" }}>
              <div className="ciq-kicker" style={{ color: "#475A78" }}>
                Condition A · Control Baseline
              </div>
              <p className="ciq-note" style={{ marginTop: 4, fontSize: "0.76rem" }}>
                {preset.controlLabel}
              </p>
              <div style={{ fontSize: "1.35rem", fontWeight: 800, marginTop: 8 }}>
                {result.armA.mean.toFixed(2)}
                {preset.metricUnit}{" "}
                <span className="ciq-note" style={{ fontSize: "0.78rem", fontWeight: 600 }}>
                  (SD {result.armA.sd.toFixed(2)}%)
                </span>
              </div>
              <p className="ciq-note" style={{ marginTop: 6, fontSize: "0.75rem" }}>
                P10: <strong>{result.armA.p10.toFixed(1)}%</strong> · Median:{" "}
                <strong>{result.armA.p50.toFixed(1)}%</strong> · P90:{" "}
                <strong>{result.armA.p90.toFixed(1)}%</strong>
              </p>
            </div>

            <div
              className="ciq-tile"
              style={{ padding: "0.95rem", borderWidth: 2, borderColor: "#003399" }}
            >
              <div className="ciq-kicker" style={{ color: "#003399" }}>
                Condition B · CarbonIQ Intervention
              </div>
              <p className="ciq-note" style={{ marginTop: 4, fontSize: "0.76rem" }}>
                {preset.treatmentLabel}
              </p>
              <div style={{ fontSize: "1.35rem", fontWeight: 800, marginTop: 8 }}>
                {result.armB.mean.toFixed(2)}
                {preset.metricUnit}{" "}
                <span className="ciq-note" style={{ fontSize: "0.78rem", fontWeight: 600 }}>
                  (SD {result.armB.sd.toFixed(2)}%)
                </span>
              </div>
              <p className="ciq-note" style={{ marginTop: 6, fontSize: "0.75rem" }}>
                P10: <strong>{result.armB.p10.toFixed(1)}%</strong> · Median:{" "}
                <strong>{result.armB.p50.toFixed(1)}%</strong> · P90:{" "}
                <strong>{result.armB.p90.toFixed(1)}%</strong>
              </p>
            </div>
          </div>

          {/* Hypothesis Test Statistics Strip */}
          <div
            className="ciq-tabular"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))",
              gap: 10,
              marginTop: 12,
            }}
          >
            <div className="ciq-tile" style={{ padding: "0.75rem" }}>
              <div className="ciq-note" style={{ fontSize: "0.72rem" }}>
                Delta (B - A)
              </div>
              <div style={{ fontWeight: 800, fontSize: "0.98rem", marginTop: 4 }}>
                {result.diffMean >= 0 ? "+" : ""}
                {result.diffMean.toFixed(2)}%
              </div>
            </div>
            <div className="ciq-tile" style={{ padding: "0.75rem" }}>
              <div className="ciq-note" style={{ fontSize: "0.72rem" }}>
                95% CI on Delta
              </div>
              <div style={{ fontWeight: 800, fontSize: "0.92rem", marginTop: 4 }}>
                [{result.ci95Low.toFixed(2)}%, {result.ci95High.toFixed(2)}%]
              </div>
            </div>
            <div className="ciq-tile" style={{ padding: "0.75rem" }}>
              <div className="ciq-note" style={{ fontSize: "0.72rem" }}>
                Welch t / p-value
              </div>
              <div style={{ fontWeight: 800, fontSize: "0.92rem", marginTop: 4 }}>
                t={result.welchT.toFixed(2)} (p {formatPVal(result.pValue)})
              </div>
            </div>
            <div className="ciq-tile" style={{ padding: "0.75rem" }}>
              <div className="ciq-note" style={{ fontSize: "0.72rem" }}>
                Effect Size (Cohen d)
              </div>
              <div style={{ fontWeight: 800, fontSize: "0.98rem", marginTop: 4 }}>
                {result.cohenD.toFixed(2)}
              </div>
            </div>
            <div className="ciq-tile" style={{ padding: "0.75rem" }}>
              <div className="ciq-note" style={{ fontSize: "0.72rem" }}>
                B Beats A Win Rate
              </div>
              <div style={{ fontWeight: 800, fontSize: "0.98rem", marginTop: 4 }}>
                {result.winRatePct.toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="ciq-dual-notice" style={{ marginTop: 12 }}>
            <strong>Hypothesis Verdict:</strong> {result.verdict} All trials run deterministically
            offline with seed <code>{seed}</code>; exporting the standalone Python script reproduces
            these exact trial draws without external libraries.
          </div>

          {/* Export Buttons */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
            <button type="button" className="ciq-btn-primary" onClick={downloadPython}>
              <span>Download Standalone Python Script (.py)</span>
            </button>
            <button type="button" className="ciq-btn-outline" onClick={copyPython}>
              <span>{copiedPy ? "Copied Python Script ✓" : "Copy Python Script"}</span>
            </button>
            <button type="button" className="ciq-btn-outline" onClick={downloadCsv}>
              <span>Export Full A/B Trial Log (.csv)</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}