"use client";

import React, { useEffect, useState } from "react";
import CarbonIQTabIcon from "./CarbonIQTabIcons";
import type { FluentWorkspaceTabId } from "./CarbonIQFluentCommandPalette";

interface ViewMeta {
  title: string;
  domain: string;
  accent: string;
  pivots: { label: string; tab?: FluentWorkspaceTabId; anchor?: string; href?: string }[];
}

const VIEW_META: Record<FluentWorkspaceTabId, ViewMeta> = {
  home: {
    title: "Home Dashboard",
    domain: "Civic & EcoCycle",
    accent: "#10b981",
    pivots: [
      { label: "EcoCycle Directory", anchor: "ciq-ecosystem-hub" },
      { label: "3D Earth Globe", tab: "map" },
      { label: "Research Lab", tab: "lab" },
    ],
  },
  map: {
    title: "3D Earth & Street Map",
    domain: "Spatial WGS84",
    accent: "#38bdf8",
    pivots: [
      { label: "4-Model Weather", tab: "weather" },
      { label: "CBAM Corridors", tab: "corridors" },
      { label: "Research Lab", tab: "lab" },
    ],
  },
  csv: {
    title: "CSV Audit Studio",
    domain: "MRV Ledger",
    accent: "#f59e0b",
    pivots: [
      { label: "CBAM Provenance", tab: "corridors" },
      { label: "Monte Carlo Lab", tab: "lab" },
      { label: "Home", tab: "home" },
    ],
  },
  lab: {
    title: "Climate & Quantum Lab",
    domain: "Monte Carlo · QUBO",
    accent: "#a855f7",
    pivots: [
      { label: "Research Ecosystem", anchor: "ciq-research-ecosystem-hub" },
      {
        label: "Colab GPU ↗",
        href: "https://colab.research.google.com/github/Marzuq-sci/carboniq-ecocycle-benchmarks/blob/main/notebooks/CarbonIQ_Explorer.ipynb",
      },
      { label: "CSV Studio", tab: "csv" },
    ],
  },
  weather: {
    title: "4-Model Weather Engine",
    domain: "Atmospheric",
    accent: "#0ea5e9",
    pivots: [
      { label: "3D Earth Globe", tab: "map" },
      { label: "SLCP Lab", tab: "lab" },
      { label: "Home", tab: "home" },
    ],
  },
  corridors: {
    title: "Global CBAM & Corridors",
    domain: "EU 2023/956 · UK",
    accent: "#f97316",
    pivots: [
      { label: "CSV Studio", tab: "csv" },
      { label: "EcoCycle ↗", href: "https://eco-cycle-app-iota.vercel.app/" },
      { label: "SDGs", tab: "mission" },
    ],
  },
  mission: {
    title: "UN SDGs & Policy Mission",
    domain: "Impact & Circularity",
    accent: "#f43f5e",
    pivots: [
      { label: "EcoCycle Hub", tab: "home" },
      { label: "CBAM Corridors", tab: "corridors" },
      { label: "Research Lab", tab: "lab" },
    ],
  },
};

interface CarbonIQFluentBreadcrumbProps {
  activeTab: string;
  onSelect: (tab: FluentWorkspaceTabId) => void;
}

export default function CarbonIQFluentBreadcrumb({
  activeTab,
  onSelect,
}: CarbonIQFluentBreadcrumbProps) {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    setOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);

  const key = (
    activeTab in VIEW_META ? activeTab : "home"
  ) as FluentWorkspaceTabId;
  const meta = VIEW_META[key];

  const handleTab = (id: FluentWorkspaceTabId) => {
    onSelect(id);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#view=${id}`);
    }
  };

  const handleAnchor = (anchorId: string) => {
    if (typeof document === "undefined") return;
    const el = document.getElementById(anchorId);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="ciq-fl-breadcrumb" role="region" aria-label="Workspace breadcrumb and quick pivots">
      <div className="ciq-fl-crumb-left">
        <button
          type="button"
          onClick={() => handleTab("home")}
          className="ciq-fl-crumb-root"
          title="Return to CarbonIQ Home"
        >
          CarbonIQ
        </button>
        <span className="ciq-fl-crumb-sep" aria-hidden="true">
          ›
        </span>
        <span className="ciq-fl-crumb-current">
          <CarbonIQTabIcon id={key} size={15} />
          <span>{meta.title}</span>
        </span>
        <span
          className="ciq-fl-crumb-tag"
          style={{ borderColor: `${meta.accent}55`, color: meta.accent }}
        >
          {meta.domain}
        </span>
      </div>

      <div className="ciq-fl-crumb-pivots">
        {meta.pivots.map((p) =>
          p.href ? (
            <a
              key={p.label}
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className="ciq-fl-pivot-pill"
            >
              {p.label}
            </a>
          ) : (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                if (p.tab) handleTab(p.tab);
                else if (p.anchor) handleAnchor(p.anchor);
              }}
              className="ciq-fl-pivot-pill"
            >
              {p.label}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("ciq-open-fluent-palette"))}
          className="ciq-fl-pivot-pill ciq-fl-pivot-cmd"
          title="Open Fluent Command Palette (Ctrl+K)"
        >
          <span>Search</span>
          <kbd className="ciq-fl-kbd">Ctrl+K</kbd>
        </button>

        <span
          className={online ? "ciq-fl-status-dot ciq-fl-online" : "ciq-fl-status-dot ciq-fl-offline"}
          title={online ? "Online · Live Sync Available" : "Offline-First Cache Active"}
        >
          {online ? "● Live" : "○ Offline"}
        </span>
      </div>
    </div>
  );
}
