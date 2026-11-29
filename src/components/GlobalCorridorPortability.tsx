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
  theme: "EU" | "GHANA" | "TRANSIT";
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
    theme: "EU",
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
    theme: "TRANSIT",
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
    theme: "TRANSIT",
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
    theme: "GHANA",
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
  const isEu = active.theme === "EU";

  return (
    <section
      className={
        isEu
          ? "rounded-xl border border-[#B8CBE8] bg-white p-5 text-[#122621] dark:border-[#24437A] dark:bg-[#0D1626] dark:text-[#EAF1FB]"
          : "rounded-xl border border-[#D6E3DC] bg-white p-5 text-[#122621] dark:border-[#254A3E] dark:bg-[#0F1E1A] dark:text-[#EAF5F0]"
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D6E3DC] pb-3.5 dark:border-white/15">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={
                isEu
                  ? "inline-flex items-center gap-1.5 rounded-full bg-[#003399] px-2.5 py-0.5 text-xs font-semibold text-[#FFCC00]"
                  : "inline-flex items-center gap-1.5 rounded-full bg-[#193B33] px-2.5 py-0.5 text-xs font-semibold text-[#AEEDCB]"
              }
            >
              Portable Zero-Custody PQC Identity · EU 🇪🇺 · UK · Flight · Ghana 🇬🇭
            </span>
            <span className="rounded-full border border-[#D6E3DC] px-2 py-0.5 text-[11px] font-medium text-[#4A635C] dark:border-white/20 dark:text-[#B9CCE0]">
              Demo Preview
            </span>
          </div>
          <h2 className="mt-2 text-lg font-semibold text-[#003399] dark:text-white">
            Cross-Corridor Transit, Flight &amp; Provenance Switcher
          </h2>
        </div>
        <div
          className={
            isEu
              ? "rounded-lg border border-[#FFCC00] bg-[#003399] px-3 py-1.5 text-xs font-semibold text-[#FFCC00] ciq-tabular"
              : "rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] px-3 py-1.5 text-xs font-semibold text-[#193B33] dark:border-[#2C5A4B] dark:bg-[#142D26] dark:text-[#AEEDCB] ciq-tabular"
          }
        >
          Active: {active.label}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {(Object.keys(CORRIDORS) as CorridorKey[]).map((key) => {
          const item = CORRIDORS[key];
          const selected = key === activeKey;
          const euBtn = key === "EU_CBAM";
          return (
            <button
              key={key}
              type="button"
              onClick={() => selectCorridor(key)}
              className={
                selected
                  ? euBtn
                    ? "rounded-md bg-[#003399] px-3 py-1.5 text-xs font-semibold text-[#FFCC00] ring-1 ring-[#FFCC00]"
                    : "rounded-md bg-[#193B33] px-3 py-1.5 text-xs font-semibold text-white"
                  : "rounded-md border border-[#B8CBE8] bg-white px-3 py-1.5 text-xs font-medium text-[#122621] hover:bg-[#EEF3FA] dark:border-white/15 dark:bg-white/5 dark:text-[#DCE7FA] dark:hover:bg-white/10"
              }
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3 ciq-tabular">
        <div
          className={
            isEu
              ? "rounded-lg border border-[#B8CBE8] bg-[#EEF3FA] p-3.5 dark:border-[#264785] dark:bg-[#11203B]"
              : "rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] p-3.5 dark:border-[#254A3E] dark:bg-[#132923]"
          }
        >
          <div className="text-xs text-[#4A635C] dark:text-[#9EB6D4]">Jurisdiction &amp; Unit</div>
          <div className="mt-1 text-sm font-semibold text-[#003399] dark:text-white">{active.jurisdiction}</div>
          <div className="mt-0.5 text-xs font-medium text-[#306D52] dark:text-[#FFCC00]">{active.currency}</div>
        </div>
        <div
          className={
            isEu
              ? "rounded-lg border border-[#B8CBE8] bg-[#EEF3FA] p-3.5 dark:border-[#264785] dark:bg-[#11203B]"
              : "rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] p-3.5 dark:border-[#254A3E] dark:bg-[#132923]"
          }
        >
          <div className="text-xs text-[#4A635C] dark:text-[#9EB6D4]">Sample Activity / Mass</div>
          <div className="mt-1 text-sm font-semibold text-[#003399] dark:text-white">{active.sampleFareOrMass}</div>
          <div className="mt-0.5 text-xs text-[#122621] dark:text-[#DCE7FA]">{active.co2eDeltaKg}</div>
        </div>
        <div
          className={
            isEu
              ? "rounded-lg border border-[#B8CBE8] bg-[#EEF3FA] p-3.5 dark:border-[#264785] dark:bg-[#11203B]"
              : "rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] p-3.5 dark:border-[#254A3E] dark:bg-[#132923]"
          }
        >
          <div className="text-xs text-[#4A635C] dark:text-[#9EB6D4]">Ledger Lane &amp; Boundary</div>
          <div className="mt-1 text-sm font-semibold text-[#003399] dark:text-white">{active.streamLane}</div>
          <div className="mt-0.5 text-xs text-[#4A635C] dark:text-[#B4C6DE]">{active.regulatoryNote}</div>
        </div>
      </div>
    </section>
  );
}
