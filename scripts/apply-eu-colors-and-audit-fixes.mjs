import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const appDir = path.join(root, "src", "app");
const compDir = path.join(root, "src", "components");

// 1. Add official EU Institutional Colors + Dark Mode tokens to globals.css
const cssPath = path.join(appDir, "globals.css");
const euPaletteCss = `
/* Official EU Institutional + Nordic/Ghana Dual-Corridor Tokens */
:root {
  --ciq-eu-blue: #003399;
  --ciq-eu-cobalt: #002673;
  --ciq-eu-gold: #FFCC00;
  --ciq-eu-ice: #EEF3FA;
  --ciq-eu-border: #B8CBE8;
}

.ciq-eu-banner {
  background: linear-gradient(135deg, #003399 0%, #002673 100%);
  border-bottom: 3px solid #FFCC00;
  color: #FFFFFF;
}

.ciq-eu-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  border: 1px solid #FFCC00;
  background: rgba(0, 38, 115, 0.72);
  color: #FFCC00;
  border-radius: 9999px;
  padding: 0.2rem 0.65rem;
  font-size: 0.75rem;
  font-weight: 600;
}
`;

const existingCss = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, "utf8") : "";
if (!existingCss.includes("--ciq-eu-blue")) {
  fs.writeFileSync(cssPath, existingCss + "\n" + euPaletteCss.trimStart(), "utf8");
  console.log("Added EU Reflex Blue (#003399) & EU Star Gold (#FFCC00) tokens to src/app/globals.css.");
}

// 2. Upgrade EuCbamProvenancePanel with EU Colors, Dark Mode, localStorage persistence & Demo badge
const cbamComp = `"use client";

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
      // Ignore storage errors in restricted WebViews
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
        // Ignore storage errors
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
    <section className="overflow-hidden rounded-xl border border-[#B8CBE8] bg-white text-[#122621] dark:border-[#1E3A6E] dark:bg-[#0D1626] dark:text-[#EAF1FB]">
      <div className="ciq-eu-banner p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="ciq-eu-pill">★ EU CBAM &amp; DPP Data Provenance</span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white">
                Simulated Demo Ledger
              </span>
            </div>
            <h2 className="mt-2.5 text-lg font-semibold text-white">
              Chain-of-Custody &amp; Two-Stage Verification Ledger
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-[#DCE7FA]">
              Separates EU CBAM secondary metals (iron, steel, aluminium) in Reflex Blue from non-CBAM
              Ghana packaging &amp; air telemetry in Deep Forest. Structured records support reviewers
              without replacing accredited EU verifiers.
            </p>
          </div>
          <div className="rounded-lg border border-[#FFCC00]/60 bg-[#002673]/80 px-3.5 py-2 text-right ciq-tabular">
            <div className="text-xs font-medium text-[#DCE7FA]">Two-Stage Locks Active</div>
            <div className="text-base font-semibold text-[#FFCC00]">
              {lockedCount} / {batches.length} batches
            </div>
          </div>
        </div>
      </div>

      <div className="p-5">
        <div className="flex flex-wrap gap-2">
          {(["ALL", "CBAM", "LOCAL"] as const).map((tab) => {
            const active = selectedScope === tab;
            const activeClass =
              tab === "LOCAL"
                ? "rounded-md bg-[#193B33] px-3 py-1.5 text-xs font-semibold text-white"
                : "rounded-md bg-[#003399] px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-[#FFCC00]";
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setSelectedScope(tab)}
                className={
                  active
                    ? activeClass
                    : "rounded-md border border-[#B8CBE8] bg-[#EEF3FA] px-3 py-1.5 text-xs font-medium text-[#002673] hover:bg-[#DCE7FA] dark:border-[#24437A] dark:bg-[#13223B] dark:text-[#DCE7FA] dark:hover:bg-[#1B2F52]"
                }
              >
                {tab === "ALL"
                  ? "All Streams"
                  : tab === "CBAM"
                  ? "★ EU CBAM Metals Only"
                  : "Ghana Local / Non-CBAM"}
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {filtered.map((batch) => {
            const isCbam = batch.scopeTag === "EU CBAM Metal Scope";
            const isLocked = batch.gateVerified && batch.hubWeighbridgeVerified;
            return (
              <article
                key={batch.batchId}
                className={
                  isCbam
                    ? "flex flex-col justify-between gap-3 rounded-lg border border-[#B8CBE8] bg-[#EEF3FA] p-4 dark:border-[#264785] dark:bg-[#11203B]"
                    : "flex flex-col justify-between gap-3 rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] p-4 dark:border-[#254A3E] dark:bg-[#102620]"
                }
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={
                        isCbam
                          ? "font-mono text-xs font-semibold text-[#003399] dark:text-[#FFCC00] ciq-tabular"
                          : "font-mono text-xs font-semibold text-[#193B33] dark:text-[#AEEDCB] ciq-tabular"
                      }
                    >
                      {batch.batchId}
                    </span>
                    <span
                      className={
                        isLocked
                          ? isCbam
                            ? "rounded bg-[#003399] px-2 py-0.5 text-[11px] font-semibold text-[#FFCC00]"
                            : "rounded bg-[#AEEDCB] px-2 py-0.5 text-[11px] font-semibold text-[#193B33]"
                          : "rounded bg-[#FFF4E5] px-2 py-0.5 text-[11px] font-semibold text-[#9A5B08] dark:bg-[#3A280A] dark:text-[#F6C473]"
                      }
                    >
                      {isLocked ? "Gate + Hub Locked" : "Awaiting Hub Lock"}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-[#122621] dark:text-white">
                    {batch.materialStream}
                  </h3>
                  <p
                    className={
                      isCbam
                        ? "mt-1 text-xs font-medium text-[#003399] dark:text-[#9FC1FF]"
                        : "mt-1 text-xs font-medium text-[#306D52] dark:text-[#AEEDCB]"
                    }
                  >
                    {batch.scopeTag}
                  </p>
                  <div className="mt-3 text-sm font-semibold text-[#122621] dark:text-white ciq-tabular">
                    {batch.massKg.toFixed(1)} kg
                  </div>
                  <p className="mt-1 text-[11px] text-[#4A635C] dark:text-[#A9BCD6]">
                    {batch.verifierStatus}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleWeighbridge(batch.batchId)}
                  className={
                    isCbam
                      ? "w-full rounded-md bg-[#003399] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#002673] dark:bg-[#1752C8] dark:hover:bg-[#003399]"
                      : "w-full rounded-md bg-[#306D52] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#193B33]"
                  }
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
fs.writeFileSync(path.join(compDir, "EuCbamProvenancePanel.tsx"), cbamComp, "utf8");
console.log("Upgraded src/components/EuCbamProvenancePanel.tsx with EU Colors + Dark Mode.");

// 3. Upgrade GlobalCorridorPortability with EU Reflex Blue + Star Gold, Ghana Deep Forest & Dark Mode
const corridorComp = `"use client";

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
  theme: "EU" | "GHANA" | "TRANSIT";
}

const STORAGE_KEY = "carboniq_active_corridor_v1";

const CORRIDORS: Record<CorridorKey, CorridorSpec> = {
  EU_CBAM: {
    key: "EU_CBAM",
    label: "★ EU CBAM Corridor 🇪🇺",
    jurisdiction: "EU Single Market (Finland / Slovakia)",
    currency: "EUR (€)",
    sampleFareOrMass: "1,420.5 kg secondary metal batch",
    co2eDeltaKg: "Gate + Hub Weighbridge Locked",
    streamLane: "EU CBAM Metal Scope (Iron/Steel/Aluminium)",
    regulatoryNote: "Structured chain-of-custody record for accredited verifier review; excludes local waste.",
    theme: "EU",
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
    theme: "TRANSIT",
  },
  FLIGHT_GLOBAL: {
    key: "FLIGHT_GLOBAL",
    label: "Flight (LHR ↔ ACC / EU)",
    jurisdiction: "International Aviation Corridor",
    currency: "Multi-Currency (GBP / EUR / GHS)",
    sampleFareOrMass: "4,920 km leg (Economy)",
    co2eDeltaKg: "+442.80 kg CO2e flight leg",
    streamLane: "Cross-Border Aviation Telemetry (Separate Ledger)",
    regulatoryNote: "Tracked as distinct aviation emissions—never merged with urban transit or CBAM goods.",
    theme: "TRANSIT",
  },
  ACCRA_GH: {
    key: "ACCRA_GH",
    label: "Accra & Ghana Rail 🇬🇭",
    jurisdiction: "Accra / GhanaPostGPS & Rail",
    currency: "GHS (₵)",
    sampleFareOrMass: "₵14.50 rail/transit · 18.4 kg",
    co2eDeltaKg: "-3.15 kg CO2e modal & recovery",
    streamLane: "Ghana Civic, Rail, Packaging & PM2.5 Stream",
    regulatoryNote: "Offline-first queue with MoMo/Bank PQC envelope export and local plastic/air context.",
    theme: "GHANA",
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
  const isEu = active.theme === "EU";

  return (
    <section
      className={
        isEu
          ? "rounded-xl border border-[#B8CBE8] bg-white p-5 text-[#122621] dark:border-[#24437A] dark:bg-[#0D1626] dark:text-[#EAF1FB]"
          : "rounded-xl border border-[#D6E3DC] bg-white p-5 text-[#122621] dark:border-[#254A3E] dark:bg-[#0F1E1A] dark:text-[#EAF5F0]"
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D6E3DC] pb-3.5 dark:border-white/15">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={
                isEu
                  ? "inline-flex items-center gap-1.5 rounded-full bg-[#003399] px-2.5 py-0.5 text-xs font-semibold text-[#FFCC00]"
                  : "inline-flex items-center gap-1.5 rounded-full bg-[#193B33] px-2.5 py-0.5 text-xs font-semibold text-[#AEEDCB]"
              }
            >
              Portable Zero-Custody PQC Identity · EU 🇪🇺 · UK · Flight · Ghana 🇬🇭
            </span>
            <span className="rounded-full border border-[#D6E3DC] px-2 py-0.5 text-[11px] font-medium text-[#4A635C] dark:border-white/20 dark:text-[#B9CCE0]">
              Demo Preview
            </span>
          </div>
          <h2 className="mt-2 text-lg font-semibold text-[#003399] dark:text-white">
            Cross-Corridor Transit, Flight &amp; Provenance Switcher
          </h2>
        </div>
        <div
          className={
            isEu
              ? "rounded-lg border border-[#FFCC00] bg-[#003399] px-3 py-1.5 text-xs font-semibold text-[#FFCC00] ciq-tabular"
              : "rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] px-3 py-1.5 text-xs font-semibold text-[#193B33] dark:border-[#2C5A4B] dark:bg-[#142D26] dark:text-[#AEEDCB] ciq-tabular"
          }
        >
          Active: {active.label}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {(Object.keys(CORRIDORS) as CorridorKey[]).map((key) => {
          const item = CORRIDORS[key];
          const selected = key === activeKey;
          const euBtn = key === "EU_CBAM";
          return (
            <button
              key={key}
              type="button"
              onClick={() => selectCorridor(key)}
              className={
                selected
                  ? euBtn
                    ? "rounded-md bg-[#003399] px-3 py-1.5 text-xs font-semibold text-[#FFCC00] ring-1 ring-[#FFCC00]"
                    : "rounded-md bg-[#193B33] px-3 py-1.5 text-xs font-semibold text-white"
                  : "rounded-md border border-[#B8CBE8] bg-white px-3 py-1.5 text-xs font-medium text-[#122621] hover:bg-[#EEF3FA] dark:border-white/15 dark:bg-white/5 dark:text-[#DCE7FA] dark:hover:bg-white/10"
              }
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3 ciq-tabular">
        <div
          className={
            isEu
              ? "rounded-lg border border-[#B8CBE8] bg-[#EEF3FA] p-3.5 dark:border-[#264785] dark:bg-[#11203B]"
              : "rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] p-3.5 dark:border-[#254A3E] dark:bg-[#132923]"
          }
        >
          <div className="text-xs text-[#4A635C] dark:text-[#9EB6D4]">Jurisdiction &amp; Unit</div>
          <div className="mt-1 text-sm font-semibold text-[#003399] dark:text-white">{active.jurisdiction}</div>
          <div className="mt-0.5 text-xs font-medium text-[#306D52] dark:text-[#FFCC00]">{active.currency}</div>
        </div>
        <div
          className={
            isEu
              ? "rounded-lg border border-[#B8CBE8] bg-[#EEF3FA] p-3.5 dark:border-[#264785] dark:bg-[#11203B]"
              : "rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] p-3.5 dark:border-[#254A3E] dark:bg-[#132923]"
          }
        >
          <div className="text-xs text-[#4A635C] dark:text-[#9EB6D4]">Sample Activity / Mass</div>
          <div className="mt-1 text-sm font-semibold text-[#003399] dark:text-white">{active.sampleFareOrMass}</div>
          <div className="mt-0.5 text-xs text-[#122621] dark:text-[#DCE7FA]">{active.co2eDeltaKg}</div>
        </div>
        <div
          className={
            isEu
              ? "rounded-lg border border-[#B8CBE8] bg-[#EEF3FA] p-3.5 dark:border-[#264785] dark:bg-[#11203B]"
              : "rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] p-3.5 dark:border-[#254A3E] dark:bg-[#132923]"
          }
        >
          <div className="text-xs text-[#4A635C] dark:text-[#9EB6D4]">Ledger Lane &amp; Boundary</div>
          <div className="mt-1 text-sm font-semibold text-[#003399] dark:text-white">{active.streamLane}</div>
          <div className="mt-0.5 text-xs text-[#4A635C] dark:text-[#B4C6DE]">{active.regulatoryNote}</div>
        </div>
      </div>
    </section>
  );
}
`;
fs.writeFileSync(path.join(compDir, "GlobalCorridorPortability.tsx"), corridorComp, "utf8");
console.log("Upgraded src/components/GlobalCorridorPortability.tsx with EU Colors + Dark Mode.");

// 4. Ensure scripts/inject-csp.mjs always writes out/.nojekyll
const injectCspPath = path.join(root, "scripts", "inject-csp.mjs");
if (fs.existsSync(injectCspPath)) {
  let cspScript = fs.readFileSync(injectCspPath, "utf8");
  if (!cspScript.includes(".nojekyll")) {
    cspScript += `\n// Ensure GitHub Pages serves _next/ static assets\nfs.writeFileSync(path.join(process.cwd(), "out", ".nojekyll"), "", "utf8");\n`;
    fs.writeFileSync(injectCspPath, cspScript, "utf8");
    console.log("Patched scripts/inject-csp.mjs to always emit out/.nojekyll.");
  }
}

// 5. Refine scripts/run-audit.mjs to remove grep false positives and print exact advisory/copy details
const auditPath = path.join(root, "scripts", "run-audit.mjs");
if (fs.existsSync(auditPath)) {
  let auditCode = fs.readFileSync(auditPath, "utf8");
  // Match only real YAML 'uses:' lines (not grep regex strings inside run blocks)
  auditCode = auditCode.replace(
    /const usesMatches = content\.match\(\/uses:\\s\*\[\^\\s#\]\+\/g\) \|\| \[\];/,
    "const usesMatches = [...content.matchAll(/^\\s*-?\\s*uses:\\s+([^\\s#]+)/gm)].map((m) => m[1]);"
  );
  // Ignore negated safety copy like 'never enter your MoMo PIN' or 'never asks for'
  auditCode = auditCode.replace(
    /if \(\/cbam\\s\+certified\|enter\\s\+\(your\\s\+\)\?momo\\s\+pin\|bank\\s\+password\/i\.test\(text\)\) \{[\s\S]*?riskyCopy\.push\(rel\);[\s\S]*?\}/,
    `for (const line of text.split(/\\r?\\n/)) {
    if (/cbam\\s+certified|enter\\s+(your\\s+)?momo\\s+pin|bank\\s+password/i.test(line) && !/never|zero-pin|no\\s+pin|not\\s+store/i.test(line)) {
      riskyCopy.push(rel + " -> " + line.trim().slice(0, 80));
    }
  }`
  );
  fs.writeFileSync(auditPath, auditCode, "utf8");
  console.log("Refined scripts/run-audit.mjs to eliminate false positives.");
}