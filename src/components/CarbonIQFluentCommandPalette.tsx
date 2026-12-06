"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CarbonIQTabIcon from "./CarbonIQTabIcons";

export type FluentWorkspaceTabId =
  | "home"
  | "map"
  | "csv"
  | "lab"
  | "weather"
  | "corridors"
  | "mission";

interface PaletteCommand {
  id: string;
  group: "Workspace Views" | "Ecosystem & Research" | "Quick Actions";
  title: string;
  subtitle: string;
  keywords: string;
  shortcut?: string;
  tabIcon?: FluentWorkspaceTabId;
  badge?: string;
  action: () => void;
}

interface CarbonIQFluentCommandPaletteProps {
  activeTab: string;
  onSelect: (tab: FluentWorkspaceTabId) => void;
}

export default function CarbonIQFluentCommandPalette({
  activeTab,
  onSelect,
}: CarbonIQFluentCommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const navigateTab = useCallback(
    (id: FluentWorkspaceTabId) => {
      onSelect(id);
      if (typeof window !== "undefined") {
        const nextHash = `#view=${id}`;
        if (window.location.hash !== nextHash) {
          window.history.replaceState(null, "", nextHash);
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      setOpen(false);
    },
    [onSelect]
  );

  const openExternal = useCallback((url: string) => {
    if (typeof window !== "undefined") {
      window.open(url, "_blank", "noopener,noreferrer");
    }
    setOpen(false);
  }, []);

  const triggerDomAction = useCallback((kind: "font" | "sidebar" | "print") => {
    setOpen(false);
    if (typeof window === "undefined") return;
    if (kind === "print") {
      window.setTimeout(() => window.print(), 120);
      return;
    }
    if (kind === "font") {
      const btn = Array.from(document.querySelectorAll<HTMLButtonElement>(".ciq-app-topbar button")).find(
        (b) => /A\+|font/i.test((b.textContent || "") + " " + (b.getAttribute("aria-label") || ""))
      );
      if (btn) btn.click();
      return;
    }
    if (kind === "sidebar") {
      const btn = Array.from(document.querySelectorAll<HTMLButtonElement>(".ciq-app-topbar button")).find(
        (b) => /sidebar|menu|☰/i.test((b.textContent || "") + " " + (b.getAttribute("aria-label") || ""))
      );
      if (btn) btn.click();
    }
  }, []);

  const commands = useMemo<PaletteCommand[]>(
    () => [
      {
        id: "tab-home",
        group: "Workspace Views",
        title: "Home Dashboard & EcoCycle Directory",
        subtitle: "Overview KPIs, quick launchers & 18-project Ghana climate-tech directory",
        keywords: "home dashboard overview ecocycle directory ghana",
        shortcut: "1",
        tabIcon: "home",
        badge: activeTab === "home" ? "Current" : undefined,
        action: () => navigateTab("home"),
      },
      {
        id: "tab-map",
        group: "Workspace Views",
        title: "3D Earth Globe & Z22 Street Map",
        subtitle: "Interactive 3D planetary globe, corridor presets & WGS84 telemetry",
        keywords: "earth globe map 3d wgs84 accra corridor street",
        shortcut: "2",
        tabIcon: "map",
        badge: activeTab === "map" ? "Current" : undefined,
        action: () => navigateTab("map"),
      },
      {
        id: "tab-csv",
        group: "Workspace Views",
        title: "Worldwide CSV Audit Studio",
        subtitle: "Client-side emissions CSV ingestion, auditing & verifiable exports",
        keywords: "csv audit studio table upload data mrv",
        shortcut: "3",
        tabIcon: "csv",
        badge: activeTab === "csv" ? "Current" : undefined,
        action: () => navigateTab("csv"),
      },
      {
        id: "tab-lab",
        group: "Workspace Views",
        title: "Climate Science, QUBO & Monte Carlo Lab",
        subtitle: "8-qubit QAOA, 30-qubit VPP annealing, Monte Carlo & Research Ecosystem",
        keywords: "lab research quantum qubo qaoa monte carlo vna slcp pm2.5",
        shortcut: "4",
        tabIcon: "lab",
        badge: activeTab === "lab" ? "Current" : undefined,
        action: () => navigateTab("lab"),
      },
      {
        id: "tab-weather",
        group: "Workspace Views",
        title: "4-Model Weather Engine",
        subtitle: "ECMWF, GFS, ICON & humidity drift atmospheric comparisons",
        keywords: "weather forecast ecmwf gfs icon humidity open-meteo",
        shortcut: "5",
        tabIcon: "weather",
        badge: activeTab === "weather" ? "Current" : undefined,
        action: () => navigateTab("weather"),
      },
      {
        id: "tab-corridors",
        group: "Workspace Views",
        title: "Global CBAM & Corridors",
        subtitle: "EU Regulation 2023/956, UK CBAM, Schengen & Ghana corridor ledgers",
        keywords: "cbam corridors eu uk schengen steel aluminium provenance ledger",
        shortcut: "6",
        tabIcon: "corridors",
        badge: activeTab === "corridors" ? "Current" : undefined,
        action: () => navigateTab("corridors"),
      },
      {
        id: "tab-mission",
        group: "Workspace Views",
        title: "UN SDGs & Policy Mission",
        subtitle: "Circular economy impact alignment, SDG 11/12/13 & open governance",
        keywords: "sdg sdgs mission policy climate un circular",
        shortcut: "7",
        tabIcon: "mission",
        badge: activeTab === "mission" ? "Current" : undefined,
        action: () => navigateTab("mission"),
      },
      {
        id: "ext-ecocycle",
        group: "Ecosystem & Research",
        title: "Launch EcoCycle Sister App",
        subtitle: "eco-cycle-app-iota.vercel.app — AI waste scanner & roaming collectors",
        keywords: "ecocycle waste scanner plastic metal scrap sister app",
        badge: "Live ↗",
        action: () => openExternal("https://eco-cycle-app-iota.vercel.app/"),
      },
      {
        id: "ext-ecocycle-scan",
        group: "Ecosystem & Research",
        title: "EcoCycle AI Waste Scanner (/scan)",
        subtitle: "Direct jump to photo classification & preparation guidance",
        keywords: "scan camera classify plastic pet bottle scrap",
        badge: "Live ↗",
        action: () => openExternal("https://eco-cycle-app-iota.vercel.app/scan"),
      },
      {
        id: "ext-akofresh",
        group: "Ecosystem & Research",
        title: "AkoFresh Solar Cold Chain",
        subtitle: "Smallholder solar cold storage reducing food loss & landfill CH4",
        keywords: "akofresh cold chain solar food methane ghana",
        badge: "Partner Ref ↗",
        action: () => openExternal("https://www.akofresh.com/"),
      },
      {
        id: "ext-recycle-up",
        group: "Ecosystem & Research",
        title: "Recycle Up! Ghana & Upcycling Directory",
        subtitle: "Youth circular recycling network & UpCycle Ghana references",
        keywords: "upcycle recycle up ghana plastics textiles",
        badge: "Ref ↗",
        action: () => openExternal("https://recycleupghana.org/"),
      },
      {
        id: "ext-colab",
        group: "Ecosystem & Research",
        title: "CarbonIQ Explorer (Google Colab T4 GPU)",
        subtitle: "Run large-scale Monte Carlo, PyTorch VNA & QUBO scaling sweeps",
        keywords: "colab gpu python jupyter monte carlo vna benchmarks",
        badge: "Research ↗",
        action: () =>
          openExternal(
            "https://colab.research.google.com/github/Marzuq-sci/carboniq-ecocycle-benchmarks/blob/main/notebooks/CarbonIQ_Explorer.ipynb"
          ),
      },
      {
        id: "ext-benchmarks",
        group: "Ecosystem & Research",
        title: "CarbonIQ-EcoCycle Benchmarks Repository",
        subtitle: "GitHub datasets, exact 25-seed GS energies & solver code",
        keywords: "github benchmarks repo qubo ground state csv",
        badge: "GitHub ↗",
        action: () => openExternal("https://github.com/Marzuq-sci/carboniq-ecocycle-benchmarks"),
      },
      {
        id: "act-sidebar",
        group: "Quick Actions",
        title: "Toggle Navigation Sidebar",
        subtitle: "Expand or collapse the left Fluent navigation pane",
        keywords: "sidebar menu pane toggle collapse expand",
        action: () => triggerDomAction("sidebar"),
      },
      {
        id: "act-font",
        group: "Quick Actions",
        title: "Toggle Readable Font Scale (A / A+)",
        subtitle: "Switch between standard 16px and large 18px workspace typography",
        keywords: "font size text scale large accessibility zoom",
        action: () => triggerDomAction("font"),
      },
      {
        id: "act-print",
        group: "Quick Actions",
        title: "Print / Save Clean PDF Dossier",
        subtitle: "Uses CarbonIQ print stylesheet (strips chrome for CBAM/research reports)",
        keywords: "print pdf export report dossier cbam",
        shortcut: "Ctrl+P",
        action: () => triggerDomAction("print"),
      },
    ],
    [activeTab, navigateTab, openExternal, triggerDomAction]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.keywords.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query, open]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery("");
    }
  }, [open]);

  // Capture-phase Ctrl+K / Cmd+K and topbar search-button click interception (prevents duplicate legacy modals)
  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        e.stopImmediatePropagation();
        setOpen((prev) => !prev);
        return;
      }
      if (e.key === "Escape" && open) {
        e.preventDefault();
        e.stopImmediatePropagation();
        setOpen(false);
      }
    };

    const onCaptureClick = (e: globalThis.MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const trigger = target.closest(
        ".ciq-cmd-btn, .ciq-cmd-trigger, .ciq-search-btn, .ciq-topbar-search"
      );
      if (trigger && !target.closest(".ciq-fl-palette-backdrop")) {
        e.preventDefault();
        e.stopImmediatePropagation();
        setOpen(true);
      }
    };

    const onCustomOpen = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("click", onCaptureClick, true);
    window.addEventListener("ciq-open-fluent-palette", onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("click", onCaptureClick, true);
      window.removeEventListener("ciq-open-fluent-palette", onCustomOpen);
    };
  }, [open]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIdx((i) => (filtered.length === 0 ? 0 : (i + 1) % filtered.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIdx((i) =>
        filtered.length === 0 ? 0 : (i - 1 + filtered.length) % filtered.length
      );
    } else if (e.key === "Enter" && filtered[selectedIdx]) {
      e.preventDefault();
      filtered[selectedIdx].action();
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  };

  if (!open) return null;

  let lastGroup = "";

  return (
    <div
      className="ciq-fl-palette-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="CarbonIQ Fluent Command Palette"
      onClick={() => setOpen(false)}
    >
      <div className="ciq-fl-palette-panel" onClick={(e) => e.stopPropagation()}>
        <div className="ciq-fl-palette-header">
          <span className="ciq-fl-palette-search-icon" aria-hidden="true">
            ⌕
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to a view, EcoCycle, Colab GPU, Monte Carlo, or action..."
            className="ciq-fl-palette-input"
            aria-label="Search CarbonIQ commands"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="ciq-fl-palette-esc"
            aria-label="Close command palette"
          >
            Esc
          </button>
        </div>

        <div className="ciq-fl-palette-list" role="listbox">
          {filtered.length === 0 ? (
            <div className="ciq-fl-palette-empty">
              No matching views or tools for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((cmd, idx) => {
              const showGroup = cmd.group !== lastGroup;
              lastGroup = cmd.group;
              const isSelected = idx === selectedIdx;

              return (
                <React.Fragment key={cmd.id}>
                  {showGroup && <div className="ciq-fl-palette-group">{cmd.group}</div>}
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-selected={isSelected ? "true" : "false"}
                    onMouseEnter={() => setSelectedIdx(idx)}
                    onClick={cmd.action}
                    className="ciq-fl-palette-item"
                  >
                    <span className="ciq-fl-palette-icon" aria-hidden="true">
                      {cmd.tabIcon ? (
                        <CarbonIQTabIcon id={cmd.tabIcon} size={17} />
                      ) : (
                        "›"
                      )}
                    </span>
                    <span className="ciq-fl-palette-copy">
                      <span className="ciq-fl-palette-title">{cmd.title}</span>
                      <span className="ciq-fl-palette-sub">{cmd.subtitle}</span>
                    </span>
                    {cmd.badge && <span className="ciq-fl-palette-badge">{cmd.badge}</span>}
                    {cmd.shortcut && <kbd className="ciq-fl-kbd">{cmd.shortcut}</kbd>}
                  </button>
                </React.Fragment>
              );
            })
          )}
        </div>

        <div className="ciq-fl-palette-footer">
          <span>
            <kbd className="ciq-fl-kbd">↑↓</kbd> Navigate
          </span>
          <span>
            <kbd className="ciq-fl-kbd">↵</kbd> Open
          </span>
          <span>
            <kbd className="ciq-fl-kbd">Esc</kbd> Close
          </span>
          <span className="ciq-fl-palette-brand">CarbonIQ Fluent Command Bar</span>
        </div>
      </div>
    </div>
  );
}
