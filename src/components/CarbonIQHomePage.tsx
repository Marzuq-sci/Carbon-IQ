"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useI18n } from "../lib/i18n";

export type AppNavTarget = "map" | "csv" | "weather" | "lab" | "corridors" | "mission";
type AudienceRole = "CLIMATE_RESEARCHER" | "POLICYMAKER";

const ROLE_KEY = "ciq_audience_role_v4";
const CHECKS_KEY = "ciq_audience_checks_v5";
const MAP_CACHE_KEY = "ciq_maps_climate_state_v1";
const CBAM_KEY = "ciq_cbam_workbench_v2";

interface CachedClimate {
  pm25?: number | null;
  tempC?: number | null;
  windKmh?: number | null;
  modelsLive?: number;
  fetchedUtc?: string;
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
    title: "Calibrate GHG vs. SLCP Forcing & Coastal RH Drift",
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
    title: "Run 5-Step CSV Inventory & 500-Draw Monte Carlo Audit",
    metric: "P10/P50/P90 · CSV/JSON/MD",
    target: "csv",
    shortcut: "3",
  },
  {
    id: "cbam_workbench",
    role: "POLICYMAKER",
    title: "Verify EU 2026 (50t) / UK 2027 (£50k) CBAM Ledger Locks",
    metric: "Default vs. Scrap Actuals",
    target: "corridors",
    shortcut: "6",
  },
  {
    id: "earth_precision",
    role: "BOTH",
    title: "Pinpoint Station Coordinates on 3D Globe / Z22 Flat Map",
    metric: "8-Dec WGS84 · CAMS Plume",
    target: "map",
    shortcut: "2",
  },
  {
    id: "weather_sdg",
    role: "POLICYMAKER",
    title: "Review 4-Model Ensemble & UN SDG Policy Levers",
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
        if (savedRole === "CLIMATE_RESEARCHER" || savedRole === "POLICYMAKER") {
          setRole(savedRole);
        }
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
      if (custom.detail === "CLIMATE_RESEARCHER" || custom.detail === "POLICYMAKER") {
        setRole(custom.detail);
      }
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

  const roleTasks = useMemo(
    () => TASKS.filter((item) => item.role === "BOTH" || item.role === role),
    [role]
  );
  const doneCount = roleTasks.filter((item) => checks[`${role}:${item.id}`]).length;
  const pctDone = roleTasks.length > 0 ? Math.round((doneCount / roleTasks.length) * 100) : 0;

  return (
    <div dir={dir} data-ciq-home-page="true" className="ciq-dash-root">
      {/* Row 1: Live Operational KPI Readouts (App Telemetry Strip, Not Marketing Copy) */}
      <div className="ciq-dash-kpi-grid">
        <button type="button" onClick={() => navTo("map")} className="ciq-dash-kpi">
          <div className="ciq-dash-kpi-top">
            <span className="ciq-dash-kpi-label">ACTIVE STATION</span>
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
          <div className="ciq-dash-kpi-sub">CO2 Forcing · Coastal RH · Exact 2^n Solver</div>
        </button>

        <button type="button" onClick={() => navTo("corridors")} className="ciq-dash-kpi">
          <div className="ciq-dash-kpi-top">
            <span className="ciq-dash-kpi-label">CBAM REGISTER</span>
            <span className="ciq-dash-tag">EU 50t · UK £50k</span>
          </div>
          <div className="ciq-dash-kpi-value">
            {cbamStats.tonnes.toFixed(1)} t · {cbamStats.locked}/{cbamStats.total} Locked
          </div>
          <div className="ciq-dash-kpi-sub">Gate + Hub Weighbridge Pre-Audit Ledger</div>
        </button>

        <button type="button" onClick={() => openGuide("checklist")} className="ciq-dash-kpi">
          <div className="ciq-dash-kpi-top">
            <span className="ciq-dash-kpi-label">WORKFLOW STATUS</span>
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
        {/* Primary Column: Quick Actions + Live Workflow Queue */}
        <div className="ciq-dash-main-col">
          {/* Direct App Launchers */}
          <div className="ciq-app-card">
            <div className="ciq-app-card-head">
              <div>
                <div className="ciq-app-card-kicker">INSTRUMENT LAUNCHER</div>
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
                  { tab: "map" as const, key: "2", title: "3D Earth & Z22 Map", sub: "Globe, Flat Mercator, 8-dec crosshair, CAMS" },
                  { tab: "csv" as const, key: "3", title: "CSV Audit Studio", sub: "Upload .csv -> 500-draw MC -> Receipt & Export" },
                  { tab: "lab" as const, key: "4", title: "Climate Science Lab", sub: "Radiative forcing, RH drift, QUBO + OpenQASM" },
                  { tab: "corridors" as const, key: "6", title: "CBAM & Corridors", sub: "EU 2026 / UK 2027 liability & weighbridge locks" },
                  { tab: "weather" as const, key: "5", title: "4-Model Weather", sub: "ECMWF IFS, AIFS AI, NOAA GFS, DWD ICON" },
                  { tab: "mission" as const, key: "7", title: "UN SDG Policy Map", sub: "SDGs 13, 11, 7, 12, 3, 17 & GST2 alignment" },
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

          {/* Inline Interactive Onboarding & Recurring Sprint Queue */}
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

        {/* Right Inspector Column: Lens Switcher + Fast Actions + Local Storage Integrity */}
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
                ? "Prioritizes radiative forcing, SLCP aerosol calibration, exact QUBO benchmarks, and 500-draw Monte Carlo runs."
                : "Prioritizes EU 2026 / UK 2027 CBAM thresholds, verified scrap provenance, CSV inventory audits, and UN SDG levers."}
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
            <div className="ciq-app-card-kicker">ON-DEVICE RUNTIME</div>
            <div className="ciq-runtime-list">
              <div className="ciq-runtime-row">
                <span>Network</span>
                <strong style={{ color: online ? "var(--ciq-signal)" : "#d97706" }}>
                  {online ? "Connected" : "Offline Cache Mode"}
                </strong>
              </div>
              <div className="ciq-runtime-row">
                <span>CSV Processing</span>
                <strong>100% Client-Side</strong>
              </div>
              <div className="ciq-runtime-row">
                <span>Exact QUBO Limit</span>
                <strong>n ≤ 12 (4,096 states)</strong>
              </div>
              <div className="ciq-runtime-row">
                <span>Custody Model</span>
                <strong>Zero-Custody (Act 987)</strong>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navTo("csv")}
              className="ciq-primary-wide-btn"
            >
              Upload .csv Dataset Now →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
