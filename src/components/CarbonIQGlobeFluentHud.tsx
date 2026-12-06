"use client";

import React, { useEffect, useState } from "react";
import type { FluentWorkspaceTabId } from "./CarbonIQFluentCommandPalette";

interface CorridorPreset {
  id: string;
  label: string;
  coords: string;
  lat: number;
  lon: number;
  context: string;
  matchKeyword: string;
}

const GLOBE_PRESETS: CorridorPreset[] = [
  {
    id: "accra",
    label: "Greater Accra (GAMA)",
    coords: "5.6037°N, 0.1870°W",
    lat: 5.6037,
    lon: -0.187,
    context: "Green Fleet · PM2.5 Calibration · BSF Loops",
    matchKeyword: "accra",
  },
  {
    id: "tema-rail",
    label: "Tema–Accra Rail",
    coords: "5.6698°N, 0.0166°W",
    lat: 5.6698,
    lon: -0.0166,
    context: "Commuter Rail & Port Export Corridor",
    matchKeyword: "tema",
  },
  {
    id: "rotterdam",
    label: "EU CBAM (Rotterdam)",
    coords: "51.9244°N, 4.4777°E",
    lat: 51.9244,
    lon: 4.4777,
    context: "EU Regulation 2023/956 Metals Entry Port",
    matchKeyword: "rotterdam",
  },
  {
    id: "london",
    label: "London TfL / UK",
    coords: "51.5072°N, 0.1276°W",
    lat: 51.5072,
    lon: -0.1276,
    context: "Oyster NFC Benchmark & UK CBAM",
    matchKeyword: "london",
  },
  {
    id: "global",
    label: "Global WGS84",
    coords: "0.0000°N, 0.0000°E",
    lat: 0,
    lon: 0,
    context: "Planetary Z0–Z22 Multi-Corridor View",
    matchKeyword: "global",
  },
];

interface CarbonIQGlobeFluentHudProps {
  onSelect: (tab: FluentWorkspaceTabId) => void;
}

export default function CarbonIQGlobeFluentHud({
  onSelect,
}: CarbonIQGlobeFluentHudProps) {
  const [preset, setPreset] = useState<CorridorPreset>(GLOBE_PRESETS[0]);
  const [zenMode, setZenMode] = useState(false);
  const [copied, setCopied] = useState(false);

  // Clean up Zen mode on unmount or Escape key
  useEffect(() => {
    const frame = document.querySelector<HTMLElement>(".ciq-app-frame");
    if (frame) {
      frame.setAttribute("data-globe-zen", zenMode ? "true" : "false");
    }
    const onEsc = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape" && zenMode) setZenMode(false);
    };
    window.addEventListener("keydown", onEsc);
    return () => {
      window.removeEventListener("keydown", onEsc);
      if (frame) frame.removeAttribute("data-globe-zen");
    };
  }, [zenMode]);

  const handleSelectPreset = (next: CorridorPreset) => {
    setPreset(next);
    if (typeof window === "undefined") return;
    window.dispatchEvent(new CustomEvent("ciq-globe-focus", { detail: next }));

    // If the underlying globe component exposes a matching preset button, click it gracefully
    const mapRoot = document.querySelector<HTMLElement>('[data-ciq-earth-map="true"]');
    if (mapRoot) {
      const matchBtn = Array.from(mapRoot.querySelectorAll<HTMLButtonElement>("button")).find(
        (b) => (b.textContent || "").toLowerCase().includes(next.matchKeyword)
      );
      if (matchBtn) matchBtn.click();
    }
  };

  const handleCopyCoords = async () => {
    try {
      await navigator.clipboard.writeText(`${preset.lat.toFixed(4)}, ${preset.lon.toFixed(4)}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked on non-secure context; ignore silently
    }
  };

  const handleFullscreen = () => {
    const mapEl = document.querySelector<HTMLElement>('[data-ciq-earth-map="true"]');
    if (mapEl && document.fullscreenEnabled && !document.fullscreenElement) {
      mapEl.requestFullscreen().catch(() => setZenMode((z) => !z));
      return;
    }
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => setZenMode(false));
      return;
    }
    setZenMode((z) => !z);
  };

  return (
    <div className="ciq-globe-fluent-hud" role="region" aria-label="3D Earth Globe HUD controls">
      <div className="ciq-globe-hud-row">
        <div className="ciq-globe-hud-presets" role="group" aria-label="Corridor focus presets">
          {GLOBE_PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              data-active={preset.id === item.id ? "true" : "false"}
              onClick={() => handleSelectPreset(item)}
              className="ciq-globe-preset-btn"
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="ciq-globe-hud-actions">
          <button
            type="button"
            onClick={handleCopyCoords}
            className="ciq-globe-hud-chip"
            title="Copy WGS84 coordinates"
          >
            <span className="ciq-globe-coords">{preset.coords}</span>
            <span className="ciq-globe-copy-tag">{copied ? "Copied" : "Copy"}</span>
          </button>

          <button
            type="button"
            onClick={() => onSelect("weather")}
            className="ciq-globe-hud-chip"
            title="Open 4-Model Weather for active corridor"
          >
            Weather →
          </button>

          <button
            type="button"
            onClick={handleFullscreen}
            data-active={zenMode ? "true" : "false"}
            className="ciq-globe-hud-chip ciq-globe-zen-btn"
            title="Toggle Immersive Fullscreen / Zen Globe (Esc to exit)"
          >
            {zenMode ? "Exit Zen ⤢" : "Full Globe ⤢"}
          </button>
        </div>
      </div>

      <div className="ciq-globe-hud-caption">
        <span className="ciq-globe-live-dot" aria-hidden="true" />
        <strong>{preset.label}:</strong> {preset.context}
      </div>
    </div>
  );
}
