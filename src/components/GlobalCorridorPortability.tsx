"use client";

import React, { useState } from "react";
import { useLabI18n } from "../lib/i18nLab";

type CorridorKey = "EU_CBAM" | "OYSTER_UK" | "FLIGHT_GLOBAL" | "ACCRA_GH";

export default function GlobalCorridorPortability() {
  const { lt, dir } = useLabI18n();
  const [activeKey, setActiveKey] = useState<CorridorKey>("EU_CBAM");

  const corridors: Record<
    CorridorKey,
    {
      label: string;
      jurisdiction: string;
      currency: string;
      sample: string;
      delta: string;
      lane: string;
      note: string;
    }
  > = {
    EU_CBAM: {
      label: lt.corCbamLabel,
      jurisdiction: "EU / UK Trade Corridor",
      currency: "EUR / GBP",
      sample: "1,420.5 kg secondary metal batch",
      delta: lt.cbamLocked,
      lane: lt.corCbamLane,
      note: lt.corCbamNote,
    },
    OYSTER_UK: {
      label: lt.corOysterLabel,
      jurisdiction: "United Kingdom (London)",
      currency: "GBP",
      sample: "GBP 3.40 tap-in / tap-out",
      delta: "-1.82 kg CO2e vs. car",
      lane: lt.corOysterLane,
      note: lt.corOysterNote,
    },
    FLIGHT_GLOBAL: {
      label: lt.corFlightLabel,
      jurisdiction: "International Aviation Corridor",
      currency: "GBP / EUR / GHS / USD",
      sample: "4,920 km leg (Economy)",
      delta: "+442.80 kg CO2e flight leg",
      lane: lt.corFlightLane,
      note: lt.corFlightNote,
    },
    ACCRA_GH: {
      label: lt.corAccraLabel,
      jurisdiction: "Accra / GPS & Rail",
      currency: "GHS",
      sample: "GHS 14.50 transit - 18.4 kg",
      delta: "-3.15 kg CO2e modal shift",
      lane: lt.corAccraLane,
      note: lt.corAccraNote,
    },
  };

  const active = corridors[activeKey];

  return (
    <section
      dir={dir}
      data-ciq-corridor-switcher="true"
      style={{
        background: "var(--apple-surface)",
        color: "var(--apple-ink)",
        border: "1px solid var(--apple-border)",
        borderRadius: 18,
        padding: 20,
        marginBottom: 16,
      }}
    >
      <div
        style={{
          borderBottom: "1px solid var(--apple-border)",
          paddingBottom: 14,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div style={{ maxWidth: 740 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <span
              style={{
                background: "var(--apple-accent-soft)",
                color: "var(--apple-accent)",
                borderRadius: 999,
                padding: "3px 10px",
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              {lt.corBadge}
            </span>
          </div>

          <h2 className="mt-2 text-lg font-semibold" style={{ color: "var(--apple-ink)" }}>
            {lt.corTitle}
          </h2>
          <p
            style={{ color: "var(--apple-ink-2)", marginTop: 4 }}
            className="text-xs leading-relaxed"
          >
            {lt.corGuideNote}
          </p>
        </div>

        <div
          style={{
            background: "var(--apple-surface-2)",
            border: "1px solid var(--apple-border)",
            borderRadius: 10,
            padding: "8px 12px",
            fontSize: 12,
          }}
        >
          <span style={{ color: "var(--apple-ink-2)", fontWeight: 500 }}>
            {lt.corActiveLabel}:{" "}
          </span>
          <strong style={{ color: "var(--apple-ink)" }}>{active.label}</strong>
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
        {(Object.keys(corridors) as CorridorKey[]).map((key) => {
          const item = corridors[key];
          const selected = key === activeKey;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveKey(key)}
              style={{
                background: selected ? "var(--apple-ink)" : "var(--apple-surface-2)",
                color: selected ? "var(--apple-bg)" : "var(--apple-ink)",
                border: "1px solid var(--apple-border)",
                borderRadius: 999,
                padding: "6px 14px",
                fontSize: 12.5,
                fontWeight: selected ? 600 : 500,
                cursor: "pointer",
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 14,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 10,
        }}
      >
        <div style={{ background: "var(--apple-surface-2)", borderRadius: 12, padding: 12 }}>
          <div style={{ fontSize: 11, color: "var(--apple-ink-3)" }}>Jurisdiction</div>
          <div style={{ fontSize: 13, fontWeight: 600, marginTop: 3 }}>{active.jurisdiction}</div>
        </div>
        <div style={{ background: "var(--apple-surface-2)", borderRadius: 12, padding: 12 }}>
          <div style={{ fontSize: 11, color: "var(--apple-ink-3)" }}>Currency</div>
          <div style={{ fontSize: 13, fontWeight: 600, marginTop: 3 }}>{active.currency}</div>
        </div>
        <div style={{ background: "var(--apple-surface-2)", borderRadius: 12, padding: 12 }}>
          <div style={{ fontSize: 11, color: "var(--apple-ink-3)" }}>Sample Input</div>
          <div className="ciq-mono" style={{ fontSize: 12.5, fontWeight: 600, marginTop: 3 }}>{active.sample}</div>
        </div>
        <div style={{ background: "var(--apple-surface-2)", borderRadius: 12, padding: 12 }}>
          <div style={{ fontSize: 11, color: "var(--apple-ink-3)" }}>Delta</div>
          <div className="ciq-mono" style={{ fontSize: 12.5, fontWeight: 600, color: "var(--apple-accent)", marginTop: 3 }}>{active.delta}</div>
        </div>
      </div>

      <p style={{ marginTop: 12, fontSize: 12.5, color: "var(--apple-ink-2)", lineHeight: 1.5 }}>
        <strong style={{ color: "var(--apple-ink)" }}>{active.lane}:</strong> {active.note}
      </p>
    </section>
  );
}