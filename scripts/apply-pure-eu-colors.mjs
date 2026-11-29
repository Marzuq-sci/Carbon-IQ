import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const srcDir = path.join(root, "src");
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

// 1. Rewrite EuCbamProvenancePanel.tsx in 100% EU Reflex Blue, Cobalt, Star Gold & Slate Navy (zero green)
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
    <section className="overflow-hidden rounded-xl border border-[#C5D5EC] bg-white text-[#0B1B36] dark:border-[#1E3A6E] dark:bg-[#091326] dark:text-[#EAF1FB]">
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
              Separates EU CBAM secondary metals (iron, steel, aluminium) from non-CBAM local packaging
              &amp; air telemetry. Structured records support downstream reviewers without replacing
              accredited EU verifiers.
            </p>
          </div>
          <div className="rounded-lg border border-[#FFCC00]/70 bg-[#001F5C]/85 px-3.5 py-2 text-right ciq-tabular">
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
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setSelectedScope(tab)}
                className={
                  active
                    ? "rounded-md bg-[#003399] px-3 py-1.5 text-xs font-semibold text-[#FFCC00] ring-1 ring-[#FFCC00]"
                    : "rounded-md border border-[#C5D5EC] bg-[#F2F6FC] px-3 py-1.5 text-xs font-medium text-[#003399] hover:bg-[#E6EEF9] dark:border-[#24437A] dark:bg-[#10203E] dark:text-[#DCE7FA] dark:hover:bg-[#172C54]"
                }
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

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {filtered.map((batch) => {
            const isCbam = batch.scopeTag === "EU CBAM Metal Scope";
            const isLocked = batch.gateVerified && batch.hubWeighbridgeVerified;
            return (
              <article
                key={batch.batchId}
                className={
                  isCbam
                    ? "flex flex-col justify-between gap-3 rounded-lg border border-[#B8CBE8] bg-[#E6EEF9] p-4 dark:border-[#274A8A] dark:bg-[#0F1F3D]"
                    : "flex flex-col justify-between gap-3 rounded-lg border border-[#C5D5EC] bg-[#F2F6FC] p-4 dark:border-[#1E3A6E] dark:bg-[#0D1A33]"
                }
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#003399] dark:text-[#FFCC00] ciq-tabular">
                      {batch.batchId}
                    </span>
                    <span
                      className={
                        isLocked
                          ? "rounded bg-[#003399] px-2 py-0.5 text-[11px] font-semibold text-[#FFCC00]"
                          : "rounded bg-[#FFF4D6] px-2 py-0.5 text-[11px] font-semibold text-[#8A5A00] dark:bg-[#3A2B0A] dark:text-[#FFCC00]"
                      }
                    >
                      {isLocked ? "Gate + Hub Locked" : "Awaiting Hub Lock"}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-[#0B1B36] dark:text-white">
                    {batch.materialStream}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#0044B8] dark:text-[#9FC1FF]">
                    {batch.scopeTag}
                  </p>
                  <div className="mt-3 text-sm font-semibold text-[#003399] dark:text-white ciq-tabular">
                    {batch.massKg.toFixed(1)} kg
                  </div>
                  <p className="mt-1 text-[11px] text-[#475A78] dark:text-[#A9BCD6]">
                    {batch.verifierStatus}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleWeighbridge(batch.batchId)}
                  className={
                    isCbam
                      ? "w-full rounded-md bg-[#003399] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#001F5C] dark:bg-[#0044B8] dark:hover:bg-[#003399]"
                      : "w-full rounded-md bg-[#1E3A6E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#003399]"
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

// 2. Rewrite GlobalCorridorPortability.tsx in 100% EU Reflex Blue, Cobalt, Star Gold & Ice/Navy (zero green)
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
    currency: "Multi-Currency (GBP / EUR / GHS)",
    sampleFareOrMass: "4,920 km leg (Economy)",
    co2eDeltaKg: "+442.80 kg CO2e flight leg",
    streamLane: "Cross-Border Aviation Telemetry (Separate Ledger)",
    regulatoryNote: "Tracked as distinct aviation emissions—never merged with urban transit or CBAM goods.",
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
    <section className="rounded-xl border border-[#C5D5EC] bg-white p-5 text-[#0B1B36] dark:border-[#1E3A6E] dark:bg-[#091326] dark:text-[#EAF1FB]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C5D5EC] pb-3.5 dark:border-[#1E3A6E]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#003399] px-2.5 py-0.5 text-xs font-semibold text-[#FFCC00]">
              ★ Portable Zero-Custody PQC Identity · EU 🇪🇺 · UK · Flight · Ghana 🇬🇭
            </span>
            <span className="rounded-full border border-[#C5D5EC] px-2 py-0.5 text-[11px] font-medium text-[#475A78] dark:border-[#274A8A] dark:text-[#B9CCE0]">
              Demo Preview
            </span>
          </div>
          <h2 className="mt-2 text-lg font-semibold text-[#003399] dark:text-white">
            Cross-Corridor Transit, Flight &amp; Provenance Switcher
          </h2>
        </div>
        <div className="rounded-lg border border-[#FFCC00] bg-[#003399] px-3 py-1.5 text-xs font-semibold text-[#FFCC00] ciq-tabular">
          Active: {active.label}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {(Object.keys(CORRIDORS) as CorridorKey[]).map((key) => {
          const item = CORRIDORS[key];
          const selected = key === activeKey;
          return (
            <button
              key={key}
              type="button"
              onClick={() => selectCorridor(key)}
              className={
                selected
                  ? "rounded-md bg-[#003399] px-3 py-1.5 text-xs font-semibold text-[#FFCC00] ring-1 ring-[#FFCC00]"
                  : "rounded-md border border-[#C5D5EC] bg-[#F2F6FC] px-3 py-1.5 text-xs font-medium text-[#003399] hover:bg-[#E6EEF9] dark:border-[#24437A] dark:bg-[#10203E] dark:text-[#DCE7FA] dark:hover:bg-[#172C54]"
              }
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3 ciq-tabular">
        <div className="rounded-lg border border-[#C5D5EC] bg-[#F2F6FC] p-3.5 dark:border-[#24437A] dark:bg-[#0F1F3D]">
          <div className="text-xs text-[#475A78] dark:text-[#9EB6D4]">Jurisdiction &amp; Unit</div>
          <div className="mt-1 text-sm font-semibold text-[#003399] dark:text-white">{active.jurisdiction}</div>
          <div className="mt-0.5 text-xs font-medium text-[#0044B8] dark:text-[#FFCC00]">{active.currency}</div>
        </div>
        <div className="rounded-lg border border-[#C5D5EC] bg-[#F2F6FC] p-3.5 dark:border-[#24437A] dark:bg-[#0F1F3D]">
          <div className="text-xs text-[#475A78] dark:text-[#9EB6D4]">Sample Activity / Mass</div>
          <div className="mt-1 text-sm font-semibold text-[#003399] dark:text-white">{active.sampleFareOrMass}</div>
          <div className="mt-0.5 text-xs text-[#0B1B36] dark:text-[#DCE7FA]">{active.co2eDeltaKg}</div>
        </div>
        <div className="rounded-lg border border-[#C5D5EC] bg-[#F2F6FC] p-3.5 dark:border-[#24437A] dark:bg-[#0F1F3D]">
          <div className="text-xs text-[#475A78] dark:text-[#9EB6D4]">Ledger Lane &amp; Boundary</div>
          <div className="mt-1 text-sm font-semibold text-[#003399] dark:text-white">{active.streamLane}</div>
          <div className="mt-0.5 text-xs text-[#475A78] dark:text-[#B4C6DE]">{active.regulatoryNote}</div>
        </div>
      </div>
    </section>
  );
}
`;
fs.writeFileSync(path.join(compDir, "GlobalCorridorPortability.tsx"), corridorComp, "utf8");

// 3. Sweep all src/ files (page.tsx, layout.tsx, globals.css, components) to replace all green hexes & Tailwind green/emerald/teal classes with EU Blue & Gold
const hexMap = [
  [/#193B33/gi, "#003399"],
  [/#306D52/gi, "#0044B8"],
  [/#AEEDCB/gi, "#FFCC00"],
  [/#F4F7F5/gi, "#F2F6FC"],
  [/#D6E3DC/gi, "#C5D5EC"],
  [/#122621/gi, "#0B1B36"],
  [/#4A635C/gi, "#475A78"],
  [/#102620/gi, "#0D1A33"],
  [/#0F1E1A/gi, "#091326"],
  [/#132923/gi, "#0F1F3D"],
  [/#142D26/gi, "#102242"],
  [/#254A3E/gi, "#1E3A6E"],
  [/#2C5A4B/gi, "#274A8A"],
  [/#064E3B/gi, "#001F5C"],
  [/#065F46/gi, "#002B80"],
  [/#047857/gi, "#003399"],
  [/#059669/gi, "#0044B8"],
  [/#10B981/gi, "#1D4ED8"],
  [/#34D399/gi, "#FFCC00"],
  [/#6EE7B7/gi, "#FFCC00"],
  [/#ECFDF5/gi, "#F2F6FC"],
  [/#D1FAE5/gi, "#E6EEF9"],
];

const twGreenRegex = /(?<![A-Za-z0-9_-])((?:[a-z0-9-]+:)*(?:bg|text|border|ring|from|to|via|fill|stroke|outline|decoration|accent|shadow))-(?:emerald|green|teal)-(\d{2,3}(?:\/\d{1,3})?)/g;

let touched = 0;
for (const file of walkFiles(srcDir, [".ts", ".tsx", ".css", ".js", ".mjs"])) {
  const before = fs.readFileSync(file, "utf8");
  let after = before;
  for (const [pattern, replacement] of hexMap) {
    after = after.replace(pattern, replacement);
  }
  after = after.replace(twGreenRegex, (match, prefix, shade) => {
    // Use EU Star Gold for light highlight text/accents on dark blue surfaces, EU Blue everywhere else
    if (/(?:^|:)text$/.test(prefix) && (shade === "300" || shade === "400")) {
      return `${prefix}-[#FFCC00]`;
    }
    return `${prefix}-blue-${shade}`;
  });
  if (after !== before) {
    fs.writeFileSync(file, after, "utf8");
    touched++;
    console.log("Converted to EU palette:", path.relative(root, file));
  }
}

// 4. Update public/manifest.json & Android APK workflow icon/splash colors to EU Reflex Blue (#003399)
const manifestPath = path.join(root, "public", "manifest.json");
if (fs.existsSync(manifestPath)) {
  const before = fs.readFileSync(manifestPath, "utf8");
  const after = before.replace(/#193B33/gi, "#003399").replace(/#306D52/gi, "#0044B8").replace(/#F4F7F5/gi, "#F2F6FC");
  if (after !== before) {
    fs.writeFileSync(manifestPath, after, "utf8");
    console.log("Updated public/manifest.json to EU Reflex Blue (#003399).");
  }
}

const apkWfPath = path.join(root, ".github", "workflows", "build-apk.yml");
if (fs.existsSync(apkWfPath)) {
  const before = fs.readFileSync(apkWfPath, "utf8");
  const after = before.replace(/#193B33/gi, "#003399").replace(/\r\n/g, "\n");
  if (after !== before) {
    fs.writeFileSync(apkWfPath, after, "utf8");
    console.log("Updated Android APK splash/icon background in build-apk.yml to #003399 (EU Reflex Blue).");
  }
}

console.log(`Done. Converted ${touched} source file(s) to 100% EU Reflex Blue (#003399) & EU Star Gold (#FFCC00).`);