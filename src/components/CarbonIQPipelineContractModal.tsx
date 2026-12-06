"use client";

import React, { useEffect, useState } from "react";

type SpecTab = "promises" | "formats" | "models" | "passes";

interface EvalRunRecord {
  id: string;
  timestamp: string;
  fileType: "CSV_EMISSIONS" | "CSV_AIR" | "QUBO_JSON";
  fileName: string;
  summary: string;
}

const PASSES_KEY = "ciq_free_eval_passes_v1";
const RUNLOG_KEY = "ciq_free_eval_runlog_v1";
const MAX_FREE_PASSES = 10;

const SAMPLE_EMISSIONS_CSV = `event_id,timestamp_utc,corridor,stream_type,material_or_mode,quantity,unit,emission_factor_kgco2e,gate_confirmed,hub_verified
CIQ-ACC-001,2026-12-06T08:15:00Z,ACCRA_MADINA_BSF,CBAM_SCRAP_METAL,Secondary Aluminium Scrap,420.5,kg,0.52,true,true
CIQ-ACC-002,2026-12-06T09:00:00Z,ACCRA_N4_EV,GREEN_TRANSIT,SmartTransyt Electric Trotro,18.4,km,0.00,true,true
CIQ-ACC-003,2026-12-06T10:30:00Z,ACCRA_EAST_LEGON,DOMESTIC_PLASTIC_PACKAGING,Rinsed PET Bottles,85.0,kg,1.45,true,false
`;

const SAMPLE_AIR_CSV = `timestamp_utc,zone_code,pm25_raw_ugm3,rh_pct,temp_c,ref_pm25_ugm3
2026-12-06T07:00:00Z,OKPONGLO_N4,68.4,86.0,27.8,54.9
2026-12-06T08:00:00Z,HAATSO_BYPASS,21.2,84.5,28.4,16.8
2026-12-06T09:00:00Z,UG_LEGON,38.9,82.0,29.1,31.4
`;

const SAMPLE_QUBO_JSON = JSON.stringify(
  {
    problem_name: "Accra_4Edge_Green_Bypass_Starter",
    variables: ["x0_madina_okponglo", "x1_okponglo_hub", "x2_madina_haatso", "x3_haatso_hub"],
    linear: { "0": 28.41, "1": 22.905, "2": 6.12, "3": 11.466 },
    quadratic: { "0,2": 18.0, "1,3": 18.0, "0,1": -14.0, "2,3": -14.0 },
    lambda_penalty: 12.0,
    notes: "Minimize E(x) = sum_i Q_ii x_i + sum_{i<j} Q_ij x_i x_j over x_i in {0, 1}.",
  },
  null,
  2
);

function downloadFile(name: string, content: string, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function solveExactSmallQubo(
  n: number,
  linear: Record<string, number>,
  quadratic: Record<string, number>
): { bestBits: string; bestEnergy: number } {
  const total = 1 << n;
  let bestMask = 0;
  let bestE = Number.POSITIVE_INFINITY;
  for (let mask = 0; mask < total; mask++) {
    let e = 0;
    for (const [k, w] of Object.entries(linear)) {
      const idx = Number(k);
      if ((mask >> idx) & 1) e += Number(w) || 0;
    }
    for (const [pair, w] of Object.entries(quadratic)) {
      const [a, b] = pair.split(",").map(Number);
      if (((mask >> a) & 1) && ((mask >> b) & 1)) e += Number(w) || 0;
    }
    if (e < bestE) {
      bestE = e;
      bestMask = mask;
    }
  }
  const bits = Array.from({ length: n }, (_, i) => ((bestMask >> i) & 1).toString()).join("");
  return { bestBits: bits, bestEnergy: bestE };
}

export default function CarbonIQPipelineContractModal() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<SpecTab>("promises");
  const [passesLeft, setPassesLeft] = useState<number>(MAX_FREE_PASSES);
  const [runLog, setRunLog] = useState<EvalRunRecord[]>([]);
  const [validationMsg, setValidationMsg] = useState<{
    status: "idle" | "ok" | "error";
    title: string;
    details: string;
    resultJson?: string;
  }>({ status: "idle", title: "", details: "" });

  useEffect(() => {
    try {
      const savedPasses = window.localStorage.getItem(PASSES_KEY);
      if (savedPasses !== null) {
        const parsed = Number(savedPasses);
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= MAX_FREE_PASSES) {
          setPassesLeft(parsed);
        }
      }
      const savedLog = window.localStorage.getItem(RUNLOG_KEY);
      if (savedLog) {
        const parsedLog = JSON.parse(savedLog);
        if (Array.isArray(parsedLog)) setRunLog(parsedLog.slice(0, 12));
      }
    } catch {
      // Ignore storage restrictions
    }

    const onOpen = (ev: Event) => {
      const detail = (ev as CustomEvent<{ tab?: SpecTab }>).detail;
      if (detail?.tab) setTab(detail.tab);
      setOpen(true);
    };
    const onEsc = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    window.addEventListener("ciq-open-specs-modal", onOpen);
    window.addEventListener("keydown", onEsc);
    return () => {
      window.removeEventListener("ciq-open-specs-modal", onOpen);
      window.removeEventListener("keydown", onEsc);
    };
  }, []);

  const recordFreePassRun = (
    fileType: EvalRunRecord["fileType"],
    fileName: string,
    summary: string
  ) => {
    const nextPasses = Math.max(0, passesLeft - 1);
    const entry: EvalRunRecord = {
      id: `EVAL-${Date.now().toString(36).toUpperCase()}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC",
      fileType,
      fileName,
      summary,
    };
    const nextLog = [entry, ...runLog].slice(0, 12);
    setPassesLeft(nextPasses);
    setRunLog(nextLog);
    try {
      window.localStorage.setItem(PASSES_KEY, String(nextPasses));
      window.localStorage.setItem(RUNLOG_KEY, JSON.stringify(nextLog));
    } catch {
      // Ignore storage restrictions
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (passesLeft <= 0) {
      setValidationMsg({
        status: "error",
        title: "0 / 10 Free Evaluation Passes Remaining",
        details:
          "You have used all 10 local evaluation passes. Built-in demo runs and exported MIT Python / Colab scripts remain free forever, or you can unlock an institutional pass.",
      });
      return;
    }

    const text = await file.text();
    const lowerName = file.name.toLowerCase();

    // Case A: QUBO JSON
    if (lowerName.endsWith(".json")) {
      try {
        const parsed = JSON.parse(text);
        if (!Array.isArray(parsed.variables) || typeof parsed.linear !== "object") {
          setValidationMsg({
            status: "error",
            title: "Invalid QUBO JSON Schema",
            details:
              'Required keys: "variables" (array of variable names), "linear" (object {"0": weight}), and optional "quadratic" (object {"0,1": coupling}). Download the sample QUBO .json to inspect an exact valid file.',
          });
          return;
        }
        const n = parsed.variables.length;
        if (n < 1 || n > 14) {
          setValidationMsg({
            status: "error",
            title: `Exact Browser Solver Limit: Found ${n} variables`,
            details:
              "This instant schema validator solves exact 2^N ground states for 1–14 variables in-browser. For 15–100+ variables, use the Research Lab annealing engine or export to Colab/D-Wave.",
          });
          return;
        }
        const solved = solveExactSmallQubo(n, parsed.linear || {}, parsed.quadratic || {});
        const summary = `Solved ${n}-variable QUBO |x*>=|${solved.bestBits}>, E*=${solved.bestEnergy.toFixed(4)}`;
        recordFreePassRun("QUBO_JSON", file.name, summary);
        setValidationMsg({
          status: "ok",
          title: `Valid QUBO JSON · 1 Free Pass Used (${passesLeft - 1}/${MAX_FREE_PASSES} left)`,
          details: `${summary}. Exact enumeration checked all ${1 << n} binary states offline in your browser.`,
          resultJson: JSON.stringify(
            {
              file: file.name,
              problem: parsed.problem_name || "Custom QUBO",
              variables: parsed.variables,
              optimal_bitstring: solved.bestBits,
              ground_state_energy: Number(solved.bestEnergy.toFixed(6)),
              states_evaluated: 1 << n,
            },
            null,
            2
          ),
        });
      } catch {
        setValidationMsg({
          status: "error",
          title: "JSON Parse Error",
          details: "Could not parse the uploaded .json file. Verify valid JSON syntax with double-quoted keys.",
        });
      }
      return;
    }

    // Case B: CSV (Emissions/CBAM or Air Quality)
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) {
      setValidationMsg({
        status: "error",
        title: "CSV File Too Short",
        details: "Provide at least 1 header row and 1 data row.",
      });
      return;
    }

    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const isEmissions =
      headers.includes("stream_type") &&
      headers.includes("quantity") &&
      headers.includes("emission_factor_kgco2e");
    const isAir = headers.includes("pm25_raw_ugm3") && headers.includes("rh_pct");

    if (!isEmissions && !isAir) {
      setValidationMsg({
        status: "error",
        title: "Unrecognized CSV Column Headers",
        details: `Detected headers: [${headers.join(", ")}]. Expected either Emissions CSV (stream_type, quantity, emission_factor_kgco2e, gate_confirmed, hub_verified) or Air Sensor CSV (pm25_raw_ugm3, rh_pct). Download a template below.`,
      });
      return;
    }

    if (isEmissions) {
      const idxQty = headers.indexOf("quantity");
      const idxEf = headers.indexOf("emission_factor_kgco2e");
      const idxGate = headers.indexOf("gate_confirmed");
      const idxHub = headers.indexOf("hub_verified");
      let totalKgCo2 = 0;
      let verifiedRows = 0;
      const rows = lines.length - 1;

      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",").map((c) => c.trim());
        const qty = Number(cols[idxQty]) || 0;
        const ef = Number(cols[idxEf]) || 0;
        totalKgCo2 += qty * ef;
        const gateOk = idxGate >= 0 ? cols[idxGate]?.toLowerCase() === "true" : false;
        const hubOk = idxHub >= 0 ? cols[idxHub]?.toLowerCase() === "true" : false;
        if (gateOk && hubOk) verifiedRows++;
      }

      const summary = `${rows} rows audited · Total ${(totalKgCo2 / 1000).toFixed(4)} tCO2e · ${verifiedRows}/${rows} passed two-stage lock`;
      recordFreePassRun("CSV_EMISSIONS", file.name, summary);
      setValidationMsg({
        status: "ok",
        title: `Valid Emissions/CBAM CSV · 1 Free Pass Used (${passesLeft - 1}/${MAX_FREE_PASSES} left)`,
        details: `${summary}. Audited 100% offline in your browser with zero server upload.`,
        resultJson: JSON.stringify(
          {
            file: file.name,
            rows_audited: rows,
            two_stage_verified_rows: verifiedRows,
            total_kg_co2e: Number(totalKgCo2.toFixed(3)),
            total_tonnes_co2e: Number((totalKgCo2 / 1000).toFixed(5)),
          },
          null,
          2
        ),
      });
      return;
    }

    // Air Quality Calibration CSV
    const idxPm = headers.indexOf("pm25_raw_ugm3");
    const idxRh = headers.indexOf("rh_pct");
    let rawSum = 0;
    let calSum = 0;
    const rows = lines.length - 1;
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c) => c.trim());
      const pm = Number(cols[idxPm]) || 0;
      const rh = Math.min(95, Math.max(40, Number(cols[idxRh]) || 75));
      const bias = 1 + 0.34 * Math.pow(Math.max(0, rh - 65) / 30, 1.8);
      rawSum += pm;
      calSum += pm / bias;
    }
    const summary = `${rows} sensor readings · Raw mean ${(rawSum / rows).toFixed(2)} µg/m³ → RH-corrected ${(calSum / rows).toFixed(2)} µg/m³`;
    recordFreePassRun("CSV_AIR", file.name, summary);
    setValidationMsg({
      status: "ok",
      title: `Valid Air Sensor CSV · 1 Free Pass Used (${passesLeft - 1}/${MAX_FREE_PASSES} left)`,
      details: `${summary}. Computed offline using CarbonIQ coastal hygroscopic calibration.`,
      resultJson: JSON.stringify(
        {
          file: file.name,
          readings: rows,
          mean_raw_pm25_ugm3: Number((rawSum / rows).toFixed(3)),
          mean_rh_calibrated_pm25_ugm3: Number((calSum / rows).toFixed(3)),
        },
        null,
        2
      ),
    });
  };

  if (!open) return null;

  return (
    <div
      className="ciq-specs-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="CarbonIQ Claims, File Formats, Algorithms and 10 Free Passes"
      onClick={() => setOpen(false)}
    >
      <div className="ciq-specs-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ciq-specs-header">
          <div>
            <h2 className="ciq-specs-title">CarbonIQ Verification Contract, File Formats &amp; Models</h2>
            <p className="ciq-specs-sub">
              Clear claims, exact input schemas, verifiable outputs, and{" "}
              <strong>
                {passesLeft} / {MAX_FREE_PASSES} Free Evaluation Passes
              </strong>{" "}
              for testing your own files offline.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="ciq-specs-close"
            aria-label="Close specifications modal"
          >
            ✕ Close
          </button>
        </div>

        <div className="ciq-specs-tabs" role="tablist">
          {(
            [
              ["promises", "1. What This App Promises"],
              ["formats", "2. CSV & QUBO Formats + Validator"],
              ["models", "3. Algorithms & Deliverables"],
              ["passes", `4. Free Passes (${passesLeft}/${MAX_FREE_PASSES})`],
            ] as [SpecTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              data-active={tab === id ? "true" : "false"}
              onClick={() => setTab(id)}
              className="ciq-specs-tab-btn"
            >
              {label}
            </button>
          ))}
        </div>

        <div className="ciq-specs-body">
          {tab === "promises" && (
            <div className="ciq-specs-section">
              <p>
                Every stakeholder in the CarbonIQ pipeline—citizens, waste hubs, CBAM exporters, and
                researchers—should know <strong>exactly</strong> what this app computes live vs. where
                external verification or external hardware begins:
              </p>
              <table className="ciq-specs-table">
                <thead>
                  <tr>
                    <th>Stakeholder</th>
                    <th>What CarbonIQ Promises &amp; Delivers Live</th>
                    <th>Explicit Boundary (No Hidden Claims)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Citizens &amp; Commuters</strong></td>
                    <td>3D Earth/Accra corridor view, 4-model weather, and 1-click access to EcoCycle (/scan) + 17 Ghana green-tech links.</td>
                    <td>Built-in city readings are calibrated GAMA baseline models until paired with live local sensor hardware.</td>
                  </tr>
                  <tr>
                    <td><strong>Collectors &amp; Waste Hubs</strong></td>
                    <td>Separates CBAM scrap metals from domestic plastics/organics and enforces two-stage gate + weighbridge verification math.</td>
                    <td>Static browser sessions store state locally; production hub locks run on authenticated role-gated Supabase RLS.</td>
                  </tr>
                  <tr>
                    <td><strong>Exporters &amp; Regulators</strong></td>
                    <td>100% client-side CSV CO2e auditing, two-stage compliance checks, and clean print/PDF dossiers aligned to EU Reg. 2023/956.</td>
                    <td>Pre-verifier audit preparation only—does not legally replace an EU-accredited CBAM verifier.</td>
                  </tr>
                  <tr>
                    <td><strong>Researchers</strong></td>
                    <td>10 free custom-file evaluation passes, exact 2^N QUBO (N≤14), SA/VNA/Monte Carlo offline solvers, plus OpenQASM 3.0 &amp; Python exports.</td>
                    <td>Browser does not run physical qubits; QPU execution runs externally via exported .qasm / FQkit / Qiskit / Colab files.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {tab === "formats" && (
            <div className="ciq-specs-section">
              <div className="ciq-specs-grid-3">
                <div className="ciq-specs-card">
                  <h3>A. Emissions / CBAM .csv</h3>
                  <p>Required headers (comma-separated, UTF-8):</p>
                  <code className="ciq-specs-code">
                    event_id, timestamp_utc, corridor, stream_type, material_or_mode, quantity, unit,
                    emission_factor_kgco2e, gate_confirmed, hub_verified
                  </code>
                  <button
                    type="button"
                    className="ciq-specs-btn"
                    onClick={() => downloadFile("carboniq-emissions-template.csv", SAMPLE_EMISSIONS_CSV, "text/csv")}
                  >
                    Download Sample .csv
                  </button>
                </div>

                <div className="ciq-specs-card">
                  <h3>B. Air Sensor Calibration .csv</h3>
                  <p>Required headers for coastal RH drift correction:</p>
                  <code className="ciq-specs-code">
                    timestamp_utc, zone_code, pm25_raw_ugm3, rh_pct, temp_c, ref_pm25_ugm3
                  </code>
                  <button
                    type="button"
                    className="ciq-specs-btn"
                    onClick={() => downloadFile("carboniq-air-calibration-template.csv", SAMPLE_AIR_CSV, "text/csv")}
                  >
                    Download Sensor .csv
                  </button>
                </div>

                <div className="ciq-specs-card">
                  <h3>C. QUBO Matrix .json</h3>
                  <p>Required keys for Quadratic Unconstrained Binary Optimization:</p>
                  <code className="ciq-specs-code">
                    {`{ "problem_name", "variables": [...], "linear": {"0": w_i}, "quadratic": {"0,1": w_ij}, "lambda_penalty": 12.0 }`}
                  </code>
                  <button
                    type="button"
                    className="ciq-specs-btn"
                    onClick={() => downloadFile("carboniq-qubo-template.json", SAMPLE_QUBO_JSON, "application/json")}
                  >
                    Download Sample QUBO .json
                  </button>
                </div>
              </div>

              <div className="ciq-specs-validator">
                <div>
                  <h3>Test Your Own .csv or QUBO .json Now ({passesLeft}/{MAX_FREE_PASSES} Free Passes Left)</h3>
                  <p className="ciq-specs-sub">
                    Runs 100% locally in your browser. Invalid schemas are flagged cleanly without
                    spending a pass; valid custom runs return an instant verifiable JSON receipt.
                  </p>
                </div>
                <label className="ciq-specs-upload-btn">
                  <span>Upload .csv or .json to Validate &amp; Run</span>
                  <input type="file" accept=".csv,.json,text/csv,application/json" onChange={handleFileUpload} hidden />
                </label>
              </div>

              {validationMsg.status !== "idle" && (
                <div className={`ciq-specs-result ciq-specs-result-${validationMsg.status}`}>
                  <strong>{validationMsg.title}</strong>
                  <p>{validationMsg.details}</p>
                  {validationMsg.resultJson && (
                    <>
                      <pre className="ciq-specs-pre">{validationMsg.resultJson}</pre>
                      <button
                        type="button"
                        className="ciq-specs-btn"
                        onClick={() =>
                          downloadFile("carboniq-eval-output.json", validationMsg.resultJson || "{}", "application/json")
                        }
                      >
                        Download Verified Result (.json)
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {tab === "models" && (
            <div className="ciq-specs-section">
              <p>
                Every algorithm inside CarbonIQ and standalone <strong>CarbonIQ-Research</strong> has a
                fixed mathematical input and a concrete, inspectable output:
              </p>
              <table className="ciq-specs-table">
                <thead>
                  <tr>
                    <th>Model / Algorithm</th>
                    <th>What It Expects (Input)</th>
                    <th>What It Solves</th>
                    <th>Exact Output You Receive</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>QUBO (Quadratic Unconstrained Binary Optimization)</strong></td>
                    <td>Binary decision graph / <code>.json</code> linear weights Q_ii, couplings Q_ij, and penalty λ₁.</td>
                    <td>min xᵀQx over x ∈ &#123;0,1&#125;ⁿ (exact 2ⁿ search for N≤14; SA/VCA for N≥30).</td>
                    <td>Optimal bitstring |x*⟩, ground energy E*, constraint residual ‖Ax*−b‖₂, plus OpenQASM 3.0 (.qasm), FQkit (.py), and D-Wave BQM (.json).</td>
                  </tr>
                  <tr>
                    <td><strong>Antithetic Welford Monte Carlo</strong></td>
                    <td>Sensor <code>.csv</code> or GAMA PM2.5 baselines, noise σ, coastal RH %, draw count N, PRNG seed.</td>
                    <td>Variance-reduced stochastic sampling with online Welford mean/variance &amp; RH bias correction.</td>
                    <td>Mean reduction %, 95% CI (O(N⁻¹/²)), P10/P50/P90 percentiles, SVG convergence plot, downloadable .csv and NumPy .py script.</td>
                  </tr>
                  <tr>
                    <td><strong>Parallel Tempering MCMC (PT-MCMC)</strong></td>
                    <td>QUBO energy table, sweep count, and geometric inverse-temperature ladder β₁…β₆.</td>
                    <td>Coupled thermal replicas with Metropolis adjacent-replica swaps to escape local minima.</td>
                    <td>Per-replica ⟨E⟩_β, heat capacity Cv(β), swap acceptance rate %, and ground-state hitting probability.</td>
                  </tr>
                  <tr>
                    <td><strong>30-Qubit VPP Binary VCA vs. SA</strong></td>
                    <td>5 flexible EV/cold-chain clusters × 6 time slots (30 binary vars) + grid CO2 intensity.</td>
                    <td>Variational Classical Annealing (factorized softmax policy) benchmarked against Simulated Annealing.</td>
                    <td>20:00 GMT peak-shaving %, daily kg CO2 avoided, 3-series load bar chart, and reproducible PyTorch/Python benchmark.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {tab === "passes" && (
            <div className="ciq-specs-section">
              <div className="ciq-specs-card">
                <h3>Your Evaluation Allowance: {passesLeft} / {MAX_FREE_PASSES} Free Passes Remaining</h3>
                <p>
                  Every researcher and evaluator starts with <strong>10 free custom-file passes</strong>{" "}
                  stored locally in this browser—no signup, no credit card, and no hidden data collection.
                </p>
                <ul className="ciq-specs-list">
                  <li><strong>Always Unlimited &amp; Free (0 passes):</strong> Built-in Accra benchmarks, template downloads, schema error checks, 3D globe, weather, and MIT Python/Colab scripts.</li>
                  <li><strong>Uses 1 Evaluation Pass:</strong> Running and generating a verified output receipt on your own uploaded custom <code>.csv</code> or QUBO <code>.json</code> dataset.</li>
                  <li><strong>Need More Runs?</strong> Export any model directly to our free MIT Google Colab GPU notebook or unlock an Institutional Pass in the workspace.</li>
                </ul>
              </div>

              {runLog.length > 0 ? (
                <table className="ciq-specs-table">
                  <thead>
                    <tr>
                      <th>Pass ID</th>
                      <th>Timestamp</th>
                      <th>Format</th>
                      <th>File</th>
                      <th>Verified Output</th>
                    </tr>
                  </thead>
                  <tbody>
                    {runLog.map((r) => (
                      <tr key={r.id}>
                        <td><code>{r.id}</code></td>
                        <td>{r.timestamp}</td>
                        <td>{r.fileType}</td>
                        <td>{r.fileName}</td>
                        <td>{r.summary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="ciq-specs-sub">
                  No custom evaluation passes used yet. Switch to <strong>2. CSV &amp; QUBO Formats + Validator</strong> to download a sample file and run your first pass.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
