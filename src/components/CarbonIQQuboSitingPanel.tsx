"use client";

import React, { useMemo, useState } from "react";
import { SITING_CANDIDATES, solveQEnergicSiting } from "../lib/accraOperationsData";
import { useOpsI18n } from "@/lib/i18nOps";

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
  const { dir, t } = useOpsI18n();
  const [targetK, setTargetK] = useState(4);
  const [feederCapKw, setFeederCapKw] = useState(180);
  const [equityWeight, setEquityWeight] = useState(0.65);

  const solution = useMemo(
    () => solveQEnergicSiting(targetK, feederCapKw, equityWeight),
    [targetK, feederCapKw, equityWeight]
  );

  const feederSummary = Object.entries(solution.feederLoads)
    .map(([k, v]) => `${k.replace("ECG_", "")}: ${String(v.loadKw)}/${String(v.capKw)} kW`)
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
      dir={dir}
      className="ciq-siting-root"
      aria-labelledby="ciq-siting-heading"
      style={{
        maxWidth: 1120,
        margin: "20px auto",
        padding: "clamp(14px, 3vw, 24px)",
        background: "var(--apple-surface)",
        border: "1px solid var(--apple-border)",
        borderRadius: 18,
        boxShadow: "var(--apple-shadow-sm)",
        boxSizing: "border-box",
        overflowX: "clip",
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
        <div style={{ maxWidth: 720, minWidth: 0 }}>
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
            {t.sitingBadge}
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
            {t.sitingTitle}
          </h2>
          <p
            style={{
              fontSize: "0.88rem",
              color: "var(--apple-ink-2)",
              margin: 0,
              lineHeight: 1.5,
            }}
          >
            {t.sitingSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          style={{
            minHeight: 44,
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
          {t.sitingExportBtn}
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
          gap: 14,
          marginTop: 18,
        }}
      >
        <label
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            padding: 14,
            borderRadius: 12,
            background: "var(--apple-surface-2)",
            fontSize: "0.82rem",
            fontWeight: 500,
            color: "var(--apple-ink)",
          }}
        >
          <span className="ciq-tabular">
            {t.sitingStationsLabel} (K = {targetK})
          </span>
          <input
            type="range"
            min={2}
            max={6}
            step={1}
            value={targetK}
            onChange={(e) => setTargetK(Number(e.target.value))}
          />
        </label>

        <label
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            padding: 14,
            borderRadius: 12,
            background: "var(--apple-surface-2)",
            fontSize: "0.82rem",
            fontWeight: 500,
            color: "var(--apple-ink)",
          }}
        >
          <span className="ciq-tabular">
            {t.sitingFeederCapLabel} ({feederCapKw} {t.sitingFeederUnit})
          </span>
          <input
            type="range"
            min={120}
            max={260}
            step={10}
            value={feederCapKw}
            onChange={(e) => setFeederCapKw(Number(e.target.value))}
          />
        </label>

        <label
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            padding: 14,
            borderRadius: 12,
            background: "var(--apple-surface-2)",
            fontSize: "0.82rem",
            fontWeight: 500,
            color: "var(--apple-ink)",
          }}
        >
          <span className="ciq-tabular">
            {t.sitingEquityLabel} ({equityWeight.toFixed(2)})
          </span>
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

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
          gap: 14,
          marginTop: 16,
        }}
      >
        <div
          style={{
            padding: 16,
            borderRadius: 14,
            background: "var(--apple-surface-2)",
            border: "1px solid var(--apple-border)",
          }}
        >
          <div style={{ fontSize: "0.75rem", color: "var(--apple-ink-3)" }}>
            {t.sitingPatternTitle}
          </div>
          <div className="ciq-mono" style={{ fontSize: "1.1rem", fontWeight: 600, marginTop: 4 }}>
            {solution.bitstring}
          </div>
          <div style={{ fontSize: "0.76rem", color: "var(--apple-ink-2)", marginTop: 4 }}>
            {t.sitingScoreWord} {solution.energy.toFixed(2)} {t.sitingAcrossWord}{" "}
            {solution.evaluatedStates} {t.sitingCandidatesWord}
          </div>
        </div>

        <div
          style={{
            padding: 16,
            borderRadius: 14,
            background: "var(--apple-surface-2)",
            border: "1px solid var(--apple-border)",
          }}
        >
          <div style={{ fontSize: "0.75rem", color: "var(--apple-ink-3)" }}>
            {t.sitingHubsTitle}
          </div>
          <div className="ciq-mono" style={{ fontSize: "1.1rem", fontWeight: 600, marginTop: 4 }}>
            {solution.selectedSites.length} {t.sitingHubsWord} - {solution.totalPowerKw} kW
          </div>
          <div style={{ fontSize: "0.76rem", color: "var(--apple-ink-2)", marginTop: 4 }}>
            {t.sitingDemandCovered}: {solution.totalDemandCovered}
          </div>
        </div>

        <div
          style={{
            padding: 16,
            borderRadius: 14,
            background: "var(--apple-surface-2)",
            border: "1px solid var(--apple-border)",
          }}
        >
          <div style={{ fontSize: "0.75rem", color: "var(--apple-ink-3)" }}>
            {t.sitingFeederStatusTitle}
          </div>
          <div
            style={{
              fontSize: "1.05rem",
              fontWeight: 600,
              color: anyOverloaded ? "var(--apple-warn)" : "var(--apple-accent)",
              marginTop: 4,
            }}
          >
            {anyOverloaded ? t.sitingUpgradeNeeded : t.sitingWithinLimits}
          </div>
          <div
            style={{
              fontSize: "0.75rem",
              color: "var(--apple-ink-2)",
              marginTop: 4,
              overflowWrap: "anywhere",
            }}
          >
            {feederSummary}
          </div>
        </div>
      </div>

      <div
        style={{
          overflowX: "auto",
          WebkitOverflowScrolling: "touch",
          marginTop: 18,
          border: "1px solid var(--apple-border)",
          borderRadius: 14,
        }}
      >
        <table>
          <thead>
            <tr>
              <th>{t.sitingColNode}</th>
              <th>{t.sitingColLocation}</th>
              <th>{t.sitingColFeeder}</th>
              <th>{t.sitingColRating}</th>
              <th>{t.sitingColDemandEquity}</th>
              <th>{t.sitingColStatus}</th>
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
                    <div style={{ fontSize: "0.78rem", color: "var(--apple-ink-2)" }}>
                      {s.anchorType} - {s.corridor}
                    </div>
                  </td>
                  <td className="ciq-mono" style={{ fontSize: "0.8rem" }}>
                    {s.feeder.replace("ECG_", "")}
                  </td>
                  <td style={{ fontSize: "0.82rem" }}>
                    {s.powerKw} kW - {s.plugSpec}
                  </td>
                  <td className="ciq-mono" style={{ fontSize: "0.82rem" }}>
                    {s.demandScore} / {s.equityScore}
                  </td>
                  <td>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "3px 10px",
                        borderRadius: 999,
                        fontSize: "0.76rem",
                        fontWeight: 600,
                        background: picked ? "var(--apple-accent-soft)" : "var(--apple-surface-2)",
                        color: picked ? "var(--apple-accent)" : "var(--apple-ink-3)",
                      }}
                    >
                      {picked ? t.sitingStatusSelected : t.sitingStatusDeferred}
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
