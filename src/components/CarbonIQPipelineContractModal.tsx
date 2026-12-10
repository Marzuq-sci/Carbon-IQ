"use client";

import React, { useEffect, useState } from "react";
import { useWave2I18n } from "@/lib/i18nWave2";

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
  const { dir, t } = useWave2I18n();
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
        title: t.specNoPassesTitle,
        details: t.specNoPassesBody,
      });
      return;
    }

    const text = await file.text();
    const lowerName = file.name.toLowerCase();

    if (lowerName.endsWith(".json")) {
      try {
        const parsed = JSON.parse(text);
        if (!Array.isArray(parsed.variables) || typeof parsed.linear !== "object") {
          setValidationMsg({
            status: "error",
            title: t.specInvalidJsonTitle,
            details: t.specInvalidJsonBody,
          });
          return;
        }
        const n = parsed.variables.length;
        if (n < 1 || n > 14) {
          setValidationMsg({
            status: "error",
            title: `Exact Browser Solver Limit: N = ${n} (max 14)`,
            details: t.specSt4Del,
          });
          return;
        }
        const solved = solveExactSmallQubo(n, parsed.linear || {}, parsed.quadratic || {});
        const summary = `N=${n} QUBO |x*>=|${solved.bestBits}>, E*=${solved.bestEnergy.toFixed(4)}`;
        recordFreePassRun("QUBO_JSON", file.name, summary);
        setValidationMsg({
          status: "ok",
          title: `${t.specValidPassLabel} (${passesLeft - 1}/${MAX_FREE_PASSES})`,
          details: `${summary} (${1 << n} states)`,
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
          title: t.specParseErrTitle,
          details: t.specParseErrBody,
        });
      }
      return;
    }

    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) {
      setValidationMsg({
        status: "error",
        title: t.specCsvShortTitle,
        details: t.specCsvShortBody,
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
        title: t.specBadHeadersTitle,
        details: `[${headers.join(", ")}]`,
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

      const summary = `${rows} rows \u00B7 ${(totalKgCo2 / 1000).toFixed(4)} tCO2e \u00B7 ${verifiedRows}/${rows} locked`;
      recordFreePassRun("CSV_EMISSIONS", file.name, summary);
      setValidationMsg({
        status: "ok",
        title: `${t.specValidPassLabel} (${passesLeft - 1}/${MAX_FREE_PASSES})`,
        details: summary,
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
    const summary = `${rows} readings \u00B7 ${(rawSum / rows).toFixed(2)} \u00B5g/m\u00B3 \u2192 ${(calSum / rows).toFixed(2)} \u00B5g/m\u00B3`;
    recordFreePassRun("CSV_AIR", file.name, summary);
    setValidationMsg({
      status: "ok",
      title: `${t.specValidPassLabel} (${passesLeft - 1}/${MAX_FREE_PASSES})`,
      details: summary,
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
      dir={dir}
      className="ciq-specs-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t.specAria}
      onClick={() => setOpen(false)}
    >
      <div className="ciq-specs-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ciq-specs-header">
          <div>
            <h2 className="ciq-specs-title">{t.specTitle}</h2>
            <p className="ciq-specs-sub">
              {t.specSubPrefix}{" "}
              <strong>
                {passesLeft} / {MAX_FREE_PASSES} {t.specFreePassesWord}
              </strong>{" "}
              {t.specSubSuffix}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="ciq-specs-close"
            aria-label={t.specCloseAria}
          >
            {"\u2715"} {t.specCloseBtn}
          </button>
        </div>

        <div className="ciq-specs-tabs" role="tablist">
          {(
            [
              ["promises", t.specTab1],
              ["formats", t.specTab2],
              ["models", t.specTab3],
              ["passes", `${t.specTab4Prefix} (${passesLeft}/${MAX_FREE_PASSES})`],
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
              <p>{t.specPromLead}</p>
              <table className="ciq-specs-table">
                <thead>
                  <tr>
                    <th>{t.specColStakeholder}</th>
                    <th>{t.specColDelivers}</th>
                    <th>{t.specColBoundary}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>{t.specSt1Name}</strong></td>
                    <td>{t.specSt1Del}</td>
                    <td>{t.specSt1Bnd}</td>
                  </tr>
                  <tr>
                    <td><strong>{t.specSt2Name}</strong></td>
                    <td>{t.specSt2Del}</td>
                    <td>{t.specSt2Bnd}</td>
                  </tr>
                  <tr>
                    <td><strong>{t.specSt3Name}</strong></td>
                    <td>{t.specSt3Del}</td>
                    <td>{t.specSt3Bnd}</td>
                  </tr>
                  <tr>
                    <td><strong>{t.specSt4Name}</strong></td>
                    <td>{t.specSt4Del}</td>
                    <td>{t.specSt4Bnd}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {tab === "formats" && (
            <div className="ciq-specs-section">
              <div className="ciq-specs-grid-3">
                <div className="ciq-specs-card">
                  <h3>{t.specFmt1Title}</h3>
                  <p>{t.specFmt1Desc}</p>
                  <code className="ciq-specs-code">
                    event_id, timestamp_utc, corridor, stream_type, material_or_mode, quantity, unit,
                    emission_factor_kgco2e, gate_confirmed, hub_verified
                  </code>
                  <button
                    type="button"
                    className="ciq-specs-btn"
                    onClick={() =>
                      downloadFile("carboniq-emissions-template.csv", SAMPLE_EMISSIONS_CSV, "text/csv")
                    }
                  >
                    {t.specFmt1Btn}
                  </button>
                </div>

                <div className="ciq-specs-card">
                  <h3>{t.specFmt2Title}</h3>
                  <p>{t.specFmt2Desc}</p>
                  <code className="ciq-specs-code">
                    timestamp_utc, zone_code, pm25_raw_ugm3, rh_pct, temp_c, ref_pm25_ugm3
                  </code>
                  <button
                    type="button"
                    className="ciq-specs-btn"
                    onClick={() =>
                      downloadFile("carboniq-air-calibration-template.csv", SAMPLE_AIR_CSV, "text/csv")
                    }
                  >
                    {t.specFmt2Btn}
                  </button>
                </div>

                <div className="ciq-specs-card">
                  <h3>{t.specFmt3Title}</h3>
                  <p>{t.specFmt3Desc}</p>
                  <code className="ciq-specs-code">
                    {`{ "problem_name", "variables": [...], "linear": {"0": w_i}, "quadratic": {"0,1": w_ij}, "lambda_penalty": 12.0 }`}
                  </code>
                  <button
                    type="button"
                    className="ciq-specs-btn"
                    onClick={() =>
                      downloadFile("carboniq-qubo-template.json", SAMPLE_QUBO_JSON, "application/json")
                    }
                  >
                    {t.specFmt3Btn}
                  </button>
                </div>
              </div>

              <div className="ciq-specs-validator">
                <div>
                  <h3>
                    {t.specValTitle} ({passesLeft}/{MAX_FREE_PASSES} {t.specValPassesLeft})
                  </h3>
                  <p className="ciq-specs-sub">{t.specValSub}</p>
                </div>
                <label className="ciq-specs-upload-btn">
                  <span>{t.specUploadBtn}</span>
                  <input
                    type="file"
                    accept=".csv,.json,text/csv,application/json"
                    onChange={handleFileUpload}
                    hidden
                  />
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
                          downloadFile(
                            "carboniq-eval-output.json",
                            validationMsg.resultJson || "{}",
                            "application/json"
                          )
                        }
                      >
                        {t.specDownloadResultBtn}
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {tab === "models" && (
            <div className="ciq-specs-section">
              <p>{t.specModLead}</p>
              <table className="ciq-specs-table">
                <thead>
                  <tr>
                    <th>{t.specModCol1}</th>
                    <th>{t.specModCol2}</th>
                    <th>{t.specModCol3}</th>
                    <th>{t.specModCol4}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>QUBO (Quadratic Unconstrained Binary Optimization)</strong></td>
                    <td><code>.json</code> Q_ii, Q_ij, {"\u03BB"}1</td>
                    <td>min x^T Q x, x in &#123;0,1&#125;^n (exact N{"\u2264"}14; SA/VCA N{"\u2265"}30)</td>
                    <td>|x*{"\u27E9"}, E*, ||Ax*-b||_2, OpenQASM 3.0 (.qasm), FQkit (.py), D-Wave BQM (.json)</td>
                  </tr>
                  <tr>
                    <td><strong>Antithetic Welford Monte Carlo</strong></td>
                    <td>Sensor <code>.csv</code>, GAMA PM2.5, {"\u03C3"}, RH %, N, seed</td>
                    <td>Variance-reduced Welford mean/variance &amp; RH bias correction</td>
                    <td>Mean %, 95% CI (O(N^-1/2)), P10/P50/P90, SVG plot, .csv &amp; NumPy .py</td>
                  </tr>
                  <tr>
                    <td><strong>Parallel Tempering MCMC (PT-MCMC)</strong></td>
                    <td>QUBO energy table, sweeps, ladder {"\u03B2"}1..{"\u03B2"}6</td>
                    <td>Coupled thermal replicas with Metropolis swaps</td>
                    <td>&lt;E&gt;_beta, Cv(beta), swap rate %, ground-state hitting probability</td>
                  </tr>
                  <tr>
                    <td><strong>30-Qubit VPP Binary VCA vs. SA</strong></td>
                    <td>5 clusters x 6 slots (30 binary vars) + grid CO2</td>
                    <td>Variational Classical Annealing vs. Simulated Annealing</td>
                    <td>20:00 GMT peak-shaving %, kg CO2 avoided, 3-series chart &amp; PyTorch script</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {tab === "passes" && (
            <div className="ciq-specs-section">
              <div className="ciq-specs-card">
                <h3>
                  {t.specPassHeading}: {passesLeft} / {MAX_FREE_PASSES} {t.specFreePassesWord}
                </h3>
                <p>{t.specPassIntro}</p>
                <ul className="ciq-specs-list">
                  <li>{t.specPassBullet1}</li>
                  <li>{t.specPassBullet2}</li>
                  <li>{t.specPassBullet3}</li>
                </ul>
              </div>

              {runLog.length > 0 ? (
                <table className="ciq-specs-table">
                  <thead>
                    <tr>
                      <th>{t.specLogColId}</th>
                      <th>{t.specLogColTime}</th>
                      <th>{t.specLogColFmt}</th>
                      <th>{t.specLogColFile}</th>
                      <th>{t.specLogColOut}</th>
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
                <p className="ciq-specs-sub">{t.specNoRunsYet}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
