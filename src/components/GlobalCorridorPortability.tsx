"use client";

import React, { useEffect, useState } from "react";

type CorridorKey = "EU_CBAM" | "OYSTER_UK" | "FLIGHT_GLOBAL" | "ACCRA_GH";

interface CorridorSpec {
  key: CorridorKey;
  label: string;
  jurisdiction: string;
  currency: string;
  sampleFareOrMass: string;
  co2eDeltaKg: string;
  streamLane: string;
  regulatoryNote: string;
}

const STORAGE_KEY = "carboniq_active_corridor_v1";

const CORRIDORS: Record<CorridorKey, CorridorSpec> = {
  EU_CBAM: {
    key: "EU_CBAM",
    label: "★ EU CBAM Corridor 🇪🇺",
    jurisdiction: "EU Single Market (Finland / Slovakia)",
    currency: "EUR (€)",
    sampleFareOrMass: "1,420.5 kg secondary metal batch",
    co2eDeltaKg: "Gate + Hub Weighbridge Locked",
    streamLane: "EU CBAM Metal Scope (Iron/Steel/Aluminium)",
    regulatoryNote: "Structured chain-of-custody record for accredited verifier review; excludes local waste.",
  },
  OYSTER_UK: {
    key: "OYSTER_UK",
    label: "London Oyster / TfL",
    jurisdiction: "United Kingdom (London)",
    currency: "GBP (£)",
    sampleFareOrMass: "£3.40 tap-in / tap-out",
    co2eDeltaKg: "-1.82 kg CO2e saved vs. car",
    streamLane: "Local Urban Transit Stream (Non-CBAM)",
    regulatoryNote: "Logged to portable PQC identity without exposing raw journey history.",
  },
  FLIGHT_GLOBAL: {
    key: "FLIGHT_GLOBAL",
    label: "Flight (LHR ↔ ACC / EU)",
    jurisdiction: "International Aviation Corridor",
    currency: "Multi-Currency (GBP / EUR / GHS)",
    sampleFareOrMass: "4,920 km leg (Economy)",
    co2eDeltaKg: "+442.80 kg CO2e flight leg",
    streamLane: "Cross-Border Aviation Telemetry (Separate Ledger)",
    regulatoryNote: "Tracked as distinct aviation emissions—never merged with urban transit or CBAM goods.",
  },
  ACCRA_GH: {
    key: "ACCRA_GH",
    label: "Accra & Ghana Rail 🇬🇭",
    jurisdiction: "Accra / GhanaPostGPS & Rail",
    currency: "GHS (₵)",
    sampleFareOrMass: "₵14.50 rail/transit · 18.4 kg",
    co2eDeltaKg: "-3.15 kg CO2e modal & recovery",
    streamLane: "Ghana Civic, Rail, Packaging & PM2.5 Stream",
    regulatoryNote: "Offline-first queue with MoMo/Bank PQC envelope export and local plastic/air context.",
  },
};

export default function GlobalCorridorPortability() {
  const [activeKey, setActiveKey] = useState<CorridorKey>("EU_CBAM");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as CorridorKey | null;
      if (saved && CORRIDORS[saved]) setActiveKey(saved);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const selectCorridor = (key: CorridorKey) => {
    setActiveKey(key);
    try {
      window.localStorage.setItem(STORAGE_KEY, key);
    } catch {
      // Ignore storage restrictions
    }
  };

  const active = CORRIDORS[activeKey];

  return (
    <section className="rounded-xl border border-[#C5D5EC] bg-white p-5 text-[#0B1B36] dark:border-[#1E3A6E] dark:bg-[#091326] dark:text-[#EAF1FB]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C5D5EC] pb-3.5 dark:border-[#1E3A6E]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#003399] px-2.5 py-0.5 text-xs font-semibold text-[#FFCC00]">
              ★ Portable Zero-Custody PQC Identity · EU 🇪🇺 · UK · Flight · Ghana 🇬🇭
            </span>
            <span className="rounded-full border border-[#C5D5EC] px-2 py-0.5 text-[11px] font-medium text-[#475A78] dark:border-[#274A8A] dark:text-[#B9CCE0]">
              Demo Preview
            </span>
          </div>
          <h2 className="mt-2 text-lg font-semibold text-[#003399] dark:text-white">
            Cross-Corridor Transit, Flight &amp; Provenance Switcher
          </h2>
        </div>
        <div className="rounded-lg border border-[#FFCC00] bg-[#003399] px-3 py-1.5 text-xs font-semibold text-[#FFCC00] ciq-tabular">
          Active: {active.label}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {(Object.keys(CORRIDORS) as CorridorKey[]).map((key) => {
          const item = CORRIDORS[key];
          const selected = key === activeKey;
          return (
            <button
              key={key}
              type="button"
              onClick={() => selectCorridor(key)}
              className={
                selected
                  ? "rounded-md bg-[#003399] px-3 py-1.5 text-xs font-semibold text-[#FFCC00] ring-1 ring-[#FFCC00]"
                  : "rounded-md border border-[#C5D5EC] bg-[#F2F6FC] px-3 py-1.5 text-xs font-medium text-[#003399] hover:bg-[#E6EEF9] dark:border-[#24437A] dark:bg-[#10203E] dark:text-[#DCE7FA] dark:hover:bg-[#172C54]"
              }
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3 ciq-tabular">
        <div className="rounded-lg border border-[#C5D5EC] bg-[#F2F6FC] p-3.5 dark:border-[#24437A] dark:bg-[#0F1F3D]">
          <div className="text-xs text-[#475A78] dark:text-[#9EB6D4]">Jurisdiction &amp; Unit</div>
          <div className="mt-1 text-sm font-semibold text-[#003399] dark:text-white">{active.jurisdiction}</div>
          <div className="mt-0.5 text-xs font-medium text-[#0044B8] dark:text-[#FFCC00]">{active.currency}</div>
        </div>
        <div className="rounded-lg border border-[#C5D5EC] bg-[#F2F6FC] p-3.5 dark:border-[#24437A] dark:bg-[#0F1F3D]">
          <div className="text-xs text-[#475A78] dark:text-[#9EB6D4]">Sample Activity / Mass</div>
          <div className="mt-1 text-sm font-semibold text-[#003399] dark:text-white">{active.sampleFareOrMass}</div>
          <div className="mt-0.5 text-xs text-[#0B1B36] dark:text-[#DCE7FA]">{active.co2eDeltaKg}</div>
        </div>
        <div className="rounded-lg border border-[#C5D5EC] bg-[#F2F6FC] p-3.5 dark:border-[#24437A] dark:bg-[#0F1F3D]">
          <div className="text-xs text-[#475A78] dark:text-[#9EB6D4]">Ledger Lane &amp; Boundary</div>
          <div className="mt-1 text-sm font-semibold text-[#003399] dark:text-white">{active.streamLane}</div>
          <div className="mt-0.5 text-xs text-[#475A78] dark:text-[#B4C6DE]">{active.regulatoryNote}</div>
        </div>
      </div>
    </section>
  );
}
