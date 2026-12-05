"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useI18n, type LocaleCode } from "../lib/i18n";

type AppTab = "home" | "map" | "csv" | "weather" | "lab" | "corridors" | "mission";
type AppTheme = "obsidian" | "harmattan" | "cobalt" | "terracotta" | "contrast";
type AudienceRole = "CLIMATE_RESEARCHER" | "POLICYMAKER";

interface CommandItem {
  id: string;
  group: "Views" | "Cities" | "Workspace" | "Languages";
  label: string;
  hint: string;
  shortcut?: string;
  keywords: string;
  run: () => void;
}

const QUICK_CITIES = [
  { label: "Accra, Ghana", lat: 5.6037, lng: -0.1870 },
  { label: "London, UK", lat: 51.5072, lng: -0.1276 },
  { label: "Nairobi, Kenya", lat: -1.2921, lng: 36.8219 },
  { label: "Lagos, Nigeria", lat: 6.5244, lng: 3.3792 },
  { label: "Cairo, Egypt", lat: 30.0444, lng: 31.2357 },
  { label: "Mumbai, India", lat: 19.0760, lng: 72.8777 },
  { label: "Tokyo, Japan", lat: 35.6762, lng: 139.6503 },
  { label: "New York, USA", lat: 40.7128, lng: -74.0060 },
];

export default function CarbonIQCommandPalette() {
  const { t, dir, locales, locale, setLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onOpen = () => {
      setQuery("");
      setActiveIndex(0);
      setOpen(true);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuery("");
        setActiveIndex(0);
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("ciq:open-palette", onOpen);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("ciq:open-palette", onOpen);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const commands = useMemo<CommandItem[]>(() => {
    const nav = (tab: AppTab) => {
      window.dispatchEvent(new CustomEvent<AppTab>("ciq:navigate-tab", { detail: tab }));
      setOpen(false);
    };
    const setTheme = (theme: AppTheme) => {
      window.dispatchEvent(new CustomEvent<AppTheme>("ciq:theme-change", { detail: theme }));
      setOpen(false);
    };
    const setRole = (role: AudienceRole) => {
      try {
        window.localStorage.setItem("ciq_audience_role_v4", role);
      } catch {
        // Ignore storage limits
      }
      window.dispatchEvent(new CustomEvent<AudienceRole>("ciq:audience-change", { detail: role }));
      setOpen(false);
    };

    const viewCmds: CommandItem[] = [
      { id: "v-home", group: "Views", label: "Dashboard (Home)", hint: "Live status & quick launch", shortcut: "1", keywords: "home dashboard overview start", run: () => nav("home") },
      { id: "v-map", group: "Views", label: t.tabMap, hint: "3D Earth, Flat Mercator Z22, 8-dec WGS84", shortcut: "2", keywords: "earth map globe coordinates gps street", run: () => nav("map") },
      { id: "v-csv", group: "Views", label: "CSV Audit Studio", hint: "Upload .csv -> 500-draw MC -> Export", shortcut: "3", keywords: "csv upload studio pay results report", run: () => nav("csv") },
      { id: "v-lab", group: "Views", label: t.tabLab, hint: "GWP20/100 forcing, RH calibration, QUBO", shortcut: "4", keywords: "climate lab science qubo forcing slcp methane", run: () => nav("lab") },
      { id: "v-wx", group: "Views", label: t.tabWeather, hint: "ECMWF IFS, AIFS AI, GFS & ICON", shortcut: "5", keywords: "weather satellite ecmwf aifs gfs icon", run: () => nav("weather") },
      { id: "v-cbam", group: "Views", label: t.tabCorridors, hint: "EU 2026 50t & UK 2027 £50k pre-audit", shortcut: "6", keywords: "cbam corridors eu uk steel aluminium weighbridge", run: () => nav("corridors") },
      { id: "v-sdg", group: "Views", label: t.tabMission, hint: "UN SDGs 13, 11, 7, 12, 3, 17", shortcut: "7", keywords: "mission sdg policy ndc gst2", run: () => nav("mission") },
    ];

    const workspaceCmds: CommandItem[] = [
      {
        id: "w-guide",
        group: "Workspace",
        label: "Open Onboarding & Playbooks Hub",
        hint: "Role setup, module playbooks & sprint checklist",
        shortcut: "?",
        keywords: "onboarding guide help playbooks checklist",
        run: () => {
          setOpen(false);
          window.dispatchEvent(new CustomEvent("ciq:open-onboarding", { detail: { tab: "playbooks" } }));
        },
      },
      { id: "w-res", group: "Workspace", label: "Switch Lens: Climate Researcher", hint: "Forcing, SLCPs, QUBO & MCMC focus", keywords: "role researcher scientist climate", run: () => setRole("CLIMATE_RESEARCHER") },
      { id: "w-pol", group: "Workspace", label: "Switch Lens: Policymaker & Regulator", hint: "CBAM, NDCs, clean-air zones & SDGs", keywords: "role policymaker regulator government", run: () => setRole("POLICYMAKER") },
      { id: "w-dark", group: "Workspace", label: "Theme: Observatory Graphite (Dark)", hint: "Low-glare dark telemetry shell", keywords: "theme dark obsidian night graphite", run: () => setTheme("obsidian") },
      { id: "w-light", group: "Workspace", label: "Theme: Archival Paper (Light)", hint: "High-contrast daytime paper canvas", keywords: "theme light paper harmattan", run: () => setTheme("harmattan") },
      { id: "w-cobalt", group: "Workspace", label: "Theme: Atlantic Cobalt (Blue)", hint: "Deep blue policy & map palette", keywords: "theme blue cobalt atlantic", run: () => setTheme("cobalt") },
      { id: "w-warm", group: "Workspace", label: "Theme: Terracotta & Ochre (Warm)", hint: "Warm earth & amber palette", keywords: "theme warm terracotta ochre amber", run: () => setTheme("terracotta") },
      { id: "w-hc", group: "Workspace", label: "Theme: High-Contrast Print", hint: "Crisp maximum-contrast text", keywords: "theme contrast accessible print", run: () => setTheme("contrast") },
    ];

    const cityCmds: CommandItem[] = QUICK_CITIES.map((c) => ({
      id: `city-${c.label}`,
      group: "Cities",
      label: `Fly to ${c.label}`,
      hint: `${c.lat.toFixed(4)}, ${c.lng.toFixed(4)}`,
      keywords: `city fly map coordinates ${c.label.toLowerCase()}`,
      run: () => {
        window.dispatchEvent(
          new CustomEvent("ciq:coord-change", { detail: { lat: c.lat, lng: c.lng, placeName: c.label } })
        );
        nav("map");
      },
    }));

    const langCmds: CommandItem[] = locales.map((l) => ({
      id: `lang-${l.code}`,
      group: "Languages",
      label: `Language: ${l.nativeName}`,
      hint: l.code === locale ? "Active" : l.englishName,
      keywords: `language translate locale ${l.nativeName.toLowerCase()} ${l.englishName.toLowerCase()} ${l.code}`,
      run: () => {
        setLocale(l.code as LocaleCode);
        setOpen(false);
      },
    }));

    return [...viewCmds, ...workspaceCmds, ...cityCmds, ...langCmds];
  }, [t, locales, locale, setLocale]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands.slice(0, 14);
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.hint.toLowerCase().includes(q) ||
        c.keywords.includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const handleListKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter" && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].run();
    }
  };

  return (
    <div
      dir={dir}
      className="ciq-cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="CarbonIQ Command Palette"
      onClick={() => setOpen(false)}
    >
      <div className="ciq-cmd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ciq-cmd-input-row">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleListKeyDown}
            placeholder="Jump to module, city, theme, role, or language..."
            aria-label="Command palette search"
            className="ciq-cmd-input"
          />
          <kbd className="ciq-kbd">ESC</kbd>
        </div>

        <div className="ciq-cmd-list">
          {filtered.length === 0 ? (
            <div className="ciq-cmd-empty">No matching app commands.</div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => item.run()}
                data-active={idx === activeIndex ? "true" : "false"}
                className="ciq-cmd-item"
              >
                <div className="ciq-cmd-item-main">
                  <span className="ciq-cmd-group">{item.group}</span>
                  <span className="ciq-cmd-label">{item.label}</span>
                </div>
                <div className="ciq-cmd-item-right">
                  <span className="ciq-cmd-hint">{item.hint}</span>
                  {item.shortcut && <kbd className="ciq-kbd">{item.shortcut}</kbd>}
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
