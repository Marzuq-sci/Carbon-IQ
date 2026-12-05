"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useI18n } from "../lib/i18n";

export type AppNavTarget = "map" | "csv" | "weather" | "lab" | "corridors" | "mission";
type AudienceRole = "CLIMATE_RESEARCHER" | "POLICYMAKER";
type RegionId = "GLOBAL" | "AFRICA" | "EUROPE" | "AMERICAS" | "ASIA_PACIFIC" | "MENA";

const ROLE_KEY = "ciq_audience_role_v4";
const REGION_KEY = "ciq_world_region_v1";
const CHECKS_KEY = "ciq_audience_checks_v5";
const MAP_CACHE_KEY = "ciq_maps_climate_state_v1";
const CBAM_KEY = "ciq_cbam_workbench_v2";

interface RegionPreset {
  id: RegionId;
  label: string;
  station: string;
  lat: number;
  lng: number;
  carbonRegime: string;
  focusMetric: string;
}

const WORLD_REGIONS: RegionPreset[] = [
  {
    id: "GLOBAL",
    label: "Global",
    station: "Global Reference (WMO-GAW)",
    lat: 15.0,
    lng: 12.0,
    carbonRegime: "Paris NDC 3.0 · COP31 35by35 · EU/UK CBAM",
    focusMetric: "+1.47 °C (2026) · ~427 ppm CO2",
  },
  {
    id: "AFRICA",
    label: "Africa",
    station: "Accra, Ghana",
    lat: 5.6037,
    lng: -0.1870,
    carbonRegime: "Clean-Air Corridors · S. Africa Carbon Tax · CBAM Export",
    focusMetric: "Coastal RH 75-90% · SLCP Black Carbon",
  },
  {
    id: "EUROPE",
    label: "Europe",
    station: "Brussels, Belgium",
    lat: 50.8503,
    lng: 4.3517,
    carbonRegime: "EU CBAM Definitive (Q3 €82.32/t) · UK CBAM Jan 2027",
    focusMetric: "50t EU Mass Gate · Norway/Iceland Jan 2027",
  },
  {
    id: "AMERICAS",
    label: "Americas",
    station: "New York, USA",
    lat: 40.7128,
    lng: -74.0060,
    carbonRegime: "WCI / RGGI Cap-and-Trade · Methane & Grid Decarb",
    focusMetric: "VPP Peak Shaving · Urban NOx / O3",
  },
  {
    id: "ASIA_PACIFIC",
    label: "Asia-Pacific",
    station: "Tokyo, Japan",
    lat: 35.6762,
    lng: 139.6503,
    carbonRegime: "China National ETS · Japan GX-ETS · India CCTS",
    focusMetric: "Art. 9 Carbon Price Relief · Steel/Alum",
  },
  {
    id: "MENA",
    label: "MENA",
    station: "Cairo, Egypt",
    lat: 30.0444,
    lng: 31.2357,
    carbonRegime: "Türkiye ETS Pilot (2026-27) · Solar VPP Expansion",
    focusMetric: "Extreme Heat / Dust PM2.5 · Export CBAM",
  },
];

interface CachedClimate {
  pm25?: number | null;
  tempC?: number | null;
  windKmh?: number | null;
  modelsLive?: number;
}

interface CachedBatch {
  isCbamMetal?: boolean;
  netMassKg?: number;
  gateVerified?: boolean;
  hubWeighbridgeVerified?: boolean;
}

interface TaskSpec {
  id: string;
  role: "BOTH" | AudienceRole;
  title: string;
  metric: string;
  target: AppNavTarget;
  shortcut: string;
}

const TASKS: TaskSpec[] = [
  {
    id: "climate_forcing",
    role: "CLIMATE_RESEARCHER",
    title: "Calibrate GHG vs. SLCP Forcing (427 ppm) & Coastal RH Drift",
    metric: "GWP20/100 · Myhre ΔF · κ(RH)",
    target: "lab",
    shortcut: "4",
  },
  {
    id: "qubo_custom",
    role: "CLIMATE_RESEARCHER",
    title: "Benchmark Custom Mitigation QUBO & Export QASM/LaTeX",
    metric: "Exact n≤12 · Annealing · Greedy",
    target: "lab",
    shortcut: "4",
  },
  {
    id: "csv_audit",
    role: "BOTH",
    title: "Run 5-Step Worldwide CSV Inventory & 500-Draw Monte Carlo",
    metric: "USD/EUR/GBP/GHS · P10/P50/P90",
    target: "csv",
    shortcut: "3",
  },
  {
    id: "cbam_workbench",
    role: "POLICYMAKER",
    title: "Evaluate EU 2026 / UK 2027 CBAM & Art. 9 Foreign ETS Relief",
    metric: "€82.32 Q3 · 8 Qualifying Schemes",
    target: "corridors",
    shortcut: "6",
  },
  {
    id: "earth_precision",
    role: "BOTH",
    title: "Pinpoint Global Stations on 3D Globe / Z22 Flat Map",
    metric: "8-Dec WGS84 · CAMS Plume",
    target: "map",
    shortcut: "2",
  },
  {
    id: "weather_sdg",
    role: "POLICYMAKER",
    title: "Align 4-Model Ensemble & COP31 35by35 / UN SDG Levers",
    metric: "IFS · AIFS · GFS · ICON",
    target: "mission",
    shortcut: "7",
  },
];

function navTo(tab: AppNavTarget) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent<AppNavTarget>("ciq:navigate-tab", { detail: tab }));
  }
}

function openGuide(tab: "role" | "playbooks" | "checklist" | "rules" = "playbooks") {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ciq:open-onboarding", { detail: { tab } }));
  }
}

export default function CarbonIQHomePage() {
  const { dir } = useI18n();
  const [role, setRole] = useState<AudienceRole>("CLIMATE_RESEARCHER");
  const [regionId, setRegionId] = useState<RegionId>("GLOBAL");
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [online, setOnline] = useState<boolean>(true);
  const [activePlace, setActivePlace] = useState<string>("Accra, Ghana");
  const [activeCoords, setActiveCoords] = useState<{ lat: number; lng: number }>({ lat: 5.6037, lng: -0.1870 });
  const [cachedWx, setCachedWx] = useState<CachedClimate | null>(null);
  const [cbamStats, setCbamStats] = useState<{ locked: number; total: number; tonnes: number }>({
    locked: 2,
    total: 3,
    tonnes: 42.7,
  });

  useEffect(() => {
    const loadState = () => {
      try {
        const savedRole = window.localStorage.getItem(ROLE_KEY);
        if (savedRole === "CLIMATE_RESEARCHER" || savedRole === "POLICYMAKER") setRole(savedRole);
        const savedReg = window.localStorage.getItem(REGION_KEY) as RegionId | null;
        if (savedReg && WORLD_REGIONS.some((r) => r.id === savedReg)) setRegionId(savedReg);
        const savedChecks = window.localStorage.getItem(CHECKS_KEY);
        if (savedChecks) {
          const parsed = JSON.parse(savedChecks) as Record<string, boolean>;
          if (parsed && typeof parsed === "object") setChecks(parsed);
        }
        const wxRaw = window.localStorage.getItem(MAP_CACHE_KEY);
        if (wxRaw) setCachedWx(JSON.parse(wxRaw) as CachedClimate);
        const cbamRaw = window.localStorage.getItem(CBAM_KEY);
        if (cbamRaw) {
          const arr = JSON.parse(cbamRaw) as CachedBatch[];
          if (Array.isArray(arr) && arr.length > 0) {
            const locked = arr.filter((b) => b.gateVerified && b.hubWeighbridgeVerified).length;
            const tonnes = arr
              .filter((b) => b.isCbamMetal)
              .reduce((acc, b) => acc + (Number(b.netMassKg) || 0) / 1000, 0);
            setCbamStats({ locked, total: arr.length, tonnes });
          }
        }
      } catch {
        // Ignore storage limits
      }
      setOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    };

    loadState();

    const onAudience = (e: Event) => {
      const custom = e as CustomEvent<AudienceRole>;
      if (custom.detail === "CLIMATE_RESEARCHER" || custom.detail === "POLICYMAKER") setRole(custom.detail);
    };
    const onCoord = (e: Event) => {
      const custom = e as CustomEvent<{ lat: number; lng: number; placeName: string }>;
      if (custom.detail && Number.isFinite(custom.detail.lat)) {
        setActiveCoords({ lat: custom.detail.lat, lng: custom.detail.lng });
        if (custom.detail.placeName) setActivePlace(custom.detail.placeName);
      }
    };
    const onNet = () => setOnline(navigator.onLine);

    window.addEventListener("ciq:audience-change", onAudience);
    window.addEventListener("ciq:coord-change", onCoord);
    window.addEventListener("online", onNet);
    window.addEventListener("offline", onNet);
    window.addEventListener("focus", loadState);
    return () => {
      window.removeEventListener("ciq:audience-change", onAudience);
      window.removeEventListener("ciq:coord-change", onCoord);
      window.removeEventListener("online", onNet);
      window.removeEventListener("offline", onNet);
      window.removeEventListener("focus", loadState);
    };
  }, []);

  const switchRole = (next: AudienceRole) => {
    setRole(next);
    try {
      window.localStorage.setItem(ROLE_KEY, next);
    } catch {
      // Ignore storage limits
    }
    window.dispatchEvent(new CustomEvent<AudienceRole>("ciq:audience-change", { detail: next }));
  };

  const selectRegion = (r: RegionPreset) => {
    setRegionId(r.id);
    setActivePlace(r.station);
    setActiveCoords({ lat: r.lat, lng: r.lng });
    try {
      window.localStorage.setItem(REGION_KEY, r.id);
    } catch {
      // Ignore storage limits
    }
    window.dispatchEvent(
      new CustomEvent("ciq:coord-change", { detail: { lat: r.lat, lng: r.lng, placeName: r.station } })
    );
  };

  const toggleTask = (id: string) => {
    const key = `${role}:${id}`;
    setChecks((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        window.localStorage.setItem(CHECKS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage limits
      }
      return next;
    });
  };

  const activeRegion = WORLD_REGIONS.find((r) => r.id === regionId) || WORLD_REGIONS[0];
  const roleTasks = useMemo(
    () => TASKS.filter((item) => item.role === "BOTH" || item.role === role),
    [role]
  );
  const doneCount = roleTasks.filter((item) => checks[`${role}:${item.id}`]).length;
  const pctDone = roleTasks.length > 0 ? Math.round((doneCount / roleTasks.length) * 100) : 0;

  return (
    <div dir={dir} data-ciq-home-page="true" className="ciq-dash-root">
      {/* Row 0: Worldwide Observatory Bar (WMO 2026 Indicators + 6-Region Switcher) */}
      <div className="ciq-world-bar" data-ciq-worldwide-bar="true">
        <div className="ciq-world-metrics">
          <span className="ciq-world-pill">
            <strong>WMO 2026</strong> +1.47 °C Anomaly
          </span>
          <span className="ciq-world-pill">
            <strong>CO₂</strong> ~427 ppm
          </span>
          <span className="ciq-world-pill">
            <strong>N₂O</strong> 339.1 ppb
          </span>
          <span className="ciq-world-pill">
            <strong>COP31</strong> 35% Elec. by 2035
          </span>
          <span className="ciq-world-pill">
            <strong>EU CBAM Q3</strong> €82.32/t
          </span>
        </div>

        <div className="ciq-region-strip" role="group" aria-label="Worldwide region switcher">
          {WORLD_REGIONS.map((r) => (
            <button
              key={r.id}
              type="button"
              data-active={r.id === regionId ? "true" : "false"}
              onClick={() => selectRegion(r)}
              className="ciq-region-btn"
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Row 1: Live Operational KPI Readouts */}
      
      {/* Always-Available Onboarding Strip (For First-Time & Returning Users) */}
      <div className="ciq-onb-strip" data-ciq-home-onboarding-strip="true">
        <div>
          <div className="ciq-app-card-kicker">ONBOARDING &amp; WORKFLOW HUB · ALL USERS</div>
          <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 2 }}>
            Need a walkthrough, role switch, or step-by-step checklist? Open onboarding anytime.
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("ciq:open-onboarding", { detail: { tab: "tour" } }))}
            className="ciq-inline-btn"
          >
            Start Tour
          </button>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("ciq:open-onboarding", { detail: { tab: "playbooks" } }))}
            className="ciq-inline-btn"
          >
            Module Playbooks
          </button>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("ciq:open-onboarding", { detail: { tab: "checklist" } }))}
            className="ciq-inline-btn"
          >
            Checklist
          </button>
        </div>
      </div>

      <div className="ciq-dash-kpi-grid">
        <button type="button" onClick={() => navTo("map")} className="ciq-dash-kpi">
          <div className="ciq-dash-kpi-top">
            <span className="ciq-dash-kpi-label">OBSERVATORY STATION ({activeRegion.label.toUpperCase()})</span>
            <span className="ciq-dash-tag">Z22 WGS84</span>
          </div>
          <div className="ciq-dash-kpi-value">{activePlace}</div>
          <div className="ciq-dash-kpi-sub">
            {activeCoords.lat.toFixed(5)}, {activeCoords.lng.toFixed(5)} · PM2.5{" "}
            {cachedWx?.pm25 !== null && cachedWx?.pm25 !== undefined ? `${cachedWx.pm25.toFixed(1)} µg/m³` : "Syncing"}
          </div>
        </button>

        <button type="button" onClick={() => navTo("lab")} className="ciq-dash-kpi">
          <div className="ciq-dash-kpi-top">
            <span className="ciq-dash-kpi-label">CLIMATE ENGINE</span>
            <span className="ciq-dash-tag">EXACT + MCMC</span>
          </div>
          <div className="ciq-dash-kpi-value">
            {cachedWx?.tempC !== null && cachedWx?.tempC !== undefined
              ? `${cachedWx.tempC.toFixed(1)} °C · ${cachedWx.modelsLive || 4} Models`
              : "GWP20/100 · QUBO"}
          </div>
          <div className="ciq-dash-kpi-sub">{activeRegion.focusMetric}</div>
        </button>

        <button type="button" onClick={() => navTo("corridors")} className="ciq-dash-kpi">
          <div className="ciq-dash-kpi-top">
            <span className="ciq-dash-kpi-label">GLOBAL BORDER CARBON</span>
            <span className="ciq-dash-tag">EU · UK · ART.9</span>
          </div>
          <div className="ciq-dash-kpi-value">
            {cbamStats.tonnes.toFixed(1)} t · {cbamStats.locked}/{cbamStats.total} Locked
          </div>
          <div className="ciq-dash-kpi-sub">{activeRegion.carbonRegime}</div>
        </button>

        <button type="button" onClick={() => openGuide("checklist")} className="ciq-dash-kpi">
          <div className="ciq-dash-kpi-top">
            <span className="ciq-dash-kpi-label">SESSION PROGRESS</span>
            <span className="ciq-dash-tag">{online ? "ONLINE" : "OFFLINE CACHE"}</span>
          </div>
          <div className="ciq-dash-kpi-value">
            {doneCount}/{roleTasks.length} Tasks ({pctDone}%)
          </div>
          <div className="ciq-dash-progress">
            <div className="ciq-dash-progress-fill" style={{ width: `${pctDone}%` }} />
          </div>
        </button>
      </div>

      {/* Row 2: Two-Column Application Console */}
      <div className="ciq-dash-columns">
        <div className="ciq-dash-main-col">
          {/* Direct App Launchers */}
          <div className="ciq-app-card">
            <div className="ciq-app-card-head">
              <div>
                <div className="ciq-app-card-kicker">WORLDWIDE INSTRUMENT LAUNCHER</div>
                <h2 className="ciq-app-card-title">Jump Directly Into an Instrument</h2>
              </div>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event("ciq:open-palette"))}
                className="ciq-inline-btn"
              >
                Command Palette <kbd className="ciq-kbd">Ctrl+K</kbd>
              </button>
            </div>

            <div className="ciq-launcher-grid">
              {(
                [
                  { tab: "map" as const, key: "2", title: "3D Earth & Z22 Map", sub: "190+ countries, Z22 Mercator, 8-dec crosshair, CAMS" },
                  { tab: "csv" as const, key: "3", title: "CSV Audit Studio", sub: "Upload .csv -> 500-draw MC -> USD/EUR/GBP/GHS export" },
                  { tab: "lab" as const, key: "4", title: "Climate Science Lab", sub: "427 ppm forcing, RH drift, QUBO + OpenQASM 3.0" },
                  { tab: "corridors" as const, key: "6", title: "Global CBAM & ETS", sub: "EU 2026, UK 2027 & Art. 9 foreign carbon price relief" },
                  { tab: "weather" as const, key: "5", title: "4-Model Weather", sub: "ECMWF IFS, AIFS AI, NOAA GFS, DWD ICON" },
                  { tab: "mission" as const, key: "7", title: "UN SDG Policy Map", sub: "SDGs 13, 11, 7, 12, 3, 17 & COP31 35by35" },
                ] as const
              ).map((item) => (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => navTo(item.tab)}
                  className="ciq-launcher-tile"
                >
                  <div className="ciq-launcher-tile-top">
                    <span className="ciq-launcher-title">{item.title}</span>
                    <kbd className="ciq-kbd">{item.key}</kbd>
                  </div>
                  <span className="ciq-launcher-sub">{item.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Onboarding & Recurring Sprint Queue */}
          <div className="ciq-app-card">
            <div className="ciq-app-card-head">
              <div>
                <div className="ciq-app-card-kicker">
                  GUIDED WORKFLOWS · {role === "CLIMATE_RESEARCHER" ? "CLIMATE RESEARCHER" : "POLICYMAKER"}
                </div>
                <h2 className="ciq-app-card-title">Active Session Checklist</h2>
              </div>
              <button type="button" onClick={() => openGuide("playbooks")} className="ciq-inline-btn">
                All Playbooks &amp; Onboarding →
              </button>
            </div>

            <div className="ciq-task-list">
              {roleTasks.map((task) => {
                const done = Boolean(checks[`${role}:${task.id}`]);
                return (
                  <div key={task.id} className="ciq-task-row" data-done={done ? "true" : "false"}>
                    <button
                      type="button"
                      aria-pressed={done}
                      onClick={() => toggleTask(task.id)}
                      className="ciq-task-check"
                    >
                      <span className="ciq-check-box">{done ? "✓" : ""}</span>
                      <span className="ciq-task-text">
                        <span className="ciq-task-title">{task.title}</span>
                        <span className="ciq-task-meta">{task.metric}</span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navTo(task.target)}
                      className="ciq-task-go"
                    >
                      Open <kbd className="ciq-kbd">{task.shortcut}</kbd>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Inspector Column */}
        <div className="ciq-dash-side-col">
          <div className="ciq-app-card">
            <div className="ciq-app-card-kicker">ACTIVE WORKSPACE LENS</div>
            <div className="ciq-segmented" role="group" aria-label="Workspace audience lens">
              <button
                type="button"
                aria-pressed={role === "CLIMATE_RESEARCHER"}
                onClick={() => switchRole("CLIMATE_RESEARCHER")}
                data-active={role === "CLIMATE_RESEARCHER" ? "true" : "false"}
                className="ciq-seg-btn"
              >
                Climate Researcher
              </button>
              <button
                type="button"
                aria-pressed={role === "POLICYMAKER"}
                onClick={() => switchRole("POLICYMAKER")}
                data-active={role === "POLICYMAKER" ? "true" : "false"}
                className="ciq-seg-btn"
              >
                Policymaker
              </button>
            </div>
            <p className="ciq-side-note">
              {role === "CLIMATE_RESEARCHER"
                ? "Prioritizes WMO 427 ppm forcing, SLCP calibration, exact QUBO benchmarks, and 500-draw Monte Carlo runs."
                : "Prioritizes EU 2026 / UK 2027 CBAM, Art. 9 foreign ETS deductions, CSV audits, and COP31/SDG levers."}
            </p>
            <div className="ciq-side-actions">
              <button type="button" onClick={() => openGuide("role")} className="ciq-side-btn">
                Role &amp; 12-Language Setup
              </button>
              <button type="button" onClick={() => openGuide("rules")} className="ciq-side-btn">
                Zero-Custody &amp; Compute Scope
              </button>
            </div>
          </div>

          <div className="ciq-app-card">
            <div className="ciq-app-card-kicker">NATIVE APP &amp; OFFLINE ACCESS</div>
            <div className="ciq-runtime-list">
              <div className="ciq-runtime-row">
                <span>Network</span>
                <strong style={{ color: online ? "var(--ciq-signal)" : "#d97706" }}>
                  {online ? "Connected" : "Offline Cache Mode"}
                </strong>
              </div>
              <div className="ciq-runtime-row">
                <span>Platforms</span>
                <strong>PWA · Android APK</strong>
              </div>
              <div className="ciq-runtime-row">
                <span>Languages</span>
                <strong>12 Global + RTL</strong>
              </div>
              <div className="ciq-runtime-row">
                <span>Deep Links</span>
                <strong>#view=map|lab|csv</strong>
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("ciq:open-app-access"))}
              className="ciq-primary-wide-btn"
            >
              Install App / Get Android APK →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
