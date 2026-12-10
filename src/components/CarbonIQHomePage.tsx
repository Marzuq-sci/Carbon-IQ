"use client";

import React, { useEffect, useState } from "react";
import CarbonIQTabIcon from "./CarbonIQTabIcons";
import { useShellI18n } from "@/lib/i18nShell";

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

const REGIONS: readonly RegionPreset[] = [
  { id: "AFRICA", label: "Accra", station: "Accra, Ghana", lat: 5.6037, lng: -0.1870 },
  { id: "EUROPE", label: "Brussels", station: "Brussels, Belgium", lat: 50.8503, lng: 4.3517 },
  { id: "AMERICAS", label: "New York", station: "New York, USA", lat: 40.7128, lng: -74.0060 },
  { id: "ASIA_PACIFIC", label: "Tokyo", station: "Tokyo, Japan", lat: 35.6762, lng: 139.6503 },
  { id: "MENA", label: "Cairo", station: "Cairo, Egypt", lat: 30.0444, lng: 31.2357 },
  { id: "GLOBAL", label: "Global", station: "Global View", lat: 15.0, lng: 12.0 },
];

export interface CarbonIQHomePageProps {
  onSelectTab?: (target: AppNavTarget) => void;
  onOpenOperations?: () => void;
}

export default function CarbonIQHomePage({
  onSelectTab,
  onOpenOperations,
}: CarbonIQHomePageProps) {
  const { dir, t } = useShellI18n();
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
  const displayStation =
    activeRegion.id === "GLOBAL" ? t.homeRegionGlobalStation : activeRegion.station;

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
    <section dir={dir} className="ciq-pro-home" aria-label={t.homeAria}>
      <div className="ciq-pro-hero">
        <h1>{t.homeHeroTitle}</h1>
        <p>{t.homeHeroSubtitle}</p>
      </div>

      <div className="ciq-region-bar" role="group" aria-label={t.homeRegionAria}>
        {REGIONS.map((r) => (
          <button
            key={r.id}
            type="button"
            className="ciq-region-pill"
            data-active={regionId === r.id ? "true" : "false"}
            onClick={() => selectRegion(r)}
          >
            {r.id === "GLOBAL" ? t.homeRegionGlobal : r.label}
          </button>
        ))}
      </div>

      <div className="ciq-tool-grid">
        <button type="button" className="ciq-tool-card" onClick={() => navigate("map")}>
          <div>
            <div className="ciq-tool-card-top">
              <span className="ciq-tool-icon-badge">
                <CarbonIQTabIcon id="map" size={18} />
              </span>
              <span className="ciq-tool-arrow" aria-hidden="true">
                <CarbonIQTabIcon id="arrow-right" size={16} />
              </span>
            </div>
            <h2>{t.cardMapTitle}</h2>
            <p>{t.cardMapBody}</p>
          </div>
          <div className="ciq-tool-meta">
            <span>
              {t.homeFocusLabel}: {displayStation}
            </span>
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
              <span className="ciq-tool-icon-badge">
                <CarbonIQTabIcon id="corridors" size={18} />
              </span>
              <span className="ciq-tool-arrow" aria-hidden="true">
                <CarbonIQTabIcon id="arrow-right" size={16} />
              </span>
            </div>
            <h2>{t.cardEvTitle}</h2>
            <p>{t.cardEvBody}</p>
          </div>
          <div className="ciq-tool-meta">
            <span>{t.cardEvMeta}</span>
            <span className="ciq-mono">{t.cardEvTag}</span>
          </div>
        </button>

        <button type="button" className="ciq-tool-card" onClick={() => navigate("csv")}>
          <div>
            <div className="ciq-tool-card-top">
              <span className="ciq-tool-icon-badge">
                <CarbonIQTabIcon id="csv" size={18} />
              </span>
              <span className="ciq-tool-arrow" aria-hidden="true">
                <CarbonIQTabIcon id="arrow-right" size={16} />
              </span>
            </div>
            <h2>{t.cardCsvTitle}</h2>
            <p>{t.cardCsvBody}</p>
          </div>
          <div className="ciq-tool-meta">
            <span>{t.cardCsvMeta}</span>
            <span className="ciq-mono">CSV / JSON</span>
          </div>
        </button>

        <button type="button" className="ciq-tool-card" onClick={() => navigate("lab")}>
          <div>
            <div className="ciq-tool-card-top">
              <span className="ciq-tool-icon-badge">
                <CarbonIQTabIcon id="lab" size={18} />
              </span>
              <span className="ciq-tool-arrow" aria-hidden="true">
                <CarbonIQTabIcon id="arrow-right" size={16} />
              </span>
            </div>
            <h2>{t.cardLabTitle}</h2>
            <p>{t.cardLabBody}</p>
          </div>
          <div className="ciq-tool-meta">
            <span>{t.cardLabMeta}</span>
            <span className="ciq-mono">PY / QASM / JSON</span>
          </div>
        </button>

        <button type="button" className="ciq-tool-card" onClick={() => navigate("weather")}>
          <div>
            <div className="ciq-tool-card-top">
              <span className="ciq-tool-icon-badge">
                <CarbonIQTabIcon id="weather" size={18} />
              </span>
              <span className="ciq-tool-arrow" aria-hidden="true">
                <CarbonIQTabIcon id="arrow-right" size={16} />
              </span>
            </div>
            <h2>{t.cardWeatherTitle}</h2>
            <p>{t.cardWeatherBody}</p>
          </div>
          <div className="ciq-tool-meta">
            <span>
              {t.homePinLabel}: {activeRegion.lat.toFixed(2)}, {activeRegion.lng.toFixed(2)}
            </span>
            <span className="ciq-mono">WGS84</span>
          </div>
        </button>

        <button type="button" className="ciq-tool-card" onClick={() => navigate("corridors")}>
          <div>
            <div className="ciq-tool-card-top">
              <span className="ciq-tool-icon-badge">
                <CarbonIQTabIcon id="mission" size={18} />
              </span>
              <span className="ciq-tool-arrow" aria-hidden="true">
                <CarbonIQTabIcon id="arrow-right" size={16} />
              </span>
            </div>
            <h2>{t.cardCbamTitle}</h2>
            <p>{t.cardCbamBody}</p>
          </div>
          <div className="ciq-tool-meta">
            <span>{t.cardCbamMeta}</span>
            <span className="ciq-mono">EU / UK CBAM</span>
          </div>
        </button>
      </div>

      <div className="ciq-pro-footer-strip">
        <span>{t.homeFooterNote}</span>
        <div className="ciq-pro-footer-links">
          <a
            href="https://github.com/Marzuq-sci/carboniq-accra-routing"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.homeFooterRepo}
          </a>
          <a
            href="https://colab.research.google.com/github/Marzuq-sci/carboniq-accra-routing/blob/main/notebooks/02_Algorithm_Benchmark_Colab.ipynb"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.homeFooterColab}
          </a>
          <button type="button" onClick={() => navigate("mission")}>
            {t.homeFooterMission}
          </button>
        </div>
      </div>
    </section>
  );
}
