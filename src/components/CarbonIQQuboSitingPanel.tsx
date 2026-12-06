"use client";

import React, { useMemo, useState } from "react";
import { SITING_CANDIDATES, solveQEnergicSiting } from "../lib/accraOperationsData";

function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2) + "\n"], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function CarbonIQQuboSitingPanel() {
  const [targetK, setTargetK] = useState(4);
  const [feederCapKw, setFeederCapKw] = useState(180);
  const [equityWeight, setEquityWeight] = useState(0.65);

  const solution = useMemo(
    () => solveQEnergicSiting(targetK, feederCapKw, equityWeight),
    [targetK, feederCapKw, equityWeight]
  );

  const feederSummary = Object.entries(solution.feederLoads)
    .map(([k, v]) => k.replace("ECG_", "") + ": " + String(v.loadKw) + "/" + String(v.capKw) + "kW")
    .join(" | ");

  const anyOverloaded = Object.values(solution.feederLoads).some((f) => f.overloaded);

  const handleExport = () => {
    downloadJson("accra-q-energic-ev-siting.json", {
      schema: "carboniq.q-energic-siting.v1",
      reference_doi: "10.1145/3795101.3814703",
      target_stations_K: targetK,
      ecg_feeder_cap_kw: feederCapKw,
      equity_weight: equityWeight,
      exact_ground_state_bitstring: solution.bitstring,
      energy: Number(solution.energy.toFixed(3)),
      selected_stations: solution.selectedSites,
      feeder_loads: solution.feederLoads,
    });
  };

  return (
    <section
      id="ciq-q-energic-siting"
      className="ciq-grand-wrap"
      aria-labelledby="ciq-siting-heading"
    >
      <div className="ciq-grand-between">
        <div>
          <span className="ciq-grand-kicker">Q-Energic Microgrid Adaptation | ACM GECCO 2026 (10.1145/3795101.3814703)</span>
          <h2 id="ciq-siting-heading" className="ciq-grand-title">
            Strategic Public EV Station &amp; Swap Hub Siting QUBO (Greater Accra)
          </h2>
          <p className="ciq-grand-muted">
            Places state-backed EV charging and battery-swap hubs across Accra forecourts and transit
            terminals using exact 2^8 = 256 binary optimization subject to ECG feeder headroom limits.
          </p>
        </div>
        <button type="button" onClick={handleExport} className="ciq-grand-btn ciq-gbtn-primary">
          Export Siting QUBO (.json)
        </button>
      </div>

      <div className="ciq-grand-row">
        <label className="ciq-grand-field">
          Stations to Deploy (K = {targetK})
          <input
            type="range"
            min={2}
            max={6}
            step={1}
            value={targetK}
            onChange={(e) => setTargetK(Number(e.target.value))}
          />
        </label>
        <label className="ciq-grand-field">
          ECG Feeder Headroom Cap ({feederCapKw} kW/feeder)
          <input
            type="range"
            min={120}
            max={260}
            step={10}
            value={feederCapKw}
            onChange={(e) => setFeederCapKw(Number(e.target.value))}
          />
        </label>
        <label className="ciq-grand-field">
          Corridor Equity Weight ({equityWeight.toFixed(2)})
          <input
            type="range"
            min={0.1}
            max={1.4}
            step={0.05}
            value={equityWeight}
            onChange={(e) => setEquityWeight(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="ciq-grand-grid-3">
        <div className="ciq-grand-box">
          <span className="ciq-grand-small">Exact 2^8 Ground State |x*&gt;</span>
          <div className="ciq-grand-kpi">|{solution.bitstring}&gt;</div>
          <span className="ciq-grand-small">
            H* = {solution.energy.toFixed(2)} ({solution.evaluatedStates} states)
          </span>
        </div>
        <div className="ciq-grand-box">
          <span className="ciq-grand-small">Selected Stations &amp; Peak Draw</span>
          <div className="ciq-grand-kpi">{solution.selectedSites.length} Hubs | {solution.totalPowerKw} kW</div>
          <span className="ciq-grand-small">Demand covered: {solution.totalDemandCovered}</span>
        </div>
        <div className="ciq-grand-box">
          <span className="ciq-grand-small">ECG Feeder Compliance</span>
          <div className="ciq-grand-kpi">{anyOverloaded ? "Upgrade Flagged" : "All Feeders Safe"}</div>
          <span className="ciq-grand-small">{feederSummary}</span>
        </div>
      </div>

      <div className="ciq-grand-table-wrap">
        <table className="ciq-grand-table">
          <thead>
            <tr>
              <th>Qubit</th>
              <th>Candidate Forecourt / Transit Anchor</th>
              <th>ECG Feeder</th>
              <th>Power &amp; Plugs</th>
              <th>Demand / Equity</th>
              <th>Decision</th>
            </tr>
          </thead>
          <tbody>
            {SITING_CANDIDATES.map((s) => {
              const picked = solution.selectedIds.includes(s.id);
              return (
                <tr key={s.id}>
                  <td><code>x[{s.id}]</code></td>
                  <td>
                    <strong>{s.name}</strong>
                    <div className="ciq-grand-small">{s.anchorType} | {s.corridor}</div>
                  </td>
                  <td>{s.feeder.replace("ECG_", "")}</td>
                  <td>{s.powerKw} kW | {s.plugSpec}</td>
                  <td>{s.demandScore} / {s.equityScore}</td>
                  <td>
                    <span className={picked ? "ciq-grand-badge ciq-gb-ok" : "ciq-grand-badge ciq-gb-warn"}>
                      {picked ? "BUILD (1)" : "Defer (0)"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
