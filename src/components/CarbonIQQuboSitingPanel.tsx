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
    .map(([k, v]) => k.replace("ECG_", "") + ": " + String(v.loadKw) + "/" + String(v.capKw) + " kW")
    .join(" - ");

  const anyOverloaded = Object.values(solution.feederLoads).some((f) => f.overloaded);

  const handleExport = () => {
    downloadJson("accra-ev-station-siting.json", {
      schema: "carboniq.station-siting.v1",
      target_stations_K: targetK,
      feeder_cap_kw: feederCapKw,
      equity_weight: equityWeight,
      selected_pattern: solution.bitstring,
      objective_score: Number(solution.energy.toFixed(3)),
      selected_stations: solution.selectedSites,
      feeder_loads: solution.feederLoads,
    });
  };

  return (
    <section
      id="ciq-q-energic-siting"
      aria-labelledby="ciq-siting-heading"
      style={{
        maxWidth: 1120,
        margin: "20px auto",
        padding: 24,
        background: "var(--apple-surface)",
        border: "1px solid var(--apple-border)",
        borderRadius: 18,
        boxShadow: "var(--apple-shadow-sm)",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 16,
          paddingBottom: 16,
          borderBottom: "1px solid var(--apple-border)",
        }}
      >
        <div style={{ maxWidth: 720 }}>
          <span
            style={{
              display: "inline-block",
              fontSize: 11,
              fontWeight: 600,
              color: "var(--apple-accent)",
              background: "var(--apple-accent-soft)",
              padding: "3px 10px",
              borderRadius: 999,
            }}
          >
            Station &amp; Feeder Capacity Planner
          </span>
          <h2
            id="ciq-siting-heading"
            style={{
              fontSize: "1.25rem",
              fontWeight: 600,
              color: "var(--apple-ink)",
              margin: "8px 0 4px",
              letterSpacing: "-0.02em",
            }}
          >
            Public EV Charging &amp; Swap Hub Siting (Greater Accra)
          </h2>
          <p style={{ fontSize: "0.88rem", color: "var(--apple-ink-2)", margin: 0, lineHeight: 1.5 }}>
            Evaluates candidate charging and battery-swap locations against feeder headroom limits and corridor coverage weights.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          style={{
            padding: "9px 16px",
            borderRadius: 10,
            border: "none",
            background: "var(--apple-ink)",
            color: "var(--apple-bg)",
            fontSize: "0.84rem",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Export Plan (.json)
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 16,
          marginTop: 18,
        }}
      >
        <label style={{ display: "flex", flexDirection: "column", gap: 8, padding: 14, borderRadius: 12, background: "var(--apple-surface-2)", fontSize: "0.82rem", fontWeight: 500, color: "var(--apple-ink)" }}>
          <span>Stations to Deploy (K = {targetK})</span>
          <input type="range" min={2} max={6} step={1} value={targetK} onChange={(e) => setTargetK(Number(e.target.value))} />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: 8, padding: 14, borderRadius: 12, background: "var(--apple-surface-2)", fontSize: "0.82rem", fontWeight: 500, color: "var(--apple-ink)" }}>
          <span>Feeder Headroom Cap ({feederCapKw} kW/feeder)</span>
          <input type="range" min={120} max={260} step={10} value={feederCapKw} onChange={(e) => setFeederCapKw(Number(e.target.value))} />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: 8, padding: 14, borderRadius: 12, background: "var(--apple-surface-2)", fontSize: "0.82rem", fontWeight: 500, color: "var(--apple-ink)" }}>
          <span>Corridor Equity Weight ({equityWeight.toFixed(2)})</span>
          <input type="range" min={0.1} max={1.4} step={0.05} value={equityWeight} onChange={(e) => setEquityWeight(Number(e.target.value))} />
        </label>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 14,
          marginTop: 16,
        }}
      >
        <div style={{ padding: 16, borderRadius: 14, background: "var(--apple-surface-2)", border: "1px solid var(--apple-border)" }}>
          <div style={{ fontSize: "0.75rem", color: "var(--apple-ink-3)" }}>Selection Pattern</div>
          <div className="ciq-mono" style={{ fontSize: "1.1rem", fontWeight: 600, marginTop: 4 }}>{solution.bitstring}</div>
          <div style={{ fontSize: "0.76rem", color: "var(--apple-ink-2)", marginTop: 4 }}>Score {solution.energy.toFixed(2)} across {solution.evaluatedStates} candidates</div>
        </div>

        <div style={{ padding: 16, borderRadius: 14, background: "var(--apple-surface-2)", border: "1px solid var(--apple-border)" }}>
          <div style={{ fontSize: "0.75rem", color: "var(--apple-ink-3)" }}>Selected Hubs &amp; Peak Draw</div>
          <div className="ciq-mono" style={{ fontSize: "1.1rem", fontWeight: 600, marginTop: 4 }}>{solution.selectedSites.length} Hubs - {solution.totalPowerKw} kW</div>
          <div style={{ fontSize: "0.76rem", color: "var(--apple-ink-2)", marginTop: 4 }}>Demand covered: {solution.totalDemandCovered}</div>
        </div>

        <div style={{ padding: 16, borderRadius: 14, background: "var(--apple-surface-2)", border: "1px solid var(--apple-border)" }}>
          <div style={{ fontSize: "0.75rem", color: "var(--apple-ink-3)" }}>Feeder Capacity Status</div>
          <div style={{ fontSize: "1.05rem", fontWeight: 600, color: anyOverloaded ? "var(--apple-warn)" : "var(--apple-accent)", marginTop: 4 }}>{anyOverloaded ? "Headroom Upgrade Needed" : "Within Feeder Limits"}</div>
          <div style={{ fontSize: "0.75rem", color: "var(--apple-ink-2)", marginTop: 4 }}>{feederSummary}</div>
        </div>
      </div>

      <div style={{ overflowX: "auto", marginTop: 18, border: "1px solid var(--apple-border)", borderRadius: 14 }}>
        <table>
          <thead>
            <tr>
              <th>Node</th>
              <th>Candidate Location</th>
              <th>Feeder</th>
              <th>Rating &amp; Connectors</th>
              <th>Demand / Equity</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {SITING_CANDIDATES.map((s) => {
              const picked = solution.selectedIds.includes(s.id);
              return (
                <tr key={s.id}>
                  <td className="ciq-mono">#{s.id}</td>
                  <td>
                    <div style={{ fontWeight: 600, color: "var(--apple-ink)" }}>{s.name}</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--apple-ink-2)" }}>{s.anchorType} - {s.corridor}</div>
                  </td>
                  <td className="ciq-mono" style={{ fontSize: "0.8rem" }}>{s.feeder.replace("ECG_", "")}</td>
                  <td style={{ fontSize: "0.82rem" }}>{s.powerKw} kW - {s.plugSpec}</td>
                  <td className="ciq-mono" style={{ fontSize: "0.82rem" }}>{s.demandScore} / {s.equityScore}</td>
                  <td>
                    <span style={{ display: "inline-block", padding: "3px 10px", borderRadius: 999, fontSize: "0.76rem", fontWeight: 600, background: picked ? "var(--apple-accent-soft)" : "var(--apple-surface-2)", color: picked ? "var(--apple-accent)" : "var(--apple-ink-3)" }}>
                      {picked ? "Selected" : "Deferred"}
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
