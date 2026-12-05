"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useI18n } from "../lib/i18n";
import CarbonIQHomePage from "./CarbonIQHomePage";
import NewUserOnboarding, { type AudienceRole, type OnboardingTab } from "./NewUserOnboarding";
import AppAccessDrawer from "./AppAccessDrawer";
import CarbonIQCommandPalette from "./CarbonIQCommandPalette";
import LanguageSwitcher from "./LanguageSwitcher";
import QuantumCarbonOptimizer from "./QuantumCarbonOptimizer";
import QuantumResearcherProPanel from "./QuantumResearcherProPanel";
import MomoCheckoutFulfillment from "./MomoCheckoutFulfillment";

export type WorkspaceTab = "home" | "map" | "csv" | "weather" | "lab" | "corridors" | "mission";
export type AppTheme = "obsidian" | "harmattan" | "cobalt" | "terracotta" | "contrast";

interface NavItem {
  id: WorkspaceTab;
  label: string;
  shortLabel: string;
  emoji: string;
  iconColor: string;
  badge?: string;
}

const SIDEBAR_OPEN_KEY = "ciq_app_sidebar_open_v2";
const ROLE_KEY = "ciq_audience_role_v4";
const THEME_KEY = "ciq_app_theme_v1";
const FONT_SCALE_KEY = "ciq_large_font_v1";

const THEME_OPTIONS: Array<{ id: AppTheme; label: string; swatch: string }> = [
  { id: "obsidian", label: "Dark", swatch: "#10b981" },
  { id: "harmattan", label: "Light", swatch: "#14532d" },
  { id: "cobalt", label: "Cobalt", swatch: "#38bdf8" },
  { id: "terracotta", label: "Warm", swatch: "#b45309" },
  { id: "contrast", label: "High-C", swatch: "#0f766e" },
];

export default function CarbonIQTabbedWorkspace({ children }: { children?: React.ReactNode }) {
  const { t, dir } = useI18n();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("home");
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [largeFont, setLargeFont] = useState<boolean>(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState<boolean>(false);
  const [paletteOpen, setPaletteOpen] = useState<boolean>(false);
  const [role, setRole] = useState<AudienceRole>("CLIMATE_RESEARCHER");
  const [theme, setTheme] = useState<AppTheme>("obsidian");
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [coordsLabel, setCoordsLabel] = useState<string>("WGS84 5.60370, -0.18700");

  const navItems: NavItem[] = useMemo(
    () => [
      { id: "home", label: "Dashboard", shortLabel: "Home", emoji: "🧭", iconColor: "#34d399" },
      { id: "map", label: "3D Earth & Map", shortLabel: "Earth", emoji: "🌍", iconColor: "#38bdf8" },
      { id: "csv", label: "CSV Studio", shortLabel: "CSV", emoji: "📊", iconColor: "#fbbf24" },
      { id: "lab", label: "Climate Research Lab", shortLabel: "Research", emoji: "⚛️", iconColor: "#c084fc", badge: "QUBO" },
      { id: "weather", label: "4-Model Weather", shortLabel: "Weather", emoji: "🌦️", iconColor: "#60a5fa" },
      { id: "corridors", label: "CBAM & Corridors", shortLabel: "CBAM", emoji: "🛡️", iconColor: "#fb923c" },
      { id: "mission", label: "Mission & SDGs", shortLabel: "SDGs", emoji: "🎯", iconColor: "#f472b6" },
    ],
    [t]
  );

  const selectTab = useCallback((next: WorkspaceTab) => {
    setActiveTab(next);
    setMobileMoreOpen(false);
    setSidebarOpen(false);
    if (typeof window !== "undefined") {
      try {
        const url = new URL(window.location.href);
        url.hash = next === "home" ? "" : `view=${next}`;
        window.history.replaceState(null, "", url.toString());
      } catch {
        // Ignore history restrictions
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
      requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
    }
  }, []);

  const applyTheme = useCallback((next: AppTheme) => {
    setTheme(next);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-ciq-theme", next);
      document.body?.setAttribute("data-ciq-theme", next);
    }
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore storage limits
    }
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_OPEN_KEY, next ? "1" : "0");
      } catch {
        // Ignore storage limits
      }
      requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
      return next;
    });
  }, []);

  const toggleFontSize = useCallback(() => {
    setLargeFont((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(FONT_SCALE_KEY, next ? "1" : "0");
      } catch {
        // Ignore storage limits
      }
      return next;
    });
  }, []);

  const toggleRole = useCallback(() => {
    const next: AudienceRole = role === "CLIMATE_RESEARCHER" ? "POLICYMAKER" : "CLIMATE_RESEARCHER";
    setRole(next);
    try {
      window.localStorage.setItem(ROLE_KEY, next);
    } catch {
      // Ignore storage limits
    }
    window.dispatchEvent(new CustomEvent<AudienceRole>("ciq:audience-change", { detail: next }));
  }, [role]);

  const openOnboarding = useCallback((tab: OnboardingTab = "tour") => {
    setSidebarOpen(false);
    setMobileMoreOpen(false);
    window.dispatchEvent(new CustomEvent("ciq:open-onboarding", { detail: { tab } }));
  }, []);

  const openAppDrawer = useCallback(() => {
    setSidebarOpen(false);
    setMobileMoreOpen(false);
    window.dispatchEvent(new Event("ciq:open-app-access"));
  }, []);

  useEffect(() => {
    if (typeof navigator !== "undefined") setIsOnline(navigator.onLine);
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);

    try {
      const savedTheme = window.localStorage.getItem(THEME_KEY) as AppTheme | null;
      if (savedTheme && THEME_OPTIONS.some((o) => o.id === savedTheme)) {
        applyTheme(savedTheme);
      } else {
        applyTheme("obsidian");
      }
      if (window.localStorage.getItem(FONT_SCALE_KEY) === "1") {
        setLargeFont(true);
      }
      const savedRole = window.localStorage.getItem(ROLE_KEY);
      if (savedRole === "CLIMATE_RESEARCHER" || savedRole === "POLICYMAKER") {
        setRole(savedRole);
      }
    } catch {
      // Ignore storage limits
    }

    const hashMatch = window.location.hash.match(/^#view=(home|map|csv|weather|lab|corridors|mission)$/i);
    if (hashMatch) {
      setActiveTab(hashMatch[1].toLowerCase() as WorkspaceTab);
    }

    const onNavEvent = (e: Event) => {
      const custom = e as CustomEvent<WorkspaceTab>;
      if (custom.detail) selectTab(custom.detail);
    };
    const onAudienceEvent = (e: Event) => {
      const custom = e as CustomEvent<AudienceRole>;
      if (custom.detail === "CLIMATE_RESEARCHER" || custom.detail === "POLICYMAKER") {
        setRole(custom.detail);
      }
    };
    const onCoordsEvent = (e: Event) => {
      const custom = e as CustomEvent<{ lat?: number; lon?: number; label?: string }>;
      if (typeof custom.detail?.lat === "number" && typeof custom.detail?.lon === "number") {
        setCoordsLabel(
          `${custom.detail.label ? `${custom.detail.label} · ` : ""}${custom.detail.lat.toFixed(5)}, ${custom.detail.lon.toFixed(5)}`
        );
      }
    };

    window.addEventListener("ciq:navigate-tab", onNavEvent);
    window.addEventListener("ciq:audience-change", onAudienceEvent);
    window.addEventListener("ciq:coords-change", onCoordsEvent);

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.key === "Escape") {
        setSidebarOpen(false);
        setMobileMoreOpen(false);
        setPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("ciq:navigate-tab", onNavEvent);
      window.removeEventListener("ciq:audience-change", onAudienceEvent);
      window.removeEventListener("ciq:coords-change", onCoordsEvent);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [applyTheme, selectTab]);

  const activeMeta = navItems.find((n) => n.id === activeTab) || navItems[0];

  return (
    <div
      dir={dir}
      data-ciq-shell="true"
      data-ciq-theme={theme}
      data-sidebar-open={sidebarOpen ? "true" : "false"}
      data-large-font={largeFont ? "true" : "false"}
      className="ciq-app-frame"
    >
      <header className="ciq-app-topbar">
        <div className="ciq-topbar-left">
          <button
            type="button"
            onClick={toggleSidebar}
            className="ciq-icon-btn"
            aria-expanded={sidebarOpen}
            aria-label={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
            title={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
          >
            <span style={{ color: sidebarOpen ? "#34d399" : "#38bdf8", fontWeight: 800 }}>
              {sidebarOpen ? "◧" : "☰"}
            </span>
          </button>

          <button type="button" onClick={() => selectTab("home")} className="ciq-brand-pill">
            <span className="ciq-brand-mark" style={{ color: "#34d399" }}>⚡</span>
            <span>CarbonIQ</span>
          </button>

          <nav className="ciq-page-links ciq-desktop-only" aria-label="Primary pages">
            {navItems.map((item) => {
              const isCurrent = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-active={isCurrent ? "true" : "false"}
                  onClick={() => selectTab(item.id)}
                  className="ciq-page-link-btn"
                >
                  <span style={{ color: item.iconColor }}>{item.emoji}</span>
                  <span>{item.shortLabel}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="ciq-topbar-right">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="ciq-cmd-trigger ciq-desktop-only"
          >
            <span style={{ color: "#38bdf8" }}>🔍</span>
            <span>Jump...</span>
            <kbd>Ctrl+K</kbd>
          </button>

          <button
            type="button"
            aria-pressed={largeFont}
            onClick={toggleFontSize}
            className="ciq-inline-btn"
            title="Toggle font size for readability"
          >
            <span style={{ color: "#fbbf24", fontWeight: 800 }}>Aa</span>
            <span>{largeFont ? "A+" : "A"}</span>
          </button>

          <button
            type="button"
            onClick={() => openOnboarding("tour")}
            className="ciq-inline-btn"
          >
            <span style={{ color: "#c084fc" }}>📘</span>
            <span>Guide</span>
          </button>

          <button
            type="button"
            onClick={openAppDrawer}
            className="ciq-inline-btn"
          >
            <span style={{ color: "#34d399" }}>📱</span>
            <span>App / APK</span>
          </button>
        </div>
      </header>

      <aside className="ciq-app-sidebar" aria-label="Workspace navigation drawer">
        <div className="ciq-side-head">
          <div>
            <div className="ciq-side-brand-title">
              <span style={{ color: "#34d399" }}>●</span> CarbonIQ Navigation
            </div>
            <div className="ciq-side-brand-ver">Research &amp; Policy OS</div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="ciq-side-close-btn"
            aria-label="Hide sidebar"
            title="Hide sidebar"
          >
            ✕
          </button>
        </div>

        <div className="ciq-side-scroll">
          <div className="ciq-side-group">
            <div className="ciq-side-group-label">Pages</div>
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                data-active={activeTab === item.id ? "true" : "false"}
                onClick={() => selectTab(item.id)}
                className="ciq-side-item"
              >
                <span style={{ color: item.iconColor }}>{item.emoji}</span>
                <span>{item.label}</span>
                {item.badge && <span className="ciq-side-badge">{item.badge}</span>}
              </button>
            ))}
          </div>

          <div className="ciq-side-group">
            <div className="ciq-side-group-label">Active Lens</div>
            <button type="button" onClick={toggleRole} className="ciq-side-item">
              <span style={{ color: role === "CLIMATE_RESEARCHER" ? "#38bdf8" : "#fb923c" }}>
                {role === "CLIMATE_RESEARCHER" ? "🔬" : "🏛️"}
              </span>
              <span>
                {role === "CLIMATE_RESEARCHER" ? "Climate Researcher" : "Policymaker & Regulator"}
              </span>
            </button>
          </div>

          <div className="ciq-side-group">
            <div className="ciq-side-group-label">Color Theme</div>
            <div className="ciq-side-theme-row">
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-active={theme === opt.id ? "true" : "false"}
                  onClick={() => applyTheme(opt.id)}
                  className="ciq-theme-chip"
                >
                  <span
                    className="ciq-theme-dot"
                    style={{ backgroundColor: opt.swatch }}
                    aria-hidden="true"
                  />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="ciq-side-group">
            <div className="ciq-side-group-label">Language</div>
            <LanguageSwitcher compact />
          </div>
        </div>
      </aside>

      <main className="ciq-app-main">
        <div className="ciq-view-stage">
          {activeTab === "home" && (
            <CarbonIQHomePage />
          )}

          {activeTab === "lab" && (
            <section className="ciq-research-page" aria-label="Climate & QUBO Research Studio">
              <div className="ciq-page-banner">
                <div>
                  <div className="ciq-app-card-kicker">
                    <span style={{ color: "#c084fc" }}>⚛️</span> RESEARCH &amp; QUANTUM OPTIMIZATION WORKSPACE
                  </div>
                  <h1 className="ciq-page-heading">Climate QUBO, Annealing &amp; Export Studio</h1>
                  <p className="ciq-page-lead">
                    Run exact small-register QUBO checks, 30-qubit VPP annealing, Monte Carlo stress tests,
                    and verify ECDSA P-256 <code>CIQ1</code> vouchers for publication exports.
                  </p>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  <button type="button" onClick={() => selectTab("csv")} className="ciq-inline-btn">
                    <span style={{ color: "#fbbf24" }}>📊</span> Open CSV Studio
                  </button>
                  <button type="button" onClick={() => selectTab("corridors")} className="ciq-inline-btn">
                    <span style={{ color: "#fb923c" }}>🛡️</span> CBAM &amp; Corridors
                  </button>
                </div>
              </div>

              <QuantumCarbonOptimizer />
              <QuantumResearcherProPanel />
              <MomoCheckoutFulfillment />
            </section>
          )}

          {activeTab !== "home" && activeTab !== "lab" && (
            <CarbonIQHomePage />
          )}
        </div>
      </main>

      <footer className="ciq-app-statusbar">
        <div className="ciq-status-left">
          <span>
            <strong style={{ color: isOnline ? "#34d399" : "#fbbf24" }}>
              {isOnline ? "● ONLINE" : "◐ OFFLINE"}
            </strong>
          </span>
          <span>·</span>
          <span>
            <span style={{ color: "#38bdf8" }}>{activeMeta.emoji}</span> {activeMeta.label}
          </span>
          <span className="ciq-desktop-only">·</span>
          <span className="ciq-desktop-only" style={{ color: "#c084fc" }}>
            {coordsLabel}
          </span>
        </div>

        <div className="ciq-status-right">
          <span style={{ color: "#34d399" }}>🔐 ECDSA P-256 CIQ1</span>
          <span className="ciq-desktop-only">·</span>
          <span className="ciq-desktop-only" style={{ color: "#fbbf24" }}>
            Ctrl+K Command
          </span>
        </div>
      </footer>

      <nav className="ciq-mobile-bottombar" aria-label="Mobile navigation">
        {navItems.slice(0, 4).map((item) => (
          <button
            key={item.id}
            type="button"
            data-active={activeTab === item.id ? "true" : "false"}
            onClick={() => selectTab(item.id)}
            className="ciq-mobile-tab-btn"
          >
            <span style={{ color: item.iconColor, fontSize: 16 }}>{item.emoji}</span>
            <span>{item.shortLabel}</span>
          </button>
        ))}
        <button
          type="button"
          data-active={mobileMoreOpen ? "true" : "false"}
          onClick={() => setMobileMoreOpen((v) => !v)}
          className="ciq-mobile-tab-btn"
        >
          <span style={{ color: "#c084fc", fontSize: 16 }}>⋯</span>
          <span>More</span>
        </button>
      </nav>

      {mobileMoreOpen && (
        <div className="ciq-mobile-sheet-backdrop" onClick={() => setMobileMoreOpen(false)}>
          <div className="ciq-mobile-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="ciq-mobile-sheet-grid">
              {navItems.slice(4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className="ciq-mobile-sheet-btn"
                >
                  <span style={{ color: item.iconColor }}>{item.emoji}</span>
                  <span>{item.label}</span>
                </button>
              ))}
              <button type="button" onClick={toggleFontSize} className="ciq-mobile-sheet-btn">
                <span style={{ color: "#fbbf24" }}>Aa</span>
                <span>{largeFont ? "Standard Font" : "Larger Font (A+)"}</span>
              </button>
              <button type="button" onClick={() => openOnboarding("tour")} className="ciq-mobile-sheet-btn">
                <span style={{ color: "#c084fc" }}>📘</span>
                <span>Onboarding Guide</span>
              </button>
              <button type="button" onClick={openAppDrawer} className="ciq-mobile-sheet-btn">
                <span style={{ color: "#34d399" }}>📱</span>
                <span>App / APK</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <CarbonIQCommandPalette />

      <NewUserOnboarding />
      <AppAccessDrawer />
    </div>
  );
}
