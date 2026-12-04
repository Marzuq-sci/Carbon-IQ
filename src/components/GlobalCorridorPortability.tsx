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
    label: "★ EU CBAM Corridor",
    jurisdiction: "EU Single Market (Global / EU Corridors)",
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
    currency: "GBP / EUR / GHS",
    sampleFareOrMass: "4,920 km leg (Economy)",
    co2eDeltaKg: "+442.80 kg CO2e flight leg",
    streamLane: "Cross-Border Aviation Telemetry",
    regulatoryNote: "Tracked as distinct aviation emissions—never merged with urban transit or CBAM goods.",
  },
  ACCRA_GH: {
    key: "ACCRA_GH",
    label: "Accra & Ghana Rail",
    jurisdiction: "Accra / GhanaPostGPS & Rail",
    currency: "GHS (₵)",
    sampleFareOrMass: "₵14.50 rail/transit · 18.4 kg",
    co2eDeltaKg: "-3.15 kg CO2e modal & recovery",
    streamLane: "Ghana Civic, Rail, Packaging & PM2.5",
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
    <section className="ciq-card">
      <div className="ciq-header">
        <div className="ciq-header-row">
          <div>
            <div className="ciq-pills-row">
              <span className="ciq-pill-gold">★ Portable Zero-Custody PQC Identity</span>
              <span className="ciq-pill-glass">Demo Preview</span>
            </div>
            <h2 className="ciq-title">Cross-Corridor Transit, Flight &amp; Provenance Switcher</h2>
            <p className="ciq-subtitle">
              Move cleanly across EU CBAM, London Oyster, international aviation, and Accra Rail while keeping every regulatory lane strictly separated.
            </p>
          </div>
          <div className="ciq-stat-box">
            <div className="ciq-stat-label">Active Corridor</div>
            <div className="ciq-stat-value">{active.label}</div>
          </div>
        </div>
      </div>

      <div className="ciq-body">
        <div className="ciq-tabs" role="tablist" aria-label="Global Corridors">
          {(Object.keys(CORRIDORS) as CorridorKey[]).map((key) => {
            const item = CORRIDORS[key];
            const selected = key === activeKey;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => selectCorridor(key)}
                className={selected ? "ciq-tab ciq-tab-active" : "ciq-tab"}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="ciq-grid-3">
          <div className="ciq-tile">
            <div>
              <div className="ciq-kicker">Jurisdiction &amp; Unit</div>
              <div className="ciq-value-lg" style={{ marginTop: 6 }}>{active.jurisdiction}</div>
            </div>
            <div className="ciq-value-sub">{active.currency}</div>
          </div>
          <div className="ciq-tile">
            <div>
              <div className="ciq-kicker">Sample Activity / Mass</div>
              <div className="ciq-value-lg" style={{ marginTop: 6 }}>{active.sampleFareOrMass}</div>
            </div>
            <div className="ciq-note">{active.co2eDeltaKg}</div>
          </div>
          <div className="ciq-tile ciq-tile-cbam">
            <div>
              <div className="ciq-kicker">Ledger Lane &amp; Boundary</div>
              <div className="ciq-value-lg" style={{ marginTop: 6 }}>{active.streamLane}</div>
            </div>
            <p className="ciq-note">{active.regulatoryNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
