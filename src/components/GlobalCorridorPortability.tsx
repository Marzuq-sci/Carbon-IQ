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
      jurisdiction: "EU / UK Single Market Trade",
      currency: "EUR (€) / GBP (£)",
      sample: "1,420.5 kg secondary metal batch",
      delta: lt.cbamLocked,
      lane: lt.corCbamLane,
      note: lt.corCbamNote,
    },
    OYSTER_UK: {
      label: lt.corOysterLabel,
      jurisdiction: "United Kingdom (London)",
      currency: "GBP (£)",
      sample: "£3.40 tap-in / tap-out",
      delta: "-1.82 kg CO2e saved vs. car",
      lane: lt.corOysterLane,
      note: lt.corOysterNote,
    },
    FLIGHT_GLOBAL: {
      label: lt.corFlightLabel,
      jurisdiction: "International Aviation Corridor",
      currency: "Multi-Currency (GBP / EUR / GHS / USD)",
      sample: "4,920 km leg (Economy)",
      delta: "+442.80 kg CO2e flight leg",
      lane: lt.corFlightLane,
      note: lt.corFlightNote,
    },
    ACCRA_GH: {
      label: lt.corAccraLabel,
      jurisdiction: "Accra / GhanaPostGPS & Rail",
      currency: "GHS (₵)",
      sample: "₵14.50 rail/transit · 18.4 kg",
      delta: "-3.15 kg CO2e modal & recovery",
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
        background: "var(--ciq-surface, #ffffff)",
        color: "var(--ciq-ink, #111418)",
        border: "1px solid var(--ciq-border, #dfe2e6)",
        borderRadius: 10,
        padding: 20,
        marginBottom: 16,
      }}
    >
      <div
        style={{
          borderBottom: "1px solid var(--ciq-border, #dfe2e6)",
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
                background: "var(--ciq-accent-soft)",
                color: "var(--ciq-accent, #0f4c3a)",
                border: "1px solid var(--ciq-border, #dfe2e6)",
                borderRadius: 999,
                padding: "2px 10px",
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              {lt.corBadge}
            </span>
            <span
              style={{
                background: "rgba(217, 119, 6, 0.12)",
                color: "#b45309",
                borderRadius: 999,
                padding: "2px 8px",
                fontSize: 10,
                fontWeight: 700,
                fontFamily: "monospace",
              }}
            >
              Demo Preview
            </span>
          </div>

          <h2 className="mt-2 text-lg font-bold">{lt.corTitle}</h2>
          <p
            style={{ color: "var(--ciq-muted, #555c68)", marginTop: 4 }}
            className="text-xs leading-relaxed"
          >
            {lt.corGuideNote}
          </p>
        </div>

        <div
          style={{
            background: "var(--ciq-surface-alt, #f0f1ee)",
            border: "1px solid var(--ciq-border, #dfe2e6)",
            borderRadius: 7,
            padding: "7px 12px",
            fontSize: 11.5,
          }}
        >
          <span style={{ color: "var(--ciq-muted, #555c68)", fontWeight: 600 }}>
            {lt.corActiveLabel}:{" "}
          </span>
          <strong>{active.label}</strong>
        </div>
      </div>

      {/* Properly Spaced Corridor Buttons */}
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
                background: selected
                  ? "var(--ciq-btn-primary, #0f4c3a)"
                  : "var(--ciq-surface-alt, #f0f1ee)",
                color: selected ? "#ffffff" : "var(--ciq-ink, #111418)",
                border: selected
                  ? "1px solid var(--ciq-btn-primary, #0f4c3a)"
                  : "1px solid var(--ciq-border, #dfe2e6)",
                borderRadius: 7,
                padding: "7px 13px",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* 3-Column Structured Telemetry Grid */}
      <div
        className="mt-4 grid gap-3 sm:grid-cols-3"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        <div
          style={{
            background: "var(--ciq-bg, #f6f6f4)",
            border: "1px solid var(--ciq-border, #dfe2e6)",
            borderRadius: 8,
            padding: 14,
          }}
        >
          <div
            style={{ color: "var(--ciq-muted, #555c68)" }}
            className="font-mono text-[10.5px] font-semibold uppercase"
          >
            {lt.corJurisdictionLabel}
          </div>
          <div className="mt-1 text-sm font-bold">{active.jurisdiction}</div>
          <div
            style={{ color: "var(--ciq-accent, #0f4c3a)" }}
            className="mt-0.5 font-mono text-xs font-semibold"
          >
            {active.currency}
          </div>
        </div>

        <div
          style={{
            background: "var(--ciq-bg, #f6f6f4)",
            border: "1px solid var(--ciq-border, #dfe2e6)",
            borderRadius: 8,
            padding: 14,
          }}
        >
          <div
            style={{ color: "var(--ciq-muted, #555c68)" }}
            className="font-mono text-[10.5px] font-semibold uppercase"
          >
            {lt.corActivityLabel}
          </div>
          <div className="mt-1 text-sm font-bold">{active.sample}</div>
          <div
            style={{ color: "var(--ciq-signal, #166534)" }}
            className="mt-0.5 font-mono text-xs font-semibold"
          >
            {active.delta}
          </div>
        </div>

        <div
          style={{
            background: "var(--ciq-bg, #f6f6f4)",
            border: "1px solid var(--ciq-border, #dfe2e6)",
            borderRadius: 8,
            padding: 14,
          }}
        >
          <div
            style={{ color: "var(--ciq-muted, #555c68)" }}
            className="font-mono text-[10.5px] font-semibold uppercase"
          >
            {lt.corBoundaryLabel}
          </div>
          <div className="mt-1 text-sm font-bold">{active.lane}</div>
          <div
            style={{ color: "var(--ciq-muted, #555c68)" }}
            className="mt-0.5 text-xs leading-relaxed"
          >
            {active.note}
          </div>
        </div>
      </div>
    </section>
  );
}
