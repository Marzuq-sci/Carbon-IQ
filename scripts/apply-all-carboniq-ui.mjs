import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const appDir = path.join(root, "src", "app");
const compDir = path.join(root, "src", "components");
fs.mkdirSync(appDir, { recursive: true });
fs.mkdirSync(compDir, { recursive: true });

// 1. Nordic Civic & Industrial Precision tokens in globals.css
const cssPath = path.join(appDir, "globals.css");
const euTokensCss = `
/* CarbonIQ Nordic Civic & EU-Ready Design Tokens */
:root {
  --ciq-deep-forest: #193B33;
  --ciq-eco-emerald: #306D52;
  --ciq-fresh-mint: #AEEDCB;
  --ciq-canvas-tint: #F4F7F5;
  --ciq-surface-card: #FFFFFF;
  --ciq-soft-border: #D6E3DC;
  --ciq-ink-dark: #122621;
  --ciq-muted-text: #4A635C;
  --ciq-coral-alert: #E06D53;
  --ciq-warm-amber: #D48A29;
}

.ciq-tabular {
  font-variant-numeric: tabular-nums;
}

.ciq-nordic-card {
  background: var(--ciq-surface-card);
  border: 1px solid var(--ciq-soft-border);
  border-radius: 10px;
  box-shadow: none;
}

.ciq-badge-scope {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  border: 1px solid var(--ciq-soft-border);
  background: var(--ciq-canvas-tint);
  color: var(--ciq-deep-forest);
  border-radius: 9999px;
  padding: 0.2rem 0.65rem;
  font-size: 0.75rem;
  font-weight: 600;
}
`;

const existingCss = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, "utf8") : "";
if (!existingCss.includes("--ciq-deep-forest")) {
  fs.writeFileSync(cssPath, existingCss + "\n" + euTokensCss.trimStart(), "utf8");
  console.log("Updated src/app/globals.css with Nordic Civic tokens.");
}

// 2. EU CBAM vs. Ghana Local / Non-CBAM Provenance Ledger
const cbamCompPath = path.join(compDir, "EuCbamProvenancePanel.tsx");
const cbamComponent = `"use client";

import React, { useState } from "react";

interface ChainBatch {
  batchId: string;
  materialStream: "Secondary Aluminium Scrap" | "Recycled Steel Billet" | "Campus Packaging & Air (Non-CBAM)";
  scopeTag: "EU CBAM Metal Scope" | "Ghana Local / Non-CBAM";
  massKg: number;
  gateVerified: boolean;
  hubWeighbridgeVerified: boolean;
  verifierStatus: "Ready for Accredited Verifier Review" | "Local Civic / Non-CBAM Stream";
}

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

  const toggleWeighbridge = (batchId: string) => {
    setBatches((prev) =>
      prev.map((b) =>
        b.batchId === batchId
          ? { ...b, hubWeighbridgeVerified: !b.hubWeighbridgeVerified }
          : b
      )
    );
  };

  const filtered = batches.filter((b) => {
    if (selectedScope === "CBAM") return b.scopeTag === "EU CBAM Metal Scope";
    if (selectedScope === "LOCAL") return b.scopeTag === "Ghana Local / Non-CBAM";
    return true;
  });

  const lockedCount = batches.filter((b) => b.gateVerified && b.hubWeighbridgeVerified).length;

  return (
    <section className="ciq-nordic-card p-5 text-[#122621]">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D6E3DC] pb-4">
        <div>
          <span className="ciq-badge-scope">Nordic Civic Precision · EU CBAM &amp; DPP Data Provenance</span>
          <h2 className="mt-2 text-lg font-semibold text-[#193B33]">
            Chain-of-Custody &amp; Two-Stage Verification Ledger
          </h2>
          <p className="mt-1 text-sm text-[#4A635C]">
            Separates secondary metals (iron, steel, aluminium) from non-CBAM local packaging &amp; air telemetry.
            Structured provenance supports downstream reviewers without replacing accredited EU CBAM verifiers.
          </p>
        </div>
        <div className="rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] px-3.5 py-2 text-right ciq-tabular">
          <div className="text-xs font-medium text-[#4A635C]">Two-Stage Locks Active</div>
          <div className="text-base font-semibold text-[#193B33]">
            {lockedCount} / {batches.length} batches
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {(["ALL", "CBAM", "LOCAL"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setSelectedScope(tab)}
            className={
              selectedScope === tab
                ? "rounded-md bg-[#193B33] px-3 py-1.5 text-xs font-medium text-white"
                : "rounded-md border border-[#D6E3DC] bg-white px-3 py-1.5 text-xs font-medium text-[#122621] hover:bg-[#F4F7F5]"
            }
          >
            {tab === "ALL"
              ? "All Streams"
              : tab === "CBAM"
              ? "CBAM Metals Only"
              : "Ghana Local / Non-CBAM"}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {filtered.map((batch) => {
          const isLocked = batch.gateVerified && batch.hubWeighbridgeVerified;
          return (
            <article
              key={batch.batchId}
              className="rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#193B33] ciq-tabular">
                    {batch.batchId}
                  </span>
                  <span
                    className={
                      isLocked
                        ? "rounded bg-[#AEEDCB] px-2 py-0.5 text-[11px] font-semibold text-[#193B33]"
                        : "rounded bg-[#FFF4E5] px-2 py-0.5 text-[11px] font-semibold text-[#9A5B08]"
                    }
                  >
                    {isLocked ? "Gate + Hub Locked" : "Awaiting Hub Lock"}
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-semibold text-[#122621]">{batch.materialStream}</h3>
                <p className="mt-1 text-xs text-[#4A635C]">{batch.scopeTag}</p>
                <div className="mt-3 text-sm font-semibold text-[#193B33] ciq-tabular">
                  {batch.massKg.toFixed(1)} kg
                </div>
                <p className="mt-1 text-[11px] text-[#4A635C]">{batch.verifierStatus}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleWeighbridge(batch.batchId)}
                className="w-full rounded-md bg-[#306D52] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#193B33]"
              >
                {batch.hubWeighbridgeVerified ? "Reset Hub Weighbridge Lock" : "Confirm Hub Weighbridge Lock"}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
`;
fs.writeFileSync(cbamCompPath, cbamComponent, "utf8");
console.log("Wrote src/components/EuCbamProvenancePanel.tsx");

// 3. Global Corridor Portability (UK Oyster, Flight LHR <-> ACC / EU, Accra Ghana, EU CBAM)
const corridorCompPath = path.join(compDir, "GlobalCorridorPortability.tsx");
const corridorComponent = `"use client";

import React, { useState } from "react";

type CorridorKey = "OYSTER_UK" | "FLIGHT_GLOBAL" | "ACCRA_GH" | "EU_CBAM";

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

const CORRIDORS: Record<CorridorKey, CorridorSpec> = {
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
  EU_CBAM: {
    key: "EU_CBAM",
    label: "EU CBAM Corridor 🇪🇺",
    jurisdiction: "EU Single Market (Finland / Slovakia)",
    currency: "EUR (€)",
    sampleFareOrMass: "1,420.5 kg secondary metal batch",
    co2eDeltaKg: "Gate + Hub Weighbridge Locked",
    streamLane: "EU CBAM Metal Scope (Iron/Steel/Aluminium)",
    regulatoryNote: "Structured chain-of-custody record for accredited verifier review; excludes local waste.",
  },
};

export default function GlobalCorridorPortability() {
  const [activeKey, setActiveKey] = useState<CorridorKey>("OYSTER_UK");
  const active = CORRIDORS[activeKey];

  return (
    <section className="ciq-nordic-card p-5 text-[#122621]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D6E3DC] pb-3.5">
        <div>
          <span className="ciq-badge-scope">Portable Zero-Custody PQC Identity · UK · Flight · Ghana 🇬🇭 · EU 🇪🇺</span>
          <h2 className="mt-2 text-lg font-semibold text-[#193B33]">
            Cross-Corridor Transit, Flight &amp; Provenance Switcher
          </h2>
        </div>
        <div className="rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] px-3 py-1.5 text-xs font-medium text-[#193B33] ciq-tabular">
          Active Corridor: {active.label}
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
              onClick={() => setActiveKey(key)}
              className={
                selected
                  ? "rounded-md bg-[#193B33] px-3 py-1.5 text-xs font-medium text-white"
                  : "rounded-md border border-[#D6E3DC] bg-white px-3 py-1.5 text-xs font-medium text-[#122621] hover:bg-[#F4F7F5]"
              }
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3 ciq-tabular">
        <div className="rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] p-3.5">
          <div className="text-xs text-[#4A635C]">Jurisdiction &amp; Unit</div>
          <div className="mt-1 text-sm font-semibold text-[#193B33]">{active.jurisdiction}</div>
          <div className="mt-0.5 text-xs text-[#306D52]">{active.currency}</div>
        </div>
        <div className="rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] p-3.5">
          <div className="text-xs text-[#4A635C]">Sample Activity / Mass</div>
          <div className="mt-1 text-sm font-semibold text-[#193B33]">{active.sampleFareOrMass}</div>
          <div className="mt-0.5 text-xs text-[#122621]">{active.co2eDeltaKg}</div>
        </div>
        <div className="rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] p-3.5">
          <div className="text-xs text-[#4A635C]">Ledger Lane &amp; Boundary</div>
          <div className="mt-1 text-sm font-semibold text-[#193B33]">{active.streamLane}</div>
          <div className="mt-0.5 text-xs text-[#4A635C]">{active.regulatoryNote}</div>
        </div>
      </div>
    </section>
  );
}
`;
fs.writeFileSync(corridorCompPath, corridorComponent, "utf8");
console.log("Wrote src/components/GlobalCorridorPortability.tsx");

// 4. Layout canvas class
const layoutPath = path.join(appDir, "layout.tsx");
if (fs.existsSync(layoutPath)) {
  let layout = fs.readFileSync(layoutPath, "utf8");
  if (!layout.includes("bg-[#F4F7F5]")) {
    layout = layout.replace(/<body([^>]*)>/, (match, attrs) => {
      if (attrs.includes("className=")) {
        return `<body${attrs.replace(/className=(["'])(.*?)\1/, 'className=$1$2 bg-[#F4F7F5] text-[#122621] antialiased$1')}>`;
      }
      return `<body${attrs} className="bg-[#F4F7F5] text-[#122621] antialiased">`;
    });
    fs.writeFileSync(layoutPath, layout, "utf8");
    console.log("Updated src/app/layout.tsx.");
  }
}

// 5. Wire both components into src/app/page.tsx (idempotent)
const pagePath = path.join(appDir, "page.tsx");
if (fs.existsSync(pagePath)) {
  let page = fs.readFileSync(pagePath, "utf8");

  const importsToAdd = [];
  if (!page.includes("EuCbamProvenancePanel")) {
    importsToAdd.push('import EuCbamProvenancePanel from "@/components/EuCbamProvenancePanel";');
  }
  if (!page.includes("GlobalCorridorPortability")) {
    importsToAdd.push('import GlobalCorridorPortability from "@/components/GlobalCorridorPortability";');
  }

  if (importsToAdd.length > 0) {
    const importLines = [...page.matchAll(/^import .*;?\r?\n/gm)];
    const block = importsToAdd.join("\n") + "\n";
    if (importLines.length > 0) {
      const last = importLines[importLines.length - 1];
      const idx = last.index + last[0].length;
      page = page.slice(0, idx) + block + page.slice(idx);
    } else {
      page = block + page;
    }
  }

  if (!page.includes('data-ciq-eu-global-shell="true"')) {
    const sectionBlock = `
      <div data-ciq-eu-global-shell="true" className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <GlobalCorridorPortability />
        <EuCbamProvenancePanel />
      </div>
`;
    if (page.includes("</main>")) {
      page = page.replace("</main>", `${sectionBlock}    </main>`);
    } else {
      const lastClose = page.lastIndexOf("</div>");
      if (lastClose !== -1) {
        page = page.slice(0, lastClose) + sectionBlock + page.slice(lastClose);
      } else {
        page = page + sectionBlock;
      }
    }
  }

  fs.writeFileSync(pagePath, page, "utf8");
  console.log("Wired GlobalCorridorPortability and EuCbamProvenancePanel into src/app/page.tsx.");
}