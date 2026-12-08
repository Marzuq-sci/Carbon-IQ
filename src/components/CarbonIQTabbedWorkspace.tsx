"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import CarbonIQAccraOperationsHub from "./CarbonIQAccraOperationsHub";
import CarbonIQQuboSitingPanel from "./CarbonIQQuboSitingPanel";
import CarbonIQThemeToggle from "./CarbonIQThemeToggle";
import CarbonIQPipelineContractModal from "./CarbonIQPipelineContractModal";
import CarbonIQFluentCommandPalette from "./CarbonIQFluentCommandPalette";
import CarbonIQMobileDock from "./CarbonIQMobileDock";
import ResearchEcosystemHub from "./ResearchEcosystemHub";
import EcoCycleEcosystemHub from "./EcoCycleEcosystemHub";
import CarbonIQTabIcon from "./CarbonIQTabIcons";
import { useI18n } from "../lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";
import CarbonIQHomePage from "./CarbonIQHomePage";
import CarbonIQMapsCanvas from "./CarbonIQMapsCanvas";
import CsvResultsWizard from "./CsvResultsWizard";
import CarbonIQCommandPalette from "./CarbonIQCommandPalette";
import AppAccessDrawer from "./AppAccessDrawer";
import GlobalCoordinateEngine from "./GlobalCoordinateEngine";
import ClimateScienceLabWorkbench from "./ClimateScienceLabWorkbench";
import QuantumResearcherProPanel from "./QuantumResearcherProPanel";
import GlobalCorridorPortability from "./GlobalCorridorPortability";
import EuCbamProvenancePanel from "./EuCbamProvenancePanel";
import MissionBridgeBanner from "./MissionBridgeBanner";

type WorkspaceTab = "home" | "map" | "csv" | "weather" | "lab" | "corridors" | "mission";
type AppTheme = "obsidian" | "harmattan" | "cobalt" | "terracotta" | "contrast";
type AudienceRole = "CLIMATE_RESEARCHER" | "POLICYMAKER";

const VALID_TABS: WorkspaceTab[] = ["home", "map", "csv", "weather", "lab", "corridors", "mission"];
const TAB_KEY = "ciq_app_tab_v3";
const THEME_KEY = "ciq_app_theme_v3";
const ROLE_KEY = "ciq_audience_role_v4";

function isWorkspaceTab(v: string | null | undefined): v is WorkspaceTab {
  return !!v && (VALID_TABS as string[]).includes(v);
}

function readUrlTab(): WorkspaceTab | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const qView = params.get("view")?.toLowerCase();
  if (isWorkspaceTab(qView)) return qView;
  const m = window.location.hash.toLowerCase().match(/^#view=(home|map|csv|weather|lab|corridors|mission)$/);
  return m ? (m[1] as WorkspaceTab) : null;
}

function NavIcon({ id }: { id: WorkspaceTab | "more" | "search" | "menu" | "guide" }) {
  const p = {
    width: 17,
    height: 17,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.85,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (id === "home") {
    return (
      <svg {...p}>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    );
  }
  if (id === "map") {
    return (
      <svg {...p}>
        <circle cx="12" cy="12" r="9" />
        <path d="M3.6 9h16.8M3.6 15h16.8" />
        <path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
      </svg>
    );
  }
  if (id === "csv") {
    return (
      <svg {...p}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <path d="M12 18v-6M9 15l3-3 3 3" />
      </svg>
    );
  }
  if (id === "lab") {
    return (
      <svg {...p}>
        <path d="M9 3h6M10 3v6.5L5.2 18.4A2 2 0 0 0 7 21h10a2 2 0 0 0 1.8-2.6L14 9.5V3" />
        <path d="M8.5 14h7" />
      </svg>
    );
  }
  if (id === "weather") {
    return (
      <svg {...p}>
        <path d="M17.5 19H9a5 5 0 0 1-.8-9.9A6 6 0 0 1 19.7 11a4 4 0 0 1-2.2 8Z" />
      </svg>
    );
  }
  if (id === "corridors") {
    return (
      <svg {...p}>
        <path d="M12 3 4 7v6c0 5 3.5 7.5 8 9 4.5-1.5 8-4 8-9V7l-8-4Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }
  if (id === "mission") {
    return (
      <svg {...p}>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="4" />
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
      </svg>
    );
  }
  if (id === "search") {
    return (
      <svg {...p}>
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
    );
  }
  if (id === "guide") {
    return (
      <svg {...p}>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.5 9a2.5 2.5 0 0 1 5 .8c0 1.7-2.5 2.2-2.5 3.7" />
        <circle cx="12" cy="17.2" r="0.6" fill="currentColor" />
      </svg>
    );
  }
  if (id === "menu") {
    return (
      <svg {...p}>
        <line x1="3" y1="6" x2="21" y2="6" />
        <line x1="3" y1="12" x2="21" y2="12" />
        <line x1="3" y1="18" x2="21" y2="18" />
      </svg>
    );
  }
  return (
    <svg {...p}>
      <circle cx="5" cy="12" r="1.5" fill="currentColor" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      <circle cx="19" cy="12" r="1.5" fill="currentColor" />
    </svg>
  );
}

export default function CarbonIQTabbedWorkspace({ children }: { children: React.ReactNode }) {
  const { t, dir } = useI18n();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("home");
  const [homePane, setHomePane] = useState<"workspace" | "operations" | "ecosystem">("workspace");
  const [visitedTabs, setVisitedTabs] = useState<Record<WorkspaceTab, boolean>>({
    home: true,
    map: false,
    csv: false,
    weather: false,
    lab: false,
    corridors: false,
    mission: false,
  });
  const [theme, setTheme] = useState<AppTheme>("harmattan");
  const [role, setRole] = useState<AudienceRole>("CLIMATE_RESEARCHER");
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState<boolean>(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState<boolean>(false);
  const [largeFont, setLargeFont] = useState<boolean>(false);
  const [moreSheetOpen, setMoreSheetOpen] = useState<boolean>(false);
  const [online, setOnline] = useState<boolean>(true);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [activePin, setActivePin] = useState<{ label: string; lat: number; lng: number }>({
    label: "Accra, Ghana",
    lat: 5.6037,
    lng: -0.1870,
  });

  const headerRef = useRef<HTMLElement | null>(null);

  const selectTab = useCallback((next: WorkspaceTab) => {
    setActiveTab(next);
    setVisitedTabs((prev) => (prev[next] ? prev : { ...prev, [next]: true }));
    setMoreSheetOpen(false);
    setMoreMenuOpen(false);
    setToolsMenuOpen(false);
    try {
      window.localStorage.setItem(TAB_KEY, next);
      if (window.location.hash.toLowerCase() !== "#admin") {
        const targetHash = `#view=${next}`;
        if (window.location.hash !== targetHash) {
          window.history.pushState(null, "", `${window.location.pathname}${targetHash}`);
        }
      }
    } catch {
      // Ignore storage or history limits
    }
    if (next === "map") {
      requestAnimationFrame(() => {
        window.dispatchEvent(new Event("resize"));
      });
    }
  }, []);

  const selectTheme = useCallback((next: AppTheme) => {
    setTheme(next);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore storage limits
    }
  }, []);

  const selectRole = useCallback((next: AudienceRole) => {
    setRole(next);
    try {
      window.localStorage.setItem(ROLE_KEY, next);
    } catch {
      // Ignore storage limits
    }
    window.dispatchEvent(new CustomEvent<AudienceRole>("ciq:audience-change", { detail: next }));
  }, []);

  useEffect(() => {
    const syncFromUrl = () => {
      if (typeof window === "undefined") return;
      const h = window.location.hash.toLowerCase();
      setIsAdmin(h === "#admin");
      const urlTab = readUrlTab();
      if (urlTab) {
        setActiveTab(urlTab);
        setVisitedTabs((prev) => (prev[urlTab] ? prev : { ...prev, [urlTab]: true }));
      }
    };

    const initialUrlTab = readUrlTab();
    syncFromUrl();

    try {
      // URL deep-link always wins over saved localStorage tab
      if (!initialUrlTab) {
        const savedTab = window.localStorage.getItem(TAB_KEY);
        if (isWorkspaceTab(savedTab)) {
          setActiveTab(savedTab);
          setVisitedTabs((prev) => (prev[savedTab] ? prev : { ...prev, [savedTab]: true }));
        }
      }
      const savedTheme = window.localStorage.getItem(THEME_KEY) as AppTheme | null;
      if (savedTheme === "obsidian" || savedTheme === "harmattan" || savedTheme === "terracotta") {
        setTheme(savedTheme);
      }
      const savedRole = window.localStorage.getItem(ROLE_KEY);
      if (savedRole === "CLIMATE_RESEARCHER" || savedRole === "POLICYMAKER") {
        setRole(savedRole);
      }
    } catch {
      // Ignore storage limits
    }

    setOnline(typeof navigator !== "undefined" ? navigator.onLine : true);

    const onNav = (e: Event) => {
      const target = (e as CustomEvent<WorkspaceTab>).detail;
      if (isWorkspaceTab(target)) selectTab(target);
    };
    const onTheme = (e: Event) => {
      const next = (e as CustomEvent<AppTheme>).detail;
      if (next === "obsidian" || next === "harmattan" || next === "terracotta") selectTheme(next);
    };
    const onAudience = (e: Event) => {
      const next = (e as CustomEvent<AudienceRole>).detail;
      if (next === "CLIMATE_RESEARCHER" || next === "POLICYMAKER") setRole(next);
    };
    const onCoord = (e: Event) => {
      const detail = (e as CustomEvent<{ lat: number; lng: number; placeName?: string }>).detail;
      if (detail && Number.isFinite(detail.lat) && Number.isFinite(detail.lng)) {
        setActivePin({
          label: detail.placeName || `${detail.lat.toFixed(4)}, ${detail.lng.toFixed(4)}`,
          lat: detail.lat,
          lng: detail.lng,
        });
      }
    };
    const onNet = () => setOnline(navigator.onLine);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSidebarOpen(false);
        setMoreMenuOpen(false);
        setToolsMenuOpen(false);
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      const editable = (e.target as HTMLElement | null)?.isContentEditable;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || editable) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "1") selectTab("home");
      else if (e.key === "2") selectTab("map");
      else if (e.key === "3") selectTab("csv");
      else if (e.key === "4") selectTab("lab");
      else if (e.key === "5") selectTab("weather");
      else if (e.key === "6") selectTab("corridors");
      else if (e.key === "7") selectTab("mission");
      else if (e.key === "?") {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("ciq:open-onboarding", { detail: { tab: "playbooks" } }));
      }
    };

    const onDocClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
        setToolsMenuOpen(false);
      }
    };

    window.addEventListener("hashchange", syncFromUrl);
    window.addEventListener("popstate", syncFromUrl);
    window.addEventListener("ciq:navigate-tab", onNav);
    window.addEventListener("ciq:theme-change", onTheme);
    window.addEventListener("ciq:audience-change", onAudience);
    window.addEventListener("ciq:coord-change", onCoord);
    window.addEventListener("online", onNet);
    window.addEventListener("offline", onNet);
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDocClick);

    return () => {
      window.removeEventListener("hashchange", syncFromUrl);
      window.removeEventListener("popstate", syncFromUrl);
      window.removeEventListener("ciq:navigate-tab", onNav);
      window.removeEventListener("ciq:theme-change", onTheme);
      window.removeEventListener("ciq:audience-change", onAudience);
      window.removeEventListener("ciq:coord-change", onCoord);
      window.removeEventListener("online", onNet);
      window.removeEventListener("offline", onNet);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDocClick);
    };
  }, [selectTab, selectTheme]);

  if (isAdmin) {
    return <>{children}</>;
  }

  const navItems: Array<{
    id: WorkspaceTab;
    section: "WORKSPACE" | "INSTRUMENTS";
    label: string;
    shortLabel: string;
    badge: string;
    shortcut: string;
  }> = [
    { id: "home", section: "WORKSPACE", label: "Dashboard", shortLabel: "Home", badge: "Live", shortcut: "1" },
    { id: "map", section: "WORKSPACE", label: t.tabMap, shortLabel: t.tabMapShort, badge: "3D", shortcut: "2" },
    { id: "csv", section: "WORKSPACE", label: "CSV Studio", shortLabel: "CSV", badge: "5-Step", shortcut: "3" },
    { id: "lab", section: "INSTRUMENTS", label: t.tabLab, shortLabel: t.tabLabShort, badge: "QUBO", shortcut: "4" },
    { id: "weather", section: "INSTRUMENTS", label: t.tabWeather, shortLabel: t.tabWeatherShort, badge: "4-Mod", shortcut: "5" },
    { id: "corridors", section: "INSTRUMENTS", label: t.tabCorridors, shortLabel: t.tabCorridorsShort, badge: "CBAM", shortcut: "6" },
    { id: "mission", section: "INSTRUMENTS", label: t.tabMission, shortLabel: t.tabMissionShort, badge: "SDGs", shortcut: "7" },
  ];

  const primaryTopTabs = navItems.slice(0, 4);
  const secondaryTopTabs = navItems.slice(4);
  const secondaryActive = secondaryTopTabs.some((i) => i.id === activeTab);
  const activeMeta = navItems.find((n) => n.id === activeTab) || navItems[0];

  return (
    <div
      dir={dir}
      data-ciq-theme={theme}
      data-ciq-app-shell="true"
      data-sidebar-open={sidebarOpen ? "true" : "false"}
      data-large-font={largeFont ? "true" : "false"}
      className="ciq-app-frame"
    >
      <a href="#ciq-main-viewport" className="ciq-skip-link">Skip to workspace</a>
      <span className="sr-only" aria-live="polite">{activeMeta.label}</span>

      {sidebarOpen && (
        <div
          className="ciq-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* 1. Clean Slide-Over Navigation Drawer (Hidden by Default, Always Full Labels When Open) */}
      <aside className="ciq-app-sidebar" aria-label="Primary App Navigation">
        <div className="ciq-side-brand">
          <div className="ciq-app-mark" aria-hidden="true">CQ</div>
          <div className="ciq-side-brand-text">
            <div className="ciq-side-brand-name">CarbonIQ</div>
            <div className="ciq-side-brand-ver">Climate OS Â· v3.0</div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="ciq-side-close-btn"
            aria-label="Close navigation drawer"
            title="Close navigation drawer"
          >
            âœ•
          </button>
        </div>

        <nav className="ciq-side-nav">
          {(["WORKSPACE", "INSTRUMENTS"] as const).map((group) => (
            <div key={group} className="ciq-side-group">
              <div className="ciq-side-group-label">{group}</div>
              {navItems
                .filter((i) => i.section === group)
                .map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={item.label}
                      aria-current={active ? "page" : undefined}
                      data-active={active ? "true" : "false"}
                      onClick={() => {
                        selectTab(item.id);
                        setSidebarOpen(false);
                      }}
                      className="ciq-side-item"
                      data-tab={item.id}
                      aria-label={item.label || item.shortLabel}
                    >
                      <span className="ciq-side-item-left">
                        <span className="ciq-tab-medallion">
                          <CarbonIQTabIcon id={item.id} size={15} />
                        </span>
                        <span className="ciq-side-item-label">{item.label}</span>
                      </span>
                      <span className="ciq-side-item-kbd">{item.shortcut}</span>
                    </button>
                  );
                })}
            </div>
          ))}
        </nav>

        <div className="ciq-side-footer">
          <div className="ciq-side-role-toggle" role="group" aria-label="Role switcher">
            <button
              type="button"
              data-active={role === "CLIMATE_RESEARCHER" ? "true" : "false"}
              onClick={() => selectRole("CLIMATE_RESEARCHER")}
              className="ciq-mini-seg"
            >
              Researcher
            </button>
            <button
              type="button"
              data-active={role === "POLICYMAKER" ? "true" : "false"}
              onClick={() => selectRole("POLICYMAKER")}
              className="ciq-mini-seg"
            >
              Policy
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setSidebarOpen(false);
              window.dispatchEvent(new CustomEvent("ciq:open-onboarding", { detail: { tab: "playbooks" } }));
            }}
            title="Quick Start & Playbooks (?)"
            className="ciq-side-util-btn"
          >
            <NavIcon id="guide" />
            <span>{t.onbGuideLabel} &amp; Playbooks</span>
          </button>

          <div className="ciq-side-prefs">
            <div className="ciq-side-theme-row" role="group" aria-label="Theme">
              {(
                [
                  { id: "obsidian", label: "Dark" },
                  { id: "harmattan", label: "Light" },
                  { id: "terracotta", label: "Warm" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-active={theme === opt.id ? "true" : "false"}
                  onClick={() => selectTheme(opt.id)}
                  className="ciq-mini-seg"
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <LanguageSwitcher compact />
          </div>
        </div>

        <div className="ciq-side-eco-section">
          <div className="ciq-side-eco-heading">Connected Ecosystem</div>
          <a
            href="https://eco-cycle-app-iota.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="ciq-side-ext-link"
            title="Open EcoCycle Sister App"
          >
            <span className="ciq-tab-medallion" style={{ background: "rgba(16,185,129,0.18)", borderColor: "rgba(16,185,129,0.5)" }} aria-hidden="true">â™»</span>
            <span className="ciq-side-label">EcoCycle App</span>
            <span className="ciq-side-ext-arrow" aria-hidden="true">â†—</span>
          </a>
          <a
            href="https://www.akofresh.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="ciq-side-ext-link"
            title="AkoFresh Solar Cold Chain (External Ecosystem Reference)"
          >
            <span className="ciq-tab-medallion" style={{ background: "rgba(245,158,11,0.18)", borderColor: "rgba(245,158,11,0.5)" }} aria-hidden="true">â„</span>
            <span className="ciq-side-label">AkoFresh Cold Chain</span>
            <span className="ciq-side-ext-arrow" aria-hidden="true">â†—</span>
          </a>
          <a
            href="https://recycleupghana.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="ciq-side-ext-link"
            title="Recycle Up! Ghana (External Ecosystem Reference)"
          >
            <span className="ciq-tab-medallion" style={{ background: "rgba(34,197,94,0.18)", borderColor: "rgba(34,197,94,0.5)" }} aria-hidden="true">ðŸŒ±</span>
            <span className="ciq-side-label">Recycle Up! Ghana</span>
            <span className="ciq-side-ext-arrow" aria-hidden="true">â†—</span>
          </a>
        </div>

        <div className="ciq-side-eco-section ciq-side-research-eco">
          <div className="ciq-side-eco-heading">Research &amp; Compute</div>
          <button
            type="button"
            onClick={() => {
              selectTab("lab");
              setSidebarOpen(false);
            }}
            className="ciq-side-ext-link"
            style={{ width: "100%", border: "none", background: "transparent", cursor: "pointer" }}
            title="Open Monte Carlo, QUBO & Scientific Compute Ecosystem"
          >
            <span className="ciq-tab-medallion" style={{ background: "rgba(168,85,247,0.18)", borderColor: "rgba(168,85,247,0.5)" }} aria-hidden="true">âš›</span>
            <span className="ciq-side-label">Research Ecosystem</span>
            <span className="ciq-side-ext-arrow" aria-hidden="true">â†’</span>
          </button>
          <a
            href="https://colab.research.google.com/github/Marzuq-sci/carboniq-accra-routing/blob/main/notebooks/02_Algorithm_Benchmark_Colab.ipynb"
            target="_blank"
            rel="noopener noreferrer"
            className="ciq-side-ext-link"
            title="Launch CarbonIQ Monte Carlo & QUBO Explorer on Google Colab"
          >
            <span className="ciq-tab-medallion" style={{ background: "rgba(56,189,248,0.18)", borderColor: "rgba(56,189,248,0.5)" }} aria-hidden="true">âˆ‘</span>
            <span className="ciq-side-label">Colab GPU Explorer</span>
            <span className="ciq-side-ext-arrow" aria-hidden="true">â†—</span>
          </a>
          <a
            href="https://github.com/Marzuq-sci/carboniq-accra-routing"
            target="_blank"
            rel="noopener noreferrer"
            className="ciq-side-ext-link"
            title="CarbonIQ Reproducible Benchmarks Repository"
          >
            <span className="ciq-tab-medallion" style={{ background: "rgba(99,102,241,0.18)", borderColor: "rgba(99,102,241,0.5)" }} aria-hidden="true">{}</span>
            <span className="ciq-side-label">Benchmarks Repo</span>
            <span className="ciq-side-ext-arrow" aria-hidden="true">â†—</span>
          </a>
        </div>
      </aside>

      {/* 2. Calm, Non-Clipping Top Navigation Bar */}
      <header ref={headerRef} className="ciq-app-topbar">
        <div className="ciq-topbar-left">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="ciq-icon-btn"
            aria-expanded={sidebarOpen}
            aria-label={sidebarOpen ? "Close menu" : "Open menu"}
            title="Navigation & Ecosystem Menu"
          >
            <NavIcon id="menu" />
          </button>

          <button
            type="button"
            onClick={() => selectTab("home")}
            className="ciq-brand-inline"
            title="CarbonIQ Home"
          >
            <span className="ciq-brand-pill" aria-hidden="true">CQ</span>
            <span>CarbonIQ</span>
          </button>

          <nav className="ciq-page-links ciq-desktop-only" aria-label="Primary sections">
            {primaryTopTabs.map((item) => (
              <button
                key={item.id}
                type="button"
                data-active={activeTab === item.id ? "true" : "false"}
                onClick={() => selectTab(item.id)}
                className="ciq-page-link-btn"
                data-tab={item.id}
                title={item.label}
              >
                <CarbonIQTabIcon id={item.id} size={15} />
                <span>{item.shortLabel}</span>
              </button>
            ))}

            <div className="ciq-menu-wrap">
              <button
                type="button"
                className="ciq-page-link-btn"
                data-active={secondaryActive || moreMenuOpen ? "true" : "false"}
                aria-expanded={moreMenuOpen}
                onClick={() => {
                  setMoreMenuOpen((v) => !v);
                  setToolsMenuOpen(false);
                }}
              >
                <span>{secondaryActive ? activeMeta.shortLabel : "More"} â–¾</span>
              </button>
              {moreMenuOpen && (
                <div className="ciq-popover-menu" role="menu">
                  {secondaryTopTabs.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitem"
                      data-active={activeTab === item.id ? "true" : "false"}
                      onClick={() => selectTab(item.id)}
                      className="ciq-popover-item"
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                        <CarbonIQTabIcon id={item.id} size={15} />
                        <span>{item.label}</span>
                      </span>
                      <span style={{ fontSize: 11, opacity: 0.65 }}>{item.badge}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </nav>
        </div>

        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("ciq:open-palette"))}
          className="ciq-cmd-trigger"
          aria-label="Open Command Palette"
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, overflow: "hidden" }}>
            <NavIcon id="search" />
            <span className="ciq-cmd-trigger-text" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              Search cities or tools...
            </span>
          </span>
          <kbd className="ciq-kbd ciq-desktop-only">Ctrl+K</kbd>
        </button>

        <div className="ciq-topbar-right">
          <CarbonIQThemeToggle />

          <a
            href="https://eco-cycle-app-iota.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="ciq-ecocycle-top-link ciq-desktop-only"
            title="Open EcoCycle AI Waste Scanner & Circular Marketplace"
          >
            <span aria-hidden="true">â™»</span>
            <span>EcoCycle â†—</span>
          </a>

          <div className="ciq-menu-wrap">
            <button
              type="button"
              className="ciq-inline-btn"
              aria-expanded={toolsMenuOpen}
              onClick={() => {
                setToolsMenuOpen((v) => !v);
                setMoreMenuOpen(false);
              }}
              title="Specs, Font Size, Quick Start & APK"
            >
              Tools â–¾
            </button>
            {toolsMenuOpen && (
              <div className="ciq-popover-menu" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="ciq-popover-item"
                  onClick={() => {
                    setToolsMenuOpen(false);
                    window.dispatchEvent(new CustomEvent("ciq-open-specs-modal", { detail: { tab: "formats" } }));
                  }}
                >
                  <span>Specs &amp; 10 Free Passes</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="ciq-popover-item"
                  onClick={() => {
                    setLargeFont((v) => !v);
                    setToolsMenuOpen(false);
                  }}
                >
                  <span>Text Size: {largeFont ? "Large (A+)" : "Standard (A)"}</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="ciq-popover-item"
                  onClick={() => {
                    setToolsMenuOpen(false);
                    window.dispatchEvent(new CustomEvent("ciq:open-onboarding", { detail: { tab: "tour" } }));
                  }}
                >
                  <span>Quick Start Guide</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="ciq-popover-item"
                  onClick={() => {
                    setToolsMenuOpen(false);
                    window.dispatchEvent(new Event("ciq:open-app-access"));
                  }}
                >
                  <span>Install App / Android APK</span>
                </button>
                <div className="ciq-popover-divider" />
                <button
                  type="button"
                  role="menuitem"
                  className="ciq-popover-item"
                  onClick={() => selectTab("map")}
                >
                  <span>Active Pin: {activePin.label}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 3. Independently Scrollable Application Viewport (Heavy Modules Lazy-Mounted on First Visit) */}
      <main id="ciq-main-viewport" className="ciq-app-viewport">
        <div className="ciq-app-stage">
          <div role="tabpanel" hidden={activeTab !== "home"} style={{ display: activeTab === "home" ? "block" : "none" }}>
            <div className="ciq-home-seg-wrap">
              <div className="ciq-segmented" role="tablist" aria-label="Home workspace mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={homePane === "workspace"}
                  data-active={homePane === "workspace" ? "true" : "false"}
                  onClick={() => setHomePane("workspace")}
                >
                  Workspace
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={homePane === "operations"}
                  data-active={homePane === "operations" ? "true" : "false"}
                  onClick={() => setHomePane("operations")}
                >
                  EV Operations
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={homePane === "ecosystem"}
                  data-active={homePane === "ecosystem" ? "true" : "false"}
                  onClick={() => setHomePane("ecosystem")}
                >
                  Ecosystem
                </button>
              </div>
            </div>
            {homePane === "workspace" && (
              <CarbonIQHomePage
                onSelectTab={(target) => selectTab(target)}
                onOpenOperations={() => setHomePane("operations")}
              />
            )}
            {homePane === "operations" && (
              <CarbonIQAccraOperationsHub onSelectTab={(id) => selectTab(id as WorkspaceTab)} />
            )}
            {homePane === "ecosystem" && <EcoCycleEcosystemHub />}
          </div>

          {visitedTabs.map && (
            <div role="tabpanel" hidden={activeTab !== "map"} style={{ display: activeTab === "map" ? "block" : "none" }}>
              <CarbonIQMapsCanvas />
            </div>
          )}

          {visitedTabs.csv && (
            <div role="tabpanel" hidden={activeTab !== "csv"} style={{ display: activeTab === "csv" ? "block" : "none" }}>
              <CsvResultsWizard />
            </div>
          )}

          {visitedTabs.lab && (
            <div role="tabpanel" hidden={activeTab !== "lab"} style={{ display: activeTab === "lab" ? "block" : "none" }}>
              <ClimateScienceLabWorkbench />
              <QuantumResearcherProPanel />
              <CarbonIQQuboSitingPanel />
              <ResearchEcosystemHub />
              {children}
            </div>
          )}

          {visitedTabs.weather && (
            <div role="tabpanel" hidden={activeTab !== "weather"} style={{ display: activeTab === "weather" ? "block" : "none" }}>
              <GlobalCoordinateEngine />
            </div>
          )}

          {visitedTabs.corridors && (
            <div role="tabpanel" hidden={activeTab !== "corridors"} style={{ display: activeTab === "corridors" ? "block" : "none" }}>
              <div style={{ maxWidth: 1220, margin: "0 auto", padding: "12px 16px 24px" }}>
                <GlobalCorridorPortability />
                <EuCbamProvenancePanel />
              </div>
            </div>
          )}

          {visitedTabs.mission && (
            <div role="tabpanel" hidden={activeTab !== "mission"} style={{ display: activeTab === "mission" ? "block" : "none" }}>
              <MissionBridgeBanner />
            </div>
          )}
        </div>
      </main>

      {/* 4. Technical Telemetry Status Bar (Hidden on Home so First-Time Users See a Clean Screen) */}
      {activeTab !== "home" && (
        <footer className="ciq-app-statusbar" aria-label="Application Status Bar">
          <div className="ciq-status-left">
            <span className="ciq-status-item">
              <span className="ciq-live-dot" style={{ background: online ? "var(--ciq-signal)" : "#f59e0b" }} />
              {online ? "ONLINE" : "OFFLINE CACHE"}
            </span>
            <span className="ciq-status-item">
              LENS: {role === "CLIMATE_RESEARCHER" ? "CLIMATE RESEARCHER" : "POLICYMAKER"}
            </span>
            <span className="ciq-status-item">
              WGS84 {activePin.lat.toFixed(6)}, {activePin.lng.toFixed(6)}
            </span>
          </div>
          <div className="ciq-status-right">
            <span className="ciq-status-item">ZERO-CUSTODY PQC</span>
            <span className="ciq-status-item">1-7 VIEWS Â· CTRL+K COMMANDS Â· ? GUIDE</span>
          </div>
        </footer>
      )}

      {/* 5. Native Mobile / Android APK 5-Tab Bottom Bar (Single Clean Icon per Tab) */}
      <nav className="ciq-mobile-tabbar" aria-label="Mobile App Navigation">
        {(
          [
            { id: "home", label: "Home" },
            { id: "map", label: t.tabMapShort },
            { id: "csv", label: "CSV" },
            { id: "lab", label: t.tabLabShort },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id && !moreSheetOpen;
          return (
            <button
              key={tab.id}
              type="button"
              data-active={active ? "true" : "false"}
              onClick={() => selectTab(tab.id)}
              className="ciq-mobile-tab-btn"
              data-tab={tab.id}
            >
              <CarbonIQTabIcon id={tab.id} size={17} />
              <span>{tab.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          data-active={
            moreSheetOpen || activeTab === "weather" || activeTab === "corridors" || activeTab === "mission"
              ? "true"
              : "false"
          }
          onClick={() => setMoreSheetOpen((v) => !v)}
          className="ciq-mobile-tab-btn"
          data-tab="weather"
        >
          <NavIcon id="more" />
          <span>More</span>
        </button>
      </nav>

      {/* 6. Native Mobile Slide-Up More Sheet */}
      {moreSheetOpen && (
        <div className="ciq-sheet-backdrop" onClick={() => setMoreSheetOpen(false)}>
          <div className="ciq-sheet-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="ciq-sheet-handle" aria-hidden="true" />
            <div className="ciq-sheet-title">Modules &amp; App Preferences</div>
            <div className="ciq-sheet-grid">
              <button type="button" onClick={() => selectTab("weather")} className="ciq-sheet-item">
                <NavIcon id="weather" />
                <span>{t.tabWeather}</span>
              </button>
              <button type="button" onClick={() => selectTab("corridors")} className="ciq-sheet-item">
                <NavIcon id="corridors" />
                <span>{t.tabCorridors}</span>
              </button>
              <button type="button" onClick={() => selectTab("mission")} className="ciq-sheet-item">
                <NavIcon id="mission" />
                <span>{t.tabMission}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMoreSheetOpen(false);
                  window.dispatchEvent(new CustomEvent("ciq:open-onboarding", { detail: { tab: "playbooks" } }));
                }}
                className="ciq-sheet-item"
              >
                <NavIcon id="guide" />
                <span>{t.onbGuideLabel} &amp; Playbooks</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setMoreSheetOpen(false);
                window.dispatchEvent(new Event("ciq:open-app-access"));
              }}
              className="ciq-primary-wide-btn"
              style={{ marginTop: 0, marginBottom: 12 }}
            >
              Install App / Download Android APK
            </button>
            <div className="ciq-sheet-controls">
              <div className="ciq-side-role-toggle">
                <button
                  type="button"
                  data-active={role === "CLIMATE_RESEARCHER" ? "true" : "false"}
                  onClick={() => selectRole("CLIMATE_RESEARCHER")}
                  className="ciq-mini-seg"
                >
                  Climate Researcher
                </button>
                <button
                  type="button"
                  data-active={role === "POLICYMAKER" ? "true" : "false"}
                  onClick={() => selectRole("POLICYMAKER")}
                  className="ciq-mini-seg"
                >
                  Policymaker
                </button>
              </div>
              <div className="ciq-side-theme-row">
                {(
                  [
                    { id: "obsidian", label: "Dark" },
                    { id: "harmattan", label: "Light" },
                    { id: "terracotta", label: "Warm" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    data-active={theme === opt.id ? "true" : "false"}
                    onClick={() => selectTheme(opt.id)}
                    className="ciq-mini-seg"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <LanguageSwitcher compact />
            </div>
          </div>
        </div>
      )}

      {/* 7. Global Command Palettes & Modals */}
      <CarbonIQCommandPalette />
      <AppAccessDrawer />
      <CarbonIQFluentCommandPalette activeTab={activeTab} onSelect={(id) => selectTab(id)} />
      <CarbonIQPipelineContractModal />
      <CarbonIQMobileDock activeTab={activeTab} onSelect={(id) => selectTab(id)} />
    </div>
  );
}