"use client";

import React, { useEffect, useState } from "react";
import CarbonIQTabIcon from "./CarbonIQTabIcons";

export type AppNavTarget = "map" | "csv" | "weather" | "lab" | "corridors" | "mission";
type RegionId = "AFRICA" | "GLOBAL" | "EUROPE" | "AMERICAS" | "ASIA_PACIFIC" | "MENA";

const REGION_KEY = "ciq_world_region_v1";

interface RegionPreset {
  id: RegionId;
  label: string;
  station: string;
  lat: number;
  lng: number;
}

const REGIONS: RegionPreset[] = [
  { id: "AFRICA", label: "Accra", station: "Accra, Ghana", lat: 5.6037, lng: -0.1870 },
  { id: "EUROPE", label: "Brussels", station: "Brussels, Belgium", lat: 50.8503, lng: 4.3517 },
  { id: "AMERICAS", label: "New York", station: "New York, USA", lat: 40.7128, lng: -74.0060 },
  { id: "ASIA_PACIFIC", label: "Tokyo", station: "Tokyo, Japan", lat: 35.6762, lng: 139.6503 },
  { id: "MENA", label: "Cairo", station: "Cairo, Egypt", lat: 30.0444, lng: 31.2357 },
  { id: "GLOBAL", label: "Global", station: "Global View", lat: 15.0, lng: 12.0 },
];

interface CarbonIQHomePageProps {
  onSelectTab?: (target: AppNavTarget) => void;
  onOpenOperations?: () => void;
}

export default function CarbonIQHomePage({
  onSelectTab,
  onOpenOperations,
}: CarbonIQHomePageProps) {
  const [regionId, setRegionId] = useState<RegionId>("AFRICA");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(REGION_KEY) as RegionId | null;
      if (saved && REGIONS.some((r) => r.id === saved)) {
        setRegionId(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const activeRegion = REGIONS.find((r) => r.id === regionId) || REGIONS[0];

  const navigate = (target: AppNavTarget) => {
    if (onSelectTab) {
      onSelectTab(target);
      return;
    }
    window.dispatchEvent(new CustomEvent("ciq:navigate-tab", { detail: target }));
  };

  const selectRegion = (preset: RegionPreset) => {
    setRegionId(preset.id);
    try {
      window.localStorage.setItem(REGION_KEY, preset.id);
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(
      new CustomEvent("ciq:coord-change", {
        detail: { lat: preset.lat, lng: preset.lng, placeName: preset.station },
      })
    );
  };

  return (
    <section className="ciq-pro-home" aria-label="CarbonIQ Workspace">
      <div className="ciq-pro-hero">
        <h1>Climate, mobility, and optimization tools.</h1>
        <p>
          Explore street-level corridors in 3D, run client-side emissions and QUBO workloads,
          triage EV operations, or audit CBAM batches in one offline-ready workspace.
        </p>
      </div>

      <div className="ciq-region-bar" role="group" aria-label="Active location focus">
        {REGIONS.map((r) => (
          <button
            key={r.id}
            type="button"
            className="ciq-region-pill"
            data-active={regionId === r.id ? "true" : "false"}
            onClick={() => selectRegion(r)}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="ciq-tool-grid">
        <button type="button" className="ciq-tool-card" onClick={() => navigate("map")}>
          <div>
            <div className="ciq-tool-card-top">
              <span className="ciq-tool-icon-badge"><CarbonIQTabIcon id="map" size={18} /></span>
              <span className="ciq-tool-arrow" aria-hidden="true"><CarbonIQTabIcon id="arrow-right" size={16} /></span>
            </div>
            <h2>3D Earth &amp; Street Explorer</h2>
            <p>
              Inspect global cities, satellite and dark basemaps, pinpoint GPS coordinates,
              and toggle corridor and particulate overlays.
            </p>
          </div>
          <div className="ciq-tool-meta">
            <span>Focus: {activeRegion.station}</span>
            <span className="ciq-mono">WebGL 3D</span>
          </div>
        </button>

        <button
          type="button"
          className="ciq-tool-card"
          onClick={() => (onOpenOperations ? onOpenOperations() : navigate("corridors"))}
        >
          <div>
            <div className="ciq-tool-card-top">
              <span className="ciq-tool-icon-badge"><CarbonIQTabIcon id="corridors" size={18} /></span>
              <span className="ciq-tool-arrow" aria-hidden="true"><CarbonIQTabIcon id="arrow-right" size={16} /></span>
            </div>
            <h2>EV Breakdown &amp; Parts Ledger</h2>
            <p>
              Route EV faults safely between mechanical bays and certified high-voltage service,
              filter GB/T and CCS2 chargers, and log missing parts.
            </p>
          </div>
          <div className="ciq-tool-meta">
            <span>Triage &middot; Chargers &middot; Ledger</span>
            <span className="ciq-mono">Offline Ready</span>
          </div>
        </button>

        <button type="button" className="ciq-tool-card" onClick={() => navigate("csv")}>
          <div>
            <div className="ciq-tool-card-top">
              <span className="ciq-tool-icon-badge"><CarbonIQTabIcon id="csv" size={18} /></span>
              <span className="ciq-tool-arrow" aria-hidden="true"><CarbonIQTabIcon id="arrow-right" size={16} /></span>
            </div>
            <h2>CSV Studio</h2>
            <p>
              Upload fleet, energy, or inventory CSVs directly in the browser, run uncertainty
              draws, and export clean results with zero cloud custody.
            </p>
          </div>
          <div className="ciq-tool-meta">
            <span>Client-side processing</span>
            <span className="ciq-mono">CSV / JSON</span>
          </div>
        </button>

        <button type="button" className="ciq-tool-card" onClick={() => navigate("lab")}>
          <div>
            <div className="ciq-tool-card-top">
              <span className="ciq-tool-icon-badge"><CarbonIQTabIcon id="lab" size={18} /></span>
              <span className="ciq-tool-arrow" aria-hidden="true"><CarbonIQTabIcon id="arrow-right" size={16} /></span>
            </div>
            <h2>Climate &amp; QUBO Workbench</h2>
            <p>
              Calibrate coastal optical PM2.5 drift, model GWP20/100 radiative forcing,
              configure custom QUBO matrices, and export Python or JSON scripts.
            </p>
          </div>
          <div className="ciq-tool-meta">
            <span>Interactive solvers</span>
            <span className="ciq-mono">PY / QASM / JSON</span>
          </div>
        </button>

        <button type="button" className="ciq-tool-card" onClick={() => navigate("weather")}>
          <div>
            <div className="ciq-tool-card-top">
              <span className="ciq-tool-icon-badge"><CarbonIQTabIcon id="weather" size={18} /></span>
              <span className="ciq-tool-arrow" aria-hidden="true"><CarbonIQTabIcon id="arrow-right" size={16} /></span>
            </div>
            <h2>Global Coordinate &amp; Weather</h2>
            <p>
              Query atmospheric, humidity, wind, and air-quality telemetry for any latitude
              and longitude worldwide.
            </p>
          </div>
          <div className="ciq-tool-meta">
            <span>Pin: {activeRegion.lat.toFixed(2)}, {activeRegion.lng.toFixed(2)}</span>
            <span className="ciq-mono">WGS84</span>
          </div>
        </button>

        <button type="button" className="ciq-tool-card" onClick={() => navigate("corridors")}>
          <div>
            <div className="ciq-tool-card-top">
              <span className="ciq-tool-icon-badge"><CarbonIQTabIcon id="mission" size={18} /></span>
              <span className="ciq-tool-arrow" aria-hidden="true"><CarbonIQTabIcon id="arrow-right" size={16} /></span>
            </div>
            <h2>CBAM &amp; Corridor Portability</h2>
            <p>
              Build batch-level secondary-metal provenance records for EU/UK CBAM audits
              and test corridor portability across global grids.
            </p>
          </div>
          <div className="ciq-tool-meta">
            <span>Chain-of-custody builder</span>
            <span className="ciq-mono">EU / UK CBAM</span>
          </div>
        </button>
      </div>

      <div className="ciq-pro-footer-strip">
        <span>Methodology, benchmarks, and reproducible Colab notebooks live separately from the app.</span>
        <div className="ciq-pro-footer-links">
          <a
            href="https://github.com/Marzuq-sci/carboniq-accra-routing"
            target="_blank"
            rel="noopener noreferrer"
          >
            Benchmarks Repo
          </a>
          <a
            href="https://colab.research.google.com/github/Marzuq-sci/carboniq-accra-routing/blob/main/notebooks/02_Algorithm_Benchmark_Colab.ipynb"
            target="_blank"
            rel="noopener noreferrer"
          >
            Colab Notebook
          </a>
          <button type="button" onClick={() => navigate("mission")}>
            Scope &amp; Mission
          </button>
        </div>
      </div>
    </section>
  );
}