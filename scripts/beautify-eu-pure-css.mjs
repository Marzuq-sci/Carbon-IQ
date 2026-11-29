import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const srcDir = path.join(root, "src");
const appDir = path.join(srcDir, "app");
const compDir = path.join(srcDir, "components");

function walkFiles(dir, exts) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", ".git", ".next", "out", "android"].includes(entry.name)) continue;
      out.push(...walkFiles(full, exts));
    } else if (exts.some((e) => entry.name.endsWith(e))) {
      out.push(full);
    }
  }
  return out;
}

// 1. Convert any remaining green/teal hex colors in src/ (e.g. dark forest strip under header) to matching-lightness EU Navy/Blue
function hexToHsl(hex) {
  let c = hex.replace("#", "");
  if (c.length === 3) c = c.split("").map((ch) => ch + ch).join("");
  const r = parseInt(c.slice(0, 2), 16) / 255;
  const g = parseInt(c.slice(2, 4), 16) / 255;
  const b = parseInt(c.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h *= 60;
  }
  return { h, s, l };
}

for (const file of walkFiles(srcDir, [".ts", ".tsx", ".css"])) {
  const before = fs.readFileSync(file, "utf8");
  const after = before.replace(/#([0-9a-fA-F]{6})\b/g, (match) => {
    const { h, s, l } = hexToHsl(match);
    // Catch any green/emerald/teal hue (95deg to 180deg) with visible saturation
    if (h >= 95 && h <= 180 && s >= 0.12) {
      if (l < 0.12) return "#08142B";
      if (l < 0.22) return "#0B1E47";
      if (l < 0.34) return "#002B80";
      if (l < 0.48) return "#003399";
      if (l < 0.65) return "#1B56C6";
      if (l < 0.84) return "#D6E4FA";
      return "#F2F6FC";
    }
    return match;
  });
  if (after !== before) {
    fs.writeFileSync(file, after, "utf8");
    console.log("Harmonized residual green tones -> EU Blue in:", path.relative(root, file));
  }
}

// 2. Write complete, self-contained Pure CSS EU Institutional Design System into src/app/globals.css
const cssPath = path.join(appDir, "globals.css");
let css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, "utf8") : "";
const startMarker = "/* === CIQ_EU_PURE_CSS_START === */";
const endMarker = "/* === CIQ_EU_PURE_CSS_END === */";

const pureEuCss = `${startMarker}
:root {
  --ciq-eu-blue: #003399;
  --ciq-eu-cobalt: #0044B8;
  --ciq-eu-deep: #001F5C;
  --ciq-eu-gold: #FFCC00;
  --ciq-eu-gold-soft: #FFF7D6;
  --ciq-eu-gold-ink: #7A5200;
  --ciq-eu-ice: #F2F6FC;
  --ciq-eu-ice-strong: #E6EEF9;
  --ciq-eu-card: #FFFFFF;
  --ciq-eu-border: #C9D8EE;
  --ciq-eu-ink: #0B1B36;
  --ciq-eu-muted: #4A5E7A;
  --ciq-eu-shadow: 0 8px 24px rgba(0, 31, 92, 0.08);
}

.ciq-shell,
.ciq-shell *,
.ciq-modal-backdrop,
.ciq-modal-backdrop *,
.ciq-fab {
  box-sizing: border-box;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}

.ciq-shell {
  width: 100%;
  max-width: 1080px;
  margin: 0 auto;
  padding: 16px 14px 88px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.ciq-card {
  background: var(--ciq-eu-card);
  border: 1px solid var(--ciq-eu-border);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: var(--ciq-eu-shadow);
  color: var(--ciq-eu-ink);
}

.ciq-header {
  background: linear-gradient(135deg, #003399 0%, #00236B 65%, #001A52 100%);
  border-bottom: 3px solid var(--ciq-eu-gold);
  padding: 18px 20px;
  color: #FFFFFF;
}

.ciq-header-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.ciq-pills-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.ciq-pill-gold {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 11px;
  border-radius: 999px;
  border: 1px solid rgba(255, 204, 0, 0.85);
  background: rgba(0, 26, 82, 0.72);
  color: var(--ciq-eu-gold);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.ciq-pill-glass {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  color: #EBF2FF;
  font-size: 11px;
  font-weight: 600;
}

.ciq-title {
  margin: 0;
  font-size: 19px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.015em;
  color: #FFFFFF;
}

.ciq-subtitle {
  margin: 6px 0 0;
  font-size: 13px;
  line-height: 1.5;
  color: #D7E5FC;
  max-width: 680px;
}

.ciq-stat-box {
  background: rgba(0, 22, 70, 0.78);
  border: 1px solid rgba(255, 204, 0, 0.55);
  border-radius: 12px;
  padding: 10px 14px;
  text-align: right;
  font-variant-numeric: tabular-nums;
  min-width: 148px;
}

.ciq-stat-label {
  font-size: 11px;
  font-weight: 600;
  color: #CFE0FC;
}

.ciq-stat-value {
  margin-top: 2px;
  font-size: 15px;
  font-weight: 700;
  color: var(--ciq-eu-gold);
}

.ciq-body {
  padding: 18px 20px;
}

.ciq-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.ciq-tab {
  appearance: none;
  border: 1px solid var(--ciq-eu-border);
  background: var(--ciq-eu-ice);
  color: var(--ciq-eu-blue);
  border-radius: 999px;
  padding: 9px 14px;
  min-height: 38px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease, transform 0.1s ease;
}

.ciq-tab:hover {
  background: var(--ciq-eu-ice-strong);
  border-color: #9BB7E2;
}

.ciq-tab-active {
  background: var(--ciq-eu-blue);
  color: var(--ciq-eu-gold);
  border-color: var(--ciq-eu-gold);
  box-shadow: 0 2px 8px rgba(0, 51, 153, 0.25);
}

.ciq-tab-active:hover {
  background: var(--ciq-eu-deep);
}

.ciq-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.ciq-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 780px) {
  .ciq-grid-3,
  .ciq-grid-2 {
    grid-template-columns: 1fr;
  }
  .ciq-header,
  .ciq-body {
    padding: 16px;
  }
  .ciq-stat-box {
    text-align: left;
    width: 100%;
  }
}

.ciq-tile {
  background: var(--ciq-eu-ice);
  border: 1px solid var(--ciq-eu-border);
  border-radius: 12px;
  padding: 14px 15px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
}

.ciq-tile-cbam {
  background: var(--ciq-eu-ice-strong);
  border-color: #AEC4E6;
}

.ciq-kicker {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--ciq-eu-muted);
}

.ciq-value-lg {
  font-size: 15px;
  font-weight: 700;
  color: var(--ciq-eu-blue);
  line-height: 1.3;
  font-variant-numeric: tabular-nums;
}

.ciq-value-sub {
  font-size: 12px;
  font-weight: 600;
  color: var(--ciq-eu-cobalt);
}

.ciq-note {
  margin: 0;
  font-size: 12px;
  line-height: 1.48;
  color: var(--ciq-eu-muted);
}

.ciq-batch-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.ciq-mono-id {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  font-weight: 700;
  color: var(--ciq-eu-blue);
  font-variant-numeric: tabular-nums;
}

.ciq-badge-locked {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--ciq-eu-blue);
  color: var(--ciq-eu-gold);
  font-size: 11px;
  font-weight: 700;
}

.ciq-badge-pending {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--ciq-eu-gold-soft);
  color: var(--ciq-eu-gold-ink);
  border: 1px solid #F0D27A;
  font-size: 11px;
  font-weight: 700;
}

.ciq-batch-title {
  margin: 8px 0 2px;
  font-size: 14px;
  font-weight: 700;
  color: var(--ciq-eu-ink);
}

.ciq-mass {
  margin-top: 8px;
  font-size: 17px;
  font-weight: 800;
  color: var(--ciq-eu-blue);
  font-variant-numeric: tabular-nums;
}

.ciq-btn-primary {
  appearance: none;
  width: 100%;
  min-height: 42px;
  border: none;
  border-radius: 10px;
  background: var(--ciq-eu-blue);
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 700;
  padding: 10px 14px;
  cursor: pointer;
  transition: background 0.15s ease;
}

.ciq-btn-primary:hover {
  background: var(--ciq-eu-deep);
}

.ciq-btn-gold {
  appearance: none;
  min-height: 42px;
  border: 1.5px solid var(--ciq-eu-gold);
  border-radius: 10px;
  background: var(--ciq-eu-deep);
  color: var(--ciq-eu-gold);
  font-size: 12px;
  font-weight: 700;
  padding: 10px 16px;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s ease, color 0.15s ease;
}

.ciq-btn-gold:hover {
  background: var(--ciq-eu-gold);
  color: var(--ciq-eu-deep);
}

.ciq-chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ciq-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 11px;
  border-radius: 10px;
  background: var(--ciq-eu-ice);
  border: 1px solid var(--ciq-eu-border);
  font-size: 12px;
  font-weight: 600;
  color: var(--ciq-eu-blue);
}

.ciq-chip-star {
  color: #C99A00;
  font-weight: 800;
}

.ciq-list {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ciq-list li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 12px;
  line-height: 1.45;
  color: var(--ciq-eu-ink);
}

.ciq-reg-card {
  background: var(--ciq-eu-ice);
  border: 1px solid var(--ciq-eu-border);
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ciq-reg-subbox {
  background: #FFFFFF;
  border: 1px solid var(--ciq-eu-border);
  border-radius: 10px;
  padding: 11px 13px;
}

.ciq-reg-subbox-alt {
  background: var(--ciq-eu-ice-strong);
  border: 1px solid #AEC4E6;
  border-radius: 10px;
  padding: 11px 13px;
}

.ciq-fab {
  position: fixed;
  right: 16px;
  bottom: 18px;
  z-index: 900;
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 10px 16px;
  border-radius: 999px;
  border: 2px solid var(--ciq-eu-gold);
  background: var(--ciq-eu-blue);
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 700;
  box-shadow: 0 10px 24px rgba(0, 31, 92, 0.34);
  cursor: pointer;
}

.ciq-fab:hover {
  background: var(--ciq-eu-deep);
}

.ciq-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(6, 17, 41, 0.74);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px;
}

.ciq-modal {
  width: 100%;
  max-width: 860px;
  max-height: 88vh;
  background: #FFFFFF;
  border: 1.5px solid rgba(255, 204, 0, 0.75);
  border-radius: 18px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 24px 60px rgba(0, 18, 56, 0.45);
}

.ciq-modal-scroll {
  padding: 18px 20px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

@media (max-width: 640px) {
  .ciq-modal-scroll {
    padding: 14px;
  }
}
${endMarker}
`;

if (css.includes(startMarker) && css.includes(endMarker)) {
  css = css.replace(new RegExp(`${startMarker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[\\s\\S]*?${endMarker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`), pureEuCss);
} else {
  css = css + "\n\n" + pureEuCss;
}
fs.writeFileSync(cssPath, css, "utf8");
console.log("Wrote Pure CSS EU Institutional Design System to src/app/globals.css.");

// 3. Rewrite GlobalCorridorPortability.tsx with 100% Pure CSS classes
const corridorTsx = `"use client";

import React, { useEffect, useState } from "react";

type CorridorKey = "EU_CBAM" | "OYSTER_UK" | "FLIGHT_GLOBAL" | "ACCRA_GH";

interface CorridorSpec {
  key: CorridorKey;
  label: string;
  jurisdiction: string;
  currency: string;
  sampleFareOrMass: string;
  co2eDeltaKg: string;
  streamLane: string;
  regulatoryNote: string;
}

const STORAGE_KEY = "carboniq_active_corridor_v1";

const CORRIDORS: Record<CorridorKey, CorridorSpec> = {
  EU_CBAM: {
    key: "EU_CBAM",
    label: "★ EU CBAM Corridor",
    jurisdiction: "EU Single Market (Finland / Slovakia)",
    currency: "EUR (€)",
    sampleFareOrMass: "1,420.5 kg secondary metal batch",
    co2eDeltaKg: "Gate + Hub Weighbridge Locked",
    streamLane: "EU CBAM Metal Scope (Iron/Steel/Aluminium)",
    regulatoryNote: "Structured chain-of-custody record for accredited verifier review; excludes local waste.",
  },
  OYSTER_UK: {
    key: "OYSTER_UK",
    label: "London Oyster / TfL",
    jurisdiction: "United Kingdom (London)",
    currency: "GBP (£)",
    sampleFareOrMass: "£3.40 tap-in / tap-out",
    co2eDeltaKg: "-1.82 kg CO2e saved vs. car",
    streamLane: "Local Urban Transit Stream (Non-CBAM)",
    regulatoryNote: "Logged to portable PQC identity without exposing raw journey history.",
  },
  FLIGHT_GLOBAL: {
    key: "FLIGHT_GLOBAL",
    label: "Flight (LHR ↔ ACC / EU)",
    jurisdiction: "International Aviation Corridor",
    currency: "GBP / EUR / GHS",
    sampleFareOrMass: "4,920 km leg (Economy)",
    co2eDeltaKg: "+442.80 kg CO2e flight leg",
    streamLane: "Cross-Border Aviation Telemetry",
    regulatoryNote: "Tracked as distinct aviation emissions—never merged with urban transit or CBAM goods.",
  },
  ACCRA_GH: {
    key: "ACCRA_GH",
    label: "Accra & Ghana Rail",
    jurisdiction: "Accra / GhanaPostGPS & Rail",
    currency: "GHS (₵)",
    sampleFareOrMass: "₵14.50 rail/transit · 18.4 kg",
    co2eDeltaKg: "-3.15 kg CO2e modal & recovery",
    streamLane: "Ghana Civic, Rail, Packaging & PM2.5",
    regulatoryNote: "Offline-first queue with MoMo/Bank PQC envelope export and local plastic/air context.",
  },
};

export default function GlobalCorridorPortability() {
  const [activeKey, setActiveKey] = useState<CorridorKey>("EU_CBAM");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as CorridorKey | null;
      if (saved && CORRIDORS[saved]) setActiveKey(saved);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const selectCorridor = (key: CorridorKey) => {
    setActiveKey(key);
    try {
      window.localStorage.setItem(STORAGE_KEY, key);
    } catch {
      // Ignore storage restrictions
    }
  };

  const active = CORRIDORS[activeKey];

  return (
    <section className="ciq-card">
      <div className="ciq-header">
        <div className="ciq-header-row">
          <div>
            <div className="ciq-pills-row">
              <span className="ciq-pill-gold">★ Portable Zero-Custody PQC Identity</span>
              <span className="ciq-pill-glass">Demo Preview</span>
            </div>
            <h2 className="ciq-title">Cross-Corridor Transit, Flight &amp; Provenance Switcher</h2>
            <p className="ciq-subtitle">
              Move cleanly across EU CBAM, London Oyster, international aviation, and Accra Rail while keeping every regulatory lane strictly separated.
            </p>
          </div>
          <div className="ciq-stat-box">
            <div className="ciq-stat-label">Active Corridor</div>
            <div className="ciq-stat-value">{active.label}</div>
          </div>
        </div>
      </div>

      <div className="ciq-body">
        <div className="ciq-tabs" role="tablist" aria-label="Global Corridors">
          {(Object.keys(CORRIDORS) as CorridorKey[]).map((key) => {
            const item = CORRIDORS[key];
            const selected = key === activeKey;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => selectCorridor(key)}
                className={selected ? "ciq-tab ciq-tab-active" : "ciq-tab"}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="ciq-grid-3">
          <div className="ciq-tile">
            <div>
              <div className="ciq-kicker">Jurisdiction &amp; Unit</div>
              <div className="ciq-value-lg" style={{ marginTop: 6 }}>{active.jurisdiction}</div>
            </div>
            <div className="ciq-value-sub">{active.currency}</div>
          </div>
          <div className="ciq-tile">
            <div>
              <div className="ciq-kicker">Sample Activity / Mass</div>
              <div className="ciq-value-lg" style={{ marginTop: 6 }}>{active.sampleFareOrMass}</div>
            </div>
            <div className="ciq-note">{active.co2eDeltaKg}</div>
          </div>
          <div className="ciq-tile ciq-tile-cbam">
            <div>
              <div className="ciq-kicker">Ledger Lane &amp; Boundary</div>
              <div className="ciq-value-lg" style={{ marginTop: 6 }}>{active.streamLane}</div>
            </div>
            <p className="ciq-note">{active.regulatoryNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
`;
fs.writeFileSync(path.join(compDir, "GlobalCorridorPortability.tsx"), corridorTsx, "utf8");

// 4. Rewrite EuCbamProvenancePanel.tsx with 100% Pure CSS classes
const cbamTsx = `"use client";

import React, { useEffect, useState } from "react";

interface ChainBatch {
  batchId: string;
  materialStream: "Secondary Aluminium Scrap" | "Recycled Steel Billet" | "Campus Packaging & Air (Non-CBAM)";
  scopeTag: "EU CBAM Metal Scope" | "Ghana Local / Non-CBAM";
  massKg: number;
  gateVerified: boolean;
  hubWeighbridgeVerified: boolean;
  verifierStatus: "Ready for Accredited Verifier Review" | "Local Civic / Non-CBAM Stream";
}

const STORAGE_KEY = "carboniq_eu_cbam_batches_v1";

const INITIAL_BATCHES: ChainBatch[] = [
  {
    batchId: "CIQ-ACC-AL-0842",
    materialStream: "Secondary Aluminium Scrap",
    scopeTag: "EU CBAM Metal Scope",
    massKg: 1420.5,
    gateVerified: true,
    hubWeighbridgeVerified: true,
    verifierStatus: "Ready for Accredited Verifier Review",
  },
  {
    batchId: "CIQ-ACC-ST-0319",
    materialStream: "Recycled Steel Billet",
    scopeTag: "EU CBAM Metal Scope",
    massKg: 2850.0,
    gateVerified: true,
    hubWeighbridgeVerified: false,
    verifierStatus: "Ready for Accredited Verifier Review",
  },
  {
    batchId: "CIQ-UGL-PKG-0114",
    materialStream: "Campus Packaging & Air (Non-CBAM)",
    scopeTag: "Ghana Local / Non-CBAM",
    massKg: 194.2,
    gateVerified: true,
    hubWeighbridgeVerified: true,
    verifierStatus: "Local Civic / Non-CBAM Stream",
  },
];

export default function EuCbamProvenancePanel() {
  const [batches, setBatches] = useState<ChainBatch[]>(INITIAL_BATCHES);
  const [selectedScope, setSelectedScope] = useState<"ALL" | "CBAM" | "LOCAL">("ALL");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setBatches(JSON.parse(saved));
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const toggleWeighbridge = (batchId: string) => {
    setBatches((prev) => {
      const next = prev.map((b) =>
        b.batchId === batchId
          ? { ...b, hubWeighbridgeVerified: !b.hubWeighbridgeVerified }
          : b
      );
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  };

  const filtered = batches.filter((b) => {
    if (selectedScope === "CBAM") return b.scopeTag === "EU CBAM Metal Scope";
    if (selectedScope === "LOCAL") return b.scopeTag === "Ghana Local / Non-CBAM";
    return true;
  });

  const lockedCount = batches.filter((b) => b.gateVerified && b.hubWeighbridgeVerified).length;

  return (
    <section className="ciq-card">
      <div className="ciq-header">
        <div className="ciq-header-row">
          <div>
            <div className="ciq-pills-row">
              <span className="ciq-pill-gold">★ EU CBAM &amp; DPP Data Provenance</span>
              <span className="ciq-pill-glass">Simulated Demo Ledger</span>
            </div>
            <h2 className="ciq-title">Chain-of-Custody &amp; Two-Stage Verification Ledger</h2>
            <p className="ciq-subtitle">
              Separates EU CBAM secondary metals (iron, steel, aluminium) from non-CBAM local packaging &amp; air telemetry without replacing accredited EU verifiers.
            </p>
          </div>
          <div className="ciq-stat-box">
            <div className="ciq-stat-label">Two-Stage Locks Active</div>
            <div className="ciq-stat-value">
              {lockedCount} / {batches.length} batches
            </div>
          </div>
        </div>
      </div>

      <div className="ciq-body">
        <div className="ciq-tabs" role="tablist" aria-label="Stream Scope Filter">
          {(["ALL", "CBAM", "LOCAL"] as const).map((tab) => {
            const active = selectedScope === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedScope(tab)}
                className={active ? "ciq-tab ciq-tab-active" : "ciq-tab"}
              >
                {tab === "ALL"
                  ? "All Streams"
                  : tab === "CBAM"
                  ? "★ EU CBAM Metals Only"
                  : "Local / Non-CBAM Stream"}
              </button>
            );
          })}
        </div>

        <div className="ciq-grid-3">
          {filtered.map((batch) => {
            const isCbam = batch.scopeTag === "EU CBAM Metal Scope";
            const isLocked = batch.gateVerified && batch.hubWeighbridgeVerified;
            return (
              <article
                key={batch.batchId}
                className={isCbam ? "ciq-tile ciq-tile-cbam" : "ciq-tile"}
              >
                <div>
                  <div className="ciq-batch-top">
                    <span className="ciq-mono-id">{batch.batchId}</span>
                    <span className={isLocked ? "ciq-badge-locked" : "ciq-badge-pending"}>
                      {isLocked ? "Gate + Hub Locked" : "Awaiting Hub Lock"}
                    </span>
                  </div>
                  <h3 className="ciq-batch-title">{batch.materialStream}</h3>
                  <div className="ciq-value-sub">{batch.scopeTag}</div>
                  <div className="ciq-mass">{batch.massKg.toFixed(1)} kg</div>
                  <p className="ciq-note" style={{ marginTop: 4 }}>{batch.verifierStatus}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleWeighbridge(batch.batchId)}
                  className="ciq-btn-primary"
                >
                  {batch.hubWeighbridgeVerified
                    ? "Reset Hub Weighbridge Lock"
                    : "Confirm Hub Weighbridge Lock"}
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
`;
fs.writeFileSync(path.join(compDir, "EuCbamProvenancePanel.tsx"), cbamTsx, "utf8");

// 5. Rewrite FeaturesComplianceHub.tsx: Sleek compact summary card on main page + gorgeous tabbed modal window
const featuresTsx = `"use client";

import React, { useEffect, useState } from "react";

type HubTab = "FEATURES" | "REGULATIONS" | "SECURITY";

const APP_FEATURES = [
  {
    id: "corridors",
    title: "Cross-Corridor Mobility & Transit Portability",
    category: "EU · UK · Aviation · Ghana",
    summary:
      "One zero-custody cryptographic identity spanning EU corridors, London Oyster/TfL commutes, international flights, and Accra Rail / EV charging.",
    highlights: [
      "Separate currency & emission lanes (EUR, GBP, GHS)",
      "Aviation telemetry isolated from urban transit & CBAM",
      "Energy Commission licensed EV charger discovery",
    ],
  },
  {
    id: "cbam-ledger",
    title: "Two-Stage Verification Ledger (Secondary Metals)",
    category: "EU CBAM & DPP",
    summary:
      "Pairs collector gate logs with independent scrap-hub weighbridge confirmation so recycled iron, steel, and aluminium provenance stays tamper-resistant.",
    highlights: [
      "Dedicated exclusively to CBAM-covered secondary metals",
      "Dual-stage Gate + Hub lock prevents inflated claims",
      "Structured pre-audit exports for accredited verifiers",
    ],
  },
  {
    id: "epa-packaging-air",
    title: "Post-Styrofoam Packaging & Calibrated Air Telemetry",
    category: "Ghana EPA Wedge",
    summary:
      "Tracks 7 post-EPS packaging classes, meal-price shifts, and thermal leakage alongside humidity-corrected ambient PM2.5 baselines.",
    highlights: [
      "Downstream zone audits remove vendor self-reporting bias",
      "48–72h co-location calibration removes coastal humidity drift",
      "Strictly separated from EU CBAM metal streams",
    ],
  },
  {
    id: "offline-pqc",
    title: "Offline-First Static PWA, Android APK & PQC Vault",
    category: "Zero-Custody Security",
    summary:
      "Runs smoothly in Airplane Mode with deterministic event_uuid receipts and hybrid post-quantum encryption for linked payout destinations.",
    highlights: [
      "RSA-2048 OAEP + NIST FIPS 203 ML-KEM-768 + AES-256-GCM",
      "Zero-PIN non-custodial linking for MoMo & bank payouts",
      "Deterministic event_uuid prevents duplicate sync records",
    ],
  },
];

const REGULATORY_ALIGNMENTS = [
  {
    id: "eu-cbam",
    framework: "EU CBAM (Definitive Regime 2026) & UK CBAM (2027)",
    jurisdiction: "European Union & UK",
    featureMapping: "Two-Stage Weighbridge Ledger (Iron, Steel, Aluminium)",
    alignment:
      "Captures timestamped source mass and origin records for recycled scrap metals so exporters and EU importers can document actual lower-carbon inputs instead of punitive default values.",
    boundary:
      "Excludes household plastics, food packs, and commutes, and never replaces EU-accredited third-party verifiers or customs declarants.",
  },
  {
    id: "eu-dpp-gdpr",
    framework: "EU / UK GDPR & Digital Product Passport (DPP)",
    jurisdiction: "EU Single Market & UK",
    featureMapping: "Role-Scoped Lenses & Portable PQC Identity",
    alignment:
      "Enforces need-to-know data minimization: collectors see nearby jobs, hubs see weighbridge batches, and authorities see anonymized zone aggregates with zero personal identifiers.",
    boundary:
      "No raw TfL/Oyster travel histories, household addresses, or private commercial prices are exposed on regulator dashboards.",
  },
  {
    id: "bog-act-987",
    framework: "Bank of Ghana Payment Systems & Services Act (Act 987)",
    jurisdiction: "Ghana",
    featureMapping: "Zero-PIN Encrypted MoMo & Bank Payout Linking",
    alignment:
      "Encrypts payout destinations on-device without custody of funds. Live settlement routes through licensed Ghanaian PSPs or direct on-site cash/MoMo agreement.",
    boundary:
      "Never asks for or stores MoMo PINs or banking credentials, and never operates as an unlicensed stored-value wallet.",
  },
  {
    id: "ghana-epa",
    framework: "Ghana EPA Styrofoam (EPS) Ban & Air Quality Standards",
    jurisdiction: "Ghana",
    featureMapping: "7-Class Packaging Audits & Humidity-Calibrated PM2.5",
    alignment:
      "Monitors post-EPS substitution mixes, surcharge inflation, and reference-calibrated ambient PM2.5 across campus and municipal zones.",
    boundary:
      "Publishes zone-level statistical summaries only; never targets individual vendors or mixes local waste into EU CBAM.",
  },
  {
    id: "nist-pqc-csp",
    framework: "NIST FIPS 203 (ML-KEM-768) & Strict Web/APK Hardening",
    jurisdiction: "Global AppSec Standard",
    featureMapping: "Hybrid PQC Envelope, Hash-Locked CSP & Static APK",
    alignment:
      "Protects payout payloads against Harvest-Now-Decrypt-Later attacks using ML-KEM-768 + RSA-2048 OAEP + AES-256-GCM, SHA-256 CSP script hashes, and zero cleartext HTTP.",
    boundary:
      "Private decryption keys remain isolated offline in an encrypted scrypt + AES-256-GCM vault—never bundled in client code or Git.",
  },
];

const SECURITY_CONTROLS = [
  {
    label: "Post-Quantum Envelope",
    value: "RSA-2048 OAEP + ML-KEM-768 + AES-256-GCM",
    detail: "Ciphertext-bound HKDF-SHA-256 combiner defends against classical and Shor-class attacks.",
  },
  {
    label: "Content Security Policy",
    value: "Strict SHA-256 Hash-Locked CSP",
    detail: "Inline script hashes computed at build time; zero unsafe-eval or cleartext HTTP.",
  },
  {
    label: "Zero-PIN & Zero-Custody",
    value: "No PINs · No Held Funds",
    detail: "Client never requests PINs or banking passwords and never holds user balances.",
  },
  {
    label: "Offline Idempotency",
    value: "Deterministic event_uuid",
    detail: "Offline queues sync cleanly without losing events or double-counting records.",
  },
];

function ModalTabsContent({
  activeTab,
  setActiveTab,
}: {
  activeTab: HubTab;
  setActiveTab: (tab: HubTab) => void;
}) {
  return (
    <div>
      <div className="ciq-tabs" role="tablist" aria-label="Features and Regulatory Alignment Tabs">
        {(
          [
            { key: "FEATURES", label: "App Features (4)" },
            { key: "REGULATIONS", label: "★ Regulatory Alignment (5)" },
            { key: "SECURITY", label: "Security & Privacy Proofs" },
          ] as const
        ).map((tab) => {
          const selected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.key)}
              className={selected ? "ciq-tab ciq-tab-active" : "ciq-tab"}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "FEATURES" && (
        <div className="ciq-grid-2">
          {APP_FEATURES.map((feat) => (
            <article key={feat.id} className="ciq-tile">
              <div>
                <div className="ciq-batch-top">
                  <span className="ciq-badge-locked">{feat.category}</span>
                </div>
                <h3 className="ciq-batch-title">{feat.title}</h3>
                <p className="ciq-note">{feat.summary}</p>
                <ul className="ciq-list">
                  {feat.highlights.map((item) => (
                    <li key={item}>
                      <span className="ciq-chip-star" aria-hidden="true">★</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeTab === "REGULATIONS" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {REGULATORY_ALIGNMENTS.map((reg) => (
            <article key={reg.id} className="ciq-reg-card">
              <div className="ciq-batch-top" style={{ flexWrap: "wrap" }}>
                <div>
                  <h3 className="ciq-batch-title" style={{ marginTop: 0 }}>{reg.framework}</h3>
                  <div className="ciq-value-sub">Feature: {reg.featureMapping}</div>
                </div>
                <span className="ciq-badge-locked">{reg.jurisdiction}</span>
              </div>
              <div className="ciq-grid-2">
                <div className="ciq-reg-subbox">
                  <div className="ciq-kicker" style={{ color: "#003399" }}>How CarbonIQ Aligns</div>
                  <p className="ciq-note" style={{ marginTop: 4, color: "#0B1B36" }}>{reg.alignment}</p>
                </div>
                <div className="ciq-reg-subbox-alt">
                  <div className="ciq-kicker" style={{ color: "#003399" }}>Honest Scope Boundary</div>
                  <p className="ciq-note" style={{ marginTop: 4, color: "#0B1B36" }}>{reg.boundary}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeTab === "SECURITY" && (
        <div className="ciq-grid-2">
          {SECURITY_CONTROLS.map((ctrl) => (
            <div key={ctrl.label} className="ciq-tile">
              <div>
                <div className="ciq-kicker">{ctrl.label}</div>
                <div className="ciq-mono-id" style={{ marginTop: 6 }}>{ctrl.value}</div>
                <p className="ciq-note" style={{ marginTop: 6 }}>{ctrl.detail}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function FeaturesComplianceHub() {
  const [activeTab, setActiveTab] = useState<HubTab>("REGULATIONS");
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  const openWithTab = (tab: HubTab) => {
    setActiveTab(tab);
    setModalOpen(true);
  };

  return (
    <>
      {/* Sleek Compact Compliance Card (Keeps Mobile Home Screen Uncluttered) */}
      <section className="ciq-card">
        <div className="ciq-header">
          <div className="ciq-header-row" style={{ alignItems: "center" }}>
            <div>
              <div className="ciq-pills-row">
                <span className="ciq-pill-gold">★ Platform Capabilities &amp; Regulatory Alignment</span>
              </div>
              <h2 className="ciq-title">App Features &amp; Regulatory Compliance Guide</h2>
              <p className="ciq-subtitle">
                Mapped to EU CBAM, GDPR/DPP, Bank of Ghana Act 987, Ghana EPA, and NIST FIPS 203 ML-KEM-768 with explicit non-overclaiming boundaries.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openWithTab("REGULATIONS")}
              className="ciq-btn-gold"
            >
              Inspect Full Guide ↗
            </button>
          </div>
        </div>

        <div className="ciq-body" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="ciq-chip-row">
            <span className="ciq-chip"><span className="ciq-chip-star">★</span> EU CBAM 2026</span>
            <span className="ciq-chip"><span className="ciq-chip-star">★</span> GDPR &amp; DPP</span>
            <span className="ciq-chip"><span className="ciq-chip-star">★</span> BoG Act 987 Zero-PIN</span>
            <span className="ciq-chip"><span className="ciq-chip-star">★</span> Ghana EPA EPS &amp; PM2.5</span>
            <span className="ciq-chip"><span className="ciq-chip-star">★</span> NIST ML-KEM-768</span>
          </div>

          <div className="ciq-tabs" style={{ marginBottom: 0 }}>
            <button type="button" className="ciq-tab" onClick={() => openWithTab("FEATURES")}>
              View App Features (4)
            </button>
            <button type="button" className="ciq-tab ciq-tab-active" onClick={() => openWithTab("REGULATIONS")}>
              ★ View Regulatory Alignment (5)
            </button>
            <button type="button" className="ciq-tab" onClick={() => openWithTab("SECURITY")}>
              Security &amp; Privacy Proofs
            </button>
          </div>
        </div>
      </section>

      {/* Floating Quick-Access Button */}
      <button
        type="button"
        onClick={() => openWithTab("REGULATIONS")}
        className="ciq-fab"
        aria-label="Open App Features and Regulatory Alignment Window"
      >
        <span style={{ color: "#FFCC00" }} aria-hidden="true">★</span>
        <span>Features &amp; Regulations</span>
      </button>

      {/* Full Tabbed Pop-Out Window */}
      {modalOpen && (
        <div
          className="ciq-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ciq-features-modal-title"
          onClick={() => setModalOpen(false)}
        >
          <div className="ciq-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ciq-header">
              <div className="ciq-header-row" style={{ alignItems: "center" }}>
                <div>
                  <div className="ciq-pills-row" style={{ marginBottom: 6 }}>
                    <span className="ciq-pill-gold">★ CarbonIQ Compliance Window</span>
                  </div>
                  <h2 id="ciq-features-modal-title" className="ciq-title" style={{ fontSize: 17 }}>
                    App Features &amp; Regulatory Alignment
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="ciq-btn-gold"
                  aria-label="Close window"
                >
                  Close ✕
                </button>
              </div>
            </div>
            <div className="ciq-modal-scroll">
              <ModalTabsContent activeTab={activeTab} setActiveTab={setActiveTab} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
`;
fs.writeFileSync(path.join(compDir, "FeaturesComplianceHub.tsx"), featuresTsx, "utf8");

// 6. Clean up wrapper div in src/app/layout.tsx to use pure CSS .ciq-shell
const layoutPath = path.join(appDir, "layout.tsx");
if (fs.existsSync(layoutPath)) {
  let layout = fs.readFileSync(layoutPath, "utf8");
  layout = layout.replace(
    /<div data-ciq-eu-global-shell="true"[^>]*>/,
    '<div data-ciq-eu-global-shell="true" className="ciq-shell">'
  );
  fs.writeFileSync(layoutPath, layout, "utf8");
  console.log("Updated layout wrapper to pure CSS .ciq-shell.");
}