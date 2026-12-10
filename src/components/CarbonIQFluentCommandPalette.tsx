"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CarbonIQTabIcon from "./CarbonIQTabIcons";
import { useWave2I18n } from "@/lib/i18nWave2";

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
  group: string;
  title: string;
  subtitle: string;
  keywords: string;
  shortcut?: string;
  tabIcon?: FluentWorkspaceTabId;
  badge?: string;
  action: () => void;
}

export interface CarbonIQFluentCommandPaletteProps {
  activeTab: string;
  onSelect: (tab: FluentWorkspaceTabId) => void;
}

export default function CarbonIQFluentCommandPalette({
  activeTab,
  onSelect,
}: CarbonIQFluentCommandPaletteProps) {
  const { dir, t } = useWave2I18n();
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
      const btn = Array.from(
        document.querySelectorAll<HTMLButtonElement>(".ciq-app-topbar button")
      ).find((b) =>
        /A\+|font/i.test((b.textContent || "") + " " + (b.getAttribute("aria-label") || ""))
      );
      if (btn) btn.click();
      return;
    }
    if (kind === "sidebar") {
      const btn = Array.from(
        document.querySelectorAll<HTMLButtonElement>(".ciq-app-topbar button")
      ).find((b) =>
        /sidebar|menu|\u2630/i.test(
          (b.textContent || "") + " " + (b.getAttribute("aria-label") || "")
        )
      );
      if (btn) btn.click();
    }
  }, []);

  const commands = useMemo<PaletteCommand[]>(
    () => [
      {
        id: "tab-home",
        group: t.palGrpViews,
        title: t.cmdHomeTitle,
        subtitle: t.cmdHomeSub,
        keywords: "home dashboard overview ecocycle directory ghana",
        shortcut: "1",
        tabIcon: "home",
        badge: activeTab === "home" ? t.palBadgeCurrent : undefined,
        action: () => navigateTab("home"),
      },
      {
        id: "tab-map",
        group: t.palGrpViews,
        title: t.cmdMapTitle,
        subtitle: t.cmdMapSub,
        keywords: "earth globe map 3d wgs84 accra corridor street",
        shortcut: "2",
        tabIcon: "map",
        badge: activeTab === "map" ? t.palBadgeCurrent : undefined,
        action: () => navigateTab("map"),
      },
      {
        id: "tab-csv",
        group: t.palGrpViews,
        title: t.cmdCsvTitle,
        subtitle: t.cmdCsvSub,
        keywords: "csv audit studio table upload data mrv",
        shortcut: "3",
        tabIcon: "csv",
        badge: activeTab === "csv" ? t.palBadgeCurrent : undefined,
        action: () => navigateTab("csv"),
      },
      {
        id: "tab-lab",
        group: t.palGrpViews,
        title: t.cmdLabTitle,
        subtitle: t.cmdLabSub,
        keywords: "lab research quantum qubo qaoa monte carlo vna slcp pm2.5",
        shortcut: "4",
        tabIcon: "lab",
        badge: activeTab === "lab" ? t.palBadgeCurrent : undefined,
        action: () => navigateTab("lab"),
      },
      {
        id: "tab-weather",
        group: t.palGrpViews,
        title: t.cmdWeatherTitle,
        subtitle: t.cmdWeatherSub,
        keywords: "weather forecast ecmwf gfs icon humidity open-meteo",
        shortcut: "5",
        tabIcon: "weather",
        badge: activeTab === "weather" ? t.palBadgeCurrent : undefined,
        action: () => navigateTab("weather"),
      },
      {
        id: "tab-corridors",
        group: t.palGrpViews,
        title: t.cmdCorridorsTitle,
        subtitle: t.cmdCorridorsSub,
        keywords: "cbam corridors eu uk schengen steel aluminium provenance ledger",
        shortcut: "6",
        tabIcon: "corridors",
        badge: activeTab === "corridors" ? t.palBadgeCurrent : undefined,
        action: () => navigateTab("corridors"),
      },
      {
        id: "tab-mission",
        group: t.palGrpViews,
        title: t.cmdMissionTitle,
        subtitle: t.cmdMissionSub,
        keywords: "sdg sdgs mission policy climate un circular",
        shortcut: "7",
        tabIcon: "mission",
        badge: activeTab === "mission" ? t.palBadgeCurrent : undefined,
        action: () => navigateTab("mission"),
      },
      {
        id: "ext-ecocycle",
        group: t.palGrpEco,
        title: t.cmdEcoTitle,
        subtitle: t.cmdEcoSub,
        keywords: "ecocycle waste scanner plastic metal scrap sister app",
        badge: `${t.palBadgeLive} \u2197`,
        action: () => openExternal("https://eco-cycle-app-iota.vercel.app/"),
      },
      {
        id: "ext-ecocycle-scan",
        group: t.palGrpEco,
        title: t.cmdScanTitle,
        subtitle: t.cmdScanSub,
        keywords: "scan camera classify plastic pet bottle scrap",
        badge: `${t.palBadgeLive} \u2197`,
        action: () => openExternal("https://eco-cycle-app-iota.vercel.app/scan"),
      },
      {
        id: "ext-akofresh",
        group: t.palGrpEco,
        title: t.cmdAkoTitle,
        subtitle: t.cmdAkoSub,
        keywords: "akofresh cold chain solar food methane ghana",
        badge: `${t.palBadgePartner} \u2197`,
        action: () => openExternal("https://www.akofresh.com/"),
      },
      {
        id: "ext-recycle-up",
        group: t.palGrpEco,
        title: t.cmdRecUpTitle,
        subtitle: t.cmdRecUpSub,
        keywords: "upcycle recycle up ghana plastics textiles",
        badge: `${t.palBadgeRef} \u2197`,
        action: () => openExternal("https://recycleupghana.org/"),
      },
      {
        id: "ext-colab",
        group: t.palGrpEco,
        title: t.cmdColabTitle,
        subtitle: t.cmdColabSub,
        keywords: "colab gpu python jupyter monte carlo vna benchmarks",
        badge: `${t.palBadgeResearch} \u2197`,
        action: () =>
          openExternal(
            "https://colab.research.google.com/github/Marzuq-sci/carboniq-ecocycle-benchmarks/blob/main/notebooks/CarbonIQ_Explorer.ipynb"
          ),
      },
      {
        id: "ext-benchmarks",
        group: t.palGrpEco,
        title: t.cmdBenchTitle,
        subtitle: t.cmdBenchSub,
        keywords: "github benchmarks repo qubo ground state csv",
        badge: "GitHub \u2197",
        action: () =>
          openExternal("https://github.com/Marzuq-sci/carboniq-ecocycle-benchmarks"),
      },
      {
        id: "act-sidebar",
        group: t.palGrpActions,
        title: t.cmdSideTitle,
        subtitle: t.cmdSideSub,
        keywords: "sidebar menu pane toggle collapse expand",
        action: () => triggerDomAction("sidebar"),
      },
      {
        id: "act-font",
        group: t.palGrpActions,
        title: t.cmdFontTitle,
        subtitle: t.cmdFontSub,
        keywords: "font size text scale large accessibility zoom",
        action: () => triggerDomAction("font"),
      },
      {
        id: "act-print",
        group: t.palGrpActions,
        title: t.cmdPrintTitle,
        subtitle: t.cmdPrintSub,
        keywords: "print pdf export report dossier cbam",
        shortcut: "Ctrl+P",
        action: () => triggerDomAction("print"),
      },
    ],
    [activeTab, navigateTab, openExternal, triggerDomAction, t]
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
      dir={dir}
      className="ciq-fl-palette-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t.palAria}
      onClick={() => setOpen(false)}
    >
      <div className="ciq-fl-palette-panel" onClick={(e) => e.stopPropagation()}>
        <div className="ciq-fl-palette-header">
          <span className="ciq-fl-palette-search-icon" aria-hidden="true">
            {"\u2315"}
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder={t.palPlaceholder}
            className="ciq-fl-palette-input"
            aria-label={t.palSearchAria}
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="ciq-fl-palette-esc"
            aria-label={t.palCloseAria}
          >
            Esc
          </button>
        </div>

        <div className="ciq-fl-palette-list" role="listbox">
          {filtered.length === 0 ? (
            <div className="ciq-fl-palette-empty">
              {t.palNoMatch} &ldquo;{query}&rdquo;.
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
                        "\u203A"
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
            <kbd className="ciq-fl-kbd">{"\u2191\u2193"}</kbd> {t.palFootNav}
          </span>
          <span>
            <kbd className="ciq-fl-kbd">{"\u21B5"}</kbd> {t.palFootOpen}
          </span>
          <span>
            <kbd className="ciq-fl-kbd">Esc</kbd> {t.palFootClose}
          </span>
          <span className="ciq-fl-palette-brand">{t.palFootBrand}</span>
        </div>
      </div>
    </div>
  );
}
