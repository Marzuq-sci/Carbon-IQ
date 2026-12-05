"use client";

import React, { useEffect, useState } from "react";
import "../styles/carboniq-ui-polish.css";
import { useI18n } from "../lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";
import CarbonIQHomePage from "./CarbonIQHomePage";
import ClimateScienceLabWorkbench from "./ClimateScienceLabWorkbench";
import CsvResultsWizard from "./CsvResultsWizard";
import QuantumResearcherProPanel from "./QuantumResearcherProPanel";
import {
  IconAtom,
  IconBrandMark,
  IconGrid,
  IconCsvUpload,
  IconHome,
  IconMap,
  IconPalette,
  IconPin,
  IconShield,
  IconTarget,
  IconWeather,
} from "./CarbonIQIcons";
import RegistryFaultBoundary from "./RegistryFaultBoundary";
import MissionBridgeBanner from "./MissionBridgeBanner";
import CarbonIQMapsCanvas from "./CarbonIQMapsCanvas";
import GlobalCoordinateEngine from "./GlobalCoordinateEngine";
import HighPrecisionWeatherEngine from "./HighPrecisionWeatherEngine";
import GlobalCorridorPortability from "./GlobalCorridorPortability";
import EuCbamProvenancePanel from "./EuCbamProvenancePanel";

type WorkspaceTab = "home" | "map" | "csv" | "weather" | "lab" | "corridors" | "mission";
type ThemeKey = "harmattan" | "obsidian" | "savanna";

const THEME_STORAGE = "ciq_theme";
const TAB_STORAGE = "ciq_active_tab_v1";

const SDG_QUICK = [
  { n: "13", bg: "#3F7E44", fg: "#FFFFFF" },
  { n: "11", bg: "#FD9D24", fg: "#111827" },
  { n: "7", bg: "#FCC30B", fg: "#111827" },
  { n: "12", bg: "#BF8B2E", fg: "#111827" },
  { n: "3", bg: "#4C9F38", fg: "#FFFFFF" },
  { n: "17", bg: "#19486A", fg: "#FFFFFF" },
];

export default function CarbonIQTabbedWorkspace({
  children,
}: {
  children: React.ReactNode;
}) {
  const { t, dir } = useI18n();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("home");
  const [showAll, setShowAll] = useState<boolean>(false);
  const [theme, setTheme] = useState<ThemeKey>("harmattan");
  const [activePlace, setActivePlace] = useState<string>("Accra, Ghana");
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(false);

  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE) as ThemeKey | null;
      if (savedTheme === "harmattan" || savedTheme === "obsidian" || savedTheme === "savanna") {
        setTheme(savedTheme);
        document.documentElement.setAttribute("data-ciq-theme", savedTheme);
      } else {
        document.documentElement.setAttribute("data-ciq-theme", "harmattan");
      }

      const savedTab = window.localStorage.getItem(TAB_STORAGE) as WorkspaceTab | null;
      if (
        savedTab === "home" ||
        savedTab === "map" ||
        savedTab === "csv" ||
        savedTab === "weather" ||
        savedTab === "lab" ||
        savedTab === "corridors" ||
        savedTab === "mission"
      ) {
        setActiveTab(savedTab);
      }
    } catch {
      // Ignore storage limits
    }

    const syncHash = () => {
      const admin = window.location.hash.toLowerCase() === "#admin";
      setIsAdminRoute(admin);
      if (admin) {
        setActiveTab("lab");
        setShowAll(false);
      }
    };
    syncHash();

    const onCoord = (e: Event) => {
      const custom = e as CustomEvent<{ placeName?: string }>;
      if (custom.detail?.placeName) setActivePlace(custom.detail.placeName);
    };
    const onSwitchTab = (e: Event) => {
      const custom = e as CustomEvent<WorkspaceTab>;
      if (custom.detail) {
        setActiveTab(custom.detail);
        setShowAll(false);
      }
    };

    window.addEventListener("hashchange", syncHash);
    window.addEventListener("ciq:coord-change", onCoord);
    window.addEventListener("ciq:switch-tab", onSwitchTab);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("ciq:coord-change", onCoord);
      window.removeEventListener("ciq:switch-tab", onSwitchTab);
    };
  }, []);

  const selectTheme = (next: ThemeKey) => {
    setTheme(next);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-ciq-theme", next);
    }
    try {
      window.localStorage.setItem(THEME_STORAGE, next);
    } catch {
      // Ignore storage limits
    }
  };

  const selectTab = (next: WorkspaceTab) => {
    setActiveTab(next);
    setShowAll(false);
    try {
      window.localStorage.setItem(TAB_STORAGE, next);
    } catch {
      // Ignore storage limits
    }
  };

  const tabs: Array<{
    id: WorkspaceTab;
    label: string;
    shortLabel: string;
    badge: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "home",
      label: "Home",
      shortLabel: "Home",
      badge: "Start",
      icon: <IconHome size={17} />,
    },
    {
      id: "map",
      label: t.tabMap,
      shortLabel: t.tabMapShort,
      badge: "8-Qubit",
      icon: <IconMap size={17} />,
    },
    {
      id: "csv",
      label: "CSV Studio",
      shortLabel: "CSV",
      badge: "Upload→Pay",
      icon: <IconCsvUpload size={17} />,
    },
    {
      id: "weather",
      label: t.tabWeather,
      shortLabel: t.tabWeatherShort,
      badge: "4-Model AI",
      icon: <IconWeather size={17} />,
    },
    {
      id: "lab",
      label: t.tabLab,
      shortLabel: t.tabLabShort,
      badge: "GHG·SLCP",
      icon: <IconAtom size={17} />,
    },
    {
      id: "corridors",
      label: t.tabCorridors,
      shortLabel: t.tabCorridorsShort,
      badge: "MRV",
      icon: <IconShield size={17} />,
    },
    {
      id: "mission",
      label: t.tabMission,
      shortLabel: t.tabMissionShort,
      badge: "6 Goals",
      icon: <IconTarget size={17} />,
    },
  ];


  useEffect(() => {
    const onNav = (e: Event) => {
      const custom = e as CustomEvent<WorkspaceTab>;
      const target = custom.detail;
      if (
        target === "home" ||
        target === "map" ||
        target === "csv" ||
        target === "weather" ||
        target === "lab" ||
        target === "corridors" ||
        target === "mission"
      ) {
        setShowAll(false);
        setActiveTab(target);
        try {
          window.localStorage.setItem("ciq_workspace_tab_v2", target);
        } catch {
          // Ignore storage limits
        }
      }
    };
    window.addEventListener("ciq:navigate-tab", onNav);
    return () => window.removeEventListener("ciq:navigate-tab", onNav);
  }, []);

  const isVisible = (tabId: WorkspaceTab) =>
    isAdminRoute ? tabId === "lab" : showAll || activeTab === tabId;

  return (
    <div className="ciq-os-root" data-ciq-theme={theme} dir={dir}>
      {!isAdminRoute && (
        <header className="ciq-os-header">
          <div className="ciq-os-header-inner">
            <div className="ciq-os-toprow">
              <div className="ciq-os-brand">
                <IconBrandMark size={30} />
                <div>
                  <div className="ciq-os-brand-title">{t.brandTitle}</div>
                  <div className="ciq-os-brand-sub">
                    {t.brandSub}
                  </div>
                </div>
                <span className="ciq-os-loc-chip">
                  <span className="ciq-live-dot" aria-hidden="true" /><IconPin size={13} />
                  <span>{activePlace}</span>
                </span>
              </div>

              <div className="ciq-os-controls">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("ciq:open-onboarding", { detail: { tab: "playbooks" } }))}
                style={{
                  background: "var(--ciq-surface, #ffffff)",
                  color: "var(--ciq-ink, #111418)",
                  border: "1px solid var(--ciq-border, #dfe2e6)",
                  borderRadius: 6,
                  padding: "4px 10px",
                }}
                className="min-h-[30px] text-[11px] font-semibold"
              >
                {t.onbGuideLabel}
              </button>
                <LanguageSwitcher compact />
                <div className="ciq-os-theme-pill" role="group" aria-label="Theme selector">
                  <span style={{ display: "inline-flex", padding: "0 4px", color: "var(--ciq-muted)" }}>
                    <IconPalette size={14} />
                  </span>
                  {(
                    [
                      { id: "harmattan", label: t.themeLight },
                      { id: "obsidian", label: t.themeDark },
                      { id: "savanna", label: t.themeEco },
                    ] as const
                  ).map((th) => (
                    <button
                      key={th.id}
                      type="button"
                      className="ciq-os-theme-btn"
                      data-active={theme === th.id ? "true" : "false"}
                      onClick={() => selectTheme(th.id)}
                    >
                      {th.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="ciq-os-tabs-bar">
              <div className="ciq-os-tabs-list" role="tablist" aria-label="CarbonIQ workspaces">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={!showAll && activeTab === tab.id}
                    className="ciq-os-tab"
                    onClick={() => selectTab(tab.id)}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                    <span className="ciq-os-tab-badge">{tab.badge}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="ciq-os-all-btn"
                aria-pressed={showAll}
                onClick={() => setShowAll((v) => !v)}
              >
                <IconGrid size={14} />
                <span>{showAll ? t.singleTab : t.showAll}</span>
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Always-visible slim Mission + 6-SDG ribbon on non-Mission tabs */}
      {!isAdminRoute && !showAll && activeTab !== "mission" && (
        <div className="ciq-os-mission-strip">
          <div className="ciq-os-mission-card">
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
              <span
                style={{
                  color: "var(--ciq-signal)",
                  fontSize: 11,
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                {t.globalMissionTag}
              </span>
              <span style={{ fontSize: 12.5, fontWeight: 700 }}>{t.missionTitle}</span>
            </div>
            <button
              type="button"
              onClick={() => selectTab("mission")}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                background: "transparent",
                border: "none",
                cursor: "pointer",
                padding: 0,
              }}
              aria-label="Inspect UN SDG targets"
            >
              {SDG_QUICK.map((s) => (
                <span
                  key={s.n}
                  style={{
                    background: s.bg,
                    color: s.fg,
                    borderRadius: 5,
                    padding: "2px 6px",
                    fontSize: 10,
                    fontWeight: 800,
                    fontFamily: "monospace",
                  }}
                >
                  SDG {s.n}
                </span>
              ))}
            </button>
          </div>
        </div>
      )}

      {/* Tab Panels: CSS-toggled so live state persists AND static out/index.html retains all modules */}
      <div className="ciq-os-panel-stage">
        <div role="tabpanel" hidden={!isVisible("home")} style={{ display: isVisible("home") ? "block" : "none" }}>
          <CarbonIQHomePage />
        </div>

        <div role="tabpanel" hidden={!isVisible("map")} style={{ display: isVisible("map") ? "block" : "none" }}>
          <RegistryFaultBoundary moduleName="Interactive Maps & Qubit Corridor Explorer" storageKeysToClear={["ciq_maps_climate_state_v1"]}><CarbonIQMapsCanvas /></RegistryFaultBoundary>
        </div>

        <div role="tabpanel" hidden={!isVisible("csv")} style={{ display: isVisible("csv") ? "block" : "none" }}>
          <CsvResultsWizard />
        </div>

        <div role="tabpanel" hidden={!isVisible("weather")} style={{ display: isVisible("weather") ? "block" : "none" }}>
          <RegistryFaultBoundary moduleName="High-Precision Weather Super-Ensemble" storageKeysToClear={["ciq_weather_superensemble_v1"]}><HighPrecisionWeatherEngine /></RegistryFaultBoundary>
          <RegistryFaultBoundary moduleName="Global Coordinate & Satellite Engine" storageKeysToClear={["ciq_global_satellite_cache_v1"]}><GlobalCoordinateEngine /></RegistryFaultBoundary>
        </div>

        <div role="tabpanel" hidden={!isVisible("lab")} style={{ display: isVisible("lab") ? "block" : "none" }}>
          <ClimateScienceLabWorkbench />
          <QuantumResearcherProPanel />
          {children}
        </div>

        <div role="tabpanel" hidden={!isVisible("corridors")} style={{ display: isVisible("corridors") ? "block" : "none" }}>
          <div data-ciq-eu-global-shell="true" className="mx-auto max-w-6xl space-y-6 px-4 pb-10 pt-2">
            <GlobalCorridorPortability />
            <EuCbamProvenancePanel />
          </div>
        </div>

        <div role="tabpanel" hidden={!isVisible("mission")} style={{ display: isVisible("mission") ? "block" : "none" }}>
          <RegistryFaultBoundary moduleName="CarbonIQ Mission Bridge"><MissionBridgeBanner /></RegistryFaultBoundary>
        </div>
      </div>

      {/* Native-style Mobile Bottom Tab Dock */}
      {!isAdminRoute && (
        <nav className="ciq-os-mobile-dock" role="tablist" aria-label="Mobile navigation">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={!showAll && activeTab === tab.id}
              className="ciq-os-dock-btn"
              onClick={() => selectTab(tab.id)}
            >
              {tab.icon}
              <span>{tab.shortLabel}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
