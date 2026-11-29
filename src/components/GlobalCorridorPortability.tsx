"use client";

import React, { useState } from "react";

type CorridorKey = "OYSTER_UK" | "FLIGHT_GLOBAL" | "ACCRA_GH" | "EU_CBAM";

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

const CORRIDORS: Record<CorridorKey, CorridorSpec> = {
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
  EU_CBAM: {
    key: "EU_CBAM",
    label: "EU CBAM Corridor 🇪🇺",
    jurisdiction: "EU Single Market (Finland / Slovakia)",
    currency: "EUR (€)",
    sampleFareOrMass: "1,420.5 kg secondary metal batch",
    co2eDeltaKg: "Gate + Hub Weighbridge Locked",
    streamLane: "EU CBAM Metal Scope (Iron/Steel/Aluminium)",
    regulatoryNote: "Structured chain-of-custody record for accredited verifier review; excludes local waste.",
  },
};

export default function GlobalCorridorPortability() {
  const [activeKey, setActiveKey] = useState<CorridorKey>("OYSTER_UK");
  const active = CORRIDORS[activeKey];

  return (
    <section className="ciq-nordic-card p-5 text-[#122621]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D6E3DC] pb-3.5">
        <div>
          <span className="ciq-badge-scope">Portable Zero-Custody PQC Identity · UK · Flight · Ghana 🇬🇭 · EU 🇪🇺</span>
          <h2 className="mt-2 text-lg font-semibold text-[#193B33]">
            Cross-Corridor Transit, Flight &amp; Provenance Switcher
          </h2>
        </div>
        <div className="rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] px-3 py-1.5 text-xs font-medium text-[#193B33] ciq-tabular">
          Active Corridor: {active.label}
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
              onClick={() => setActiveKey(key)}
              className={
                selected
                  ? "rounded-md bg-[#193B33] px-3 py-1.5 text-xs font-medium text-white"
                  : "rounded-md border border-[#D6E3DC] bg-white px-3 py-1.5 text-xs font-medium text-[#122621] hover:bg-[#F4F7F5]"
              }
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3 ciq-tabular">
        <div className="rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] p-3.5">
          <div className="text-xs text-[#4A635C]">Jurisdiction &amp; Unit</div>
          <div className="mt-1 text-sm font-semibold text-[#193B33]">{active.jurisdiction}</div>
          <div className="mt-0.5 text-xs text-[#306D52]">{active.currency}</div>
        </div>
        <div className="rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] p-3.5">
          <div className="text-xs text-[#4A635C]">Sample Activity / Mass</div>
          <div className="mt-1 text-sm font-semibold text-[#193B33]">{active.sampleFareOrMass}</div>
          <div className="mt-0.5 text-xs text-[#122621]">{active.co2eDeltaKg}</div>
        </div>
        <div className="rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] p-3.5">
          <div className="text-xs text-[#4A635C]">Ledger Lane &amp; Boundary</div>
          <div className="mt-1 text-sm font-semibold text-[#193B33]">{active.streamLane}</div>
          <div className="mt-0.5 text-xs text-[#4A635C]">{active.regulatoryNote}</div>
        </div>
      </div>
    </section>
  );
}
