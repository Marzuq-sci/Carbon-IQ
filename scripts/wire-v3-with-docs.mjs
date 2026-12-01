import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const compDir = path.join(root, "src", "components");
const v3Dir = path.join(compDir, "v3");
const pagePath = path.join(root, "src", "app", "page.tsx");
const layoutPath = path.join(root, "src", "app", "layout.tsx");

const exists = (name) => fs.existsSync(path.join(compDir, `${name}.tsx`));
const mods = {
  GlobalCorridorPortability: exists("GlobalCorridorPortability"),
  EuCbamProvenancePanel: exists("EuCbamProvenancePanel"),
  QuantumCarbonOptimizer: exists("QuantumCarbonOptimizer"),
  RsaShorResearchLab: exists("RsaShorResearchLab"),
  MomoCheckoutFulfillment: exists("MomoCheckoutFulfillment"),
};
console.log("Preserved feature engines wired into CarbonIQ v3:", mods);

for (const oldFile of [
  "CarbonIqLegacyWorkbench.tsx",
  "CarbonIqMasterApp.tsx",
  "MomoUberWorkspace.tsx",
  "CarbonIqDocumentationPortal.tsx",
  "EvSuboptimalityEngine.tsx",
  "LocalChatAnalyzerLab.tsx",
  path.join("v2", "CarbonIqV2Shell.tsx"),
]) {
  const full = path.join(compDir, oldFile);
  if (fs.existsSync(full)) fs.unlinkSync(full);
}

if (fs.existsSync(layoutPath)) {
  let layout = fs.readFileSync(layoutPath, "utf8");
  const before = layout;
  for (const name of [
    "MomoUberWorkspace",
    "CarbonIqDocumentationPortal",
    "EvSuboptimalityEngine",
    "LocalChatAnalyzerLab",
    "CarbonIqMasterApp",
    "CarbonIqV2Shell",
  ]) {
    layout = layout
      .replace(new RegExp(`^import\\s+${name}\\s+from\\s+["'][^"']+["'];?\\s*\\r?\\n`, "gm"), "")
      .replace(new RegExp(`^[ \\t]*<${name}\\s*\\/>\\s*\\r?\\n?`, "gm"), "");
  }
  if (layout !== before) fs.writeFileSync(layoutPath, layout, "utf8");
}

const dynImports = [];
if (mods.GlobalCorridorPortability) dynImports.push('import GlobalCorridorPortability from "@/components/GlobalCorridorPortability";');
if (mods.EuCbamProvenancePanel) dynImports.push('import EuCbamProvenancePanel from "@/components/EuCbamProvenancePanel";');
if (mods.QuantumCarbonOptimizer) dynImports.push('import QuantumCarbonOptimizer from "@/components/QuantumCarbonOptimizer";');
if (mods.RsaShorResearchLab) dynImports.push('import RsaShorResearchLab from "@/components/RsaShorResearchLab";');
if (mods.MomoCheckoutFulfillment) dynImports.push('import MomoCheckoutFulfillment from "@/components/MomoCheckoutFulfillment";');

const shellTsx = `"use client";

import React, { useState } from "react";
import StreetCoverView from "@/components/v3/StreetCoverView";
import MobilityGroundTruthView from "@/components/v3/MobilityGroundTruthView";
import VaultAndCbamView from "@/components/v3/VaultAndCbamView";
import LabsAndDocsView, { LabSheet } from "@/components/v3/LabsAndDocsView";
${dynImports.join("\n")}

type NavTab = "street" | "move" | "vault" | "labs";

const EMERGENCY_LINES = [
  { region: "GH", label: "Ghana Unified Emergency", number: "112", note: "Police · Ambulance · Fire" },
  { region: "GH", label: "Ghana Police Service", number: "191", note: "Direct police line" },
  { region: "GH", label: "National Ambulance", number: "193", note: "Medical dispatch" },
  { region: "GH", label: "Ghana Fire Service", number: "192", note: "Fire & rescue" },
  { region: "GH", label: "Cyber Security Authority", number: "292", note: "24h MoMo & cyber fraud" },
  { region: "GH", label: "CSA Direct / WhatsApp", number: "+233501603111", note: "Report spoofed bank/MoMo prompts" },
  { region: "EU", label: "EU / Schengen Emergency", number: "112", note: "Finland, Slovakia & EU" },
  { region: "UK", label: "UK Emergency Services", number: "999", note: "Police, Ambulance & Fire" },
];

export default function CarbonIqAppShell() {
  const [tab, setTab] = useState<NavTab>("street");
  const [labSheet, setLabSheet] = useState<LabSheet>("docs");
  const [nightMode, setNightMode] = useState<boolean>(true);
  const [sosOpen, setSosOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string>("Street Night Mode · Absa & MoMo Ready · Full Docs");

  const openFullDocs = () => {
    setTab("labs");
    setLabSheet("docs");
    setToast("Viewing Full 8-Chapter Documentation");
  };

  const bgMain = nightMode ? "bg-[#050810] text-slate-100" : "bg-[#F3F6FB] text-[#0B1B36]";
  const muted = nightMode ? "text-slate-400" : "text-slate-600";

  return (
    <div className={\`min-h-screen pb-28 transition-colors duration-150 \${bgMain}\`}>
      <header
        className={\`sticky top-0 z-30 border-b backdrop-blur-md \${
          nightMode ? "border-slate-800/80 bg-[#050810]/90" : "border-slate-200/80 bg-white/90"
        }\`}
      >
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3">
          <button type="button" onClick={() => setTab("street")} className="flex items-center gap-2.5 text-left">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FFCC00] text-xs font-black text-slate-950 shadow-xs">
              CIQ
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-black tracking-tight sm:text-base">CarbonIQ</span>
                <span className="rounded-full bg-[#003399] px-2 py-0.5 text-[10px] font-bold text-[#FFCC00]">
                  Dual-PQC · Accra
                </span>
              </div>
              <p className={\`line-clamp-1 text-[11px] \${muted}\`}>{toast}</p>
            </div>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={openFullDocs}
              className="h-9 rounded-xl bg-[#003399] px-3 text-xs font-black text-[#FFCC00] shadow-xs transition hover:bg-[#0044B8]"
            >
              Docs
            </button>
            <button
              type="button"
              onClick={() => setSosOpen((v) => !v)}
              className="h-9 rounded-xl bg-rose-600 px-3 text-xs font-black text-white shadow-xs transition hover:bg-rose-500"
            >
              SOS
            </button>
            <button
              type="button"
              onClick={() => {
                setNightMode((v) => {
                  const next = !v;
                  setToast(next ? "Street Night Mode" : "Glare-Proof Day Mode");
                  return next;
                });
              }}
              className={\`h-9 rounded-xl border px-3 text-xs font-bold \${
                nightMode ? "border-slate-700 bg-slate-900 text-slate-200" : "border-slate-300 bg-slate-50 text-slate-800"
              }\`}
            >
              {nightMode ? "Day" : "Night"}
            </button>
          </div>
        </div>
      </header>

      {sosOpen && (
        <div className="mx-auto max-w-4xl px-3 pt-3 sm:px-4">
          <div className="rounded-3xl border border-rose-500/50 bg-rose-950/90 p-4 text-white shadow-lg">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-rose-300">
                  1-Tap Offline Emergency Dialer
                </div>
                <div className="text-sm font-extrabold">Tap any line to dial directly</div>
              </div>
              <button
                type="button"
                onClick={() => setSosOpen(false)}
                className="h-8 rounded-lg border border-rose-400/50 px-3 text-xs font-bold text-rose-100"
              >
                Close
              </button>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {EMERGENCY_LINES.map((line) => (
                <a
                  key={\`\${line.region}-\${line.number}\`}
                  href={\`tel:\${line.number}\`}
                  className="flex items-center justify-between rounded-2xl border border-rose-400/30 bg-black/30 px-3.5 py-2.5 transition hover:border-[#FFCC00]"
                >
                  <div>
                    <div className="text-xs font-black">[{line.region}] {line.label}</div>
                    <div className="text-[11px] text-rose-200">{line.note}</div>
                  </div>
                  <span className="rounded-xl bg-[#FFCC00] px-2.5 py-1 font-mono text-xs font-black text-slate-950">
                    {line.number}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-4xl px-3 pt-4 sm:px-4 sm:pt-5">
        <section className={tab === "street" ? "block" : "hidden"}>
          <StreetCoverView
            nightMode={nightMode}
            onJumpMove={() => setTab("move")}
            onJumpVault={() => setTab("vault")}
            onJumpDocs={openFullDocs}
            onNotify={setToast}
          />
        </section>

        <section className={tab === "move" ? "block" : "hidden"}>
          <MobilityGroundTruthView
            nightMode={nightMode}
            corridorSlot={${mods.GlobalCorridorPortability ? "<GlobalCorridorPortability />" : "<div />"}}
            onNotify={setToast}
          />
        </section>

        <section className={tab === "vault" ? "block" : "hidden"}>
          <VaultAndCbamView
            nightMode={nightMode}
            checkoutSlot={${mods.MomoCheckoutFulfillment ? "<MomoCheckoutFulfillment />" : "<div />"}}
            cbamSlot={${mods.EuCbamProvenancePanel ? "<EuCbamProvenancePanel />" : "<div />"}}
            onNotify={setToast}
          />
        </section>

        <section className={tab === "labs" ? "block" : "hidden"}>
          <LabsAndDocsView
            nightMode={nightMode}
            activeSheet={labSheet}
            onSelectSheet={setLabSheet}
            quantumSlot={${mods.QuantumCarbonOptimizer ? "<QuantumCarbonOptimizer />" : "<div />"}}
            rsaSlot={${mods.RsaShorResearchLab ? "<RsaShorResearchLab />" : "<div />"}}
            onNotify={setToast}
          />
        </section>
      </main>

      <nav
        aria-label="CarbonIQ Primary Navigation"
        className={\`fixed inset-x-0 bottom-0 z-30 border-t backdrop-blur-md \${
          nightMode ? "border-slate-800/90 bg-[#050810]/95" : "border-slate-200/90 bg-white/95"
        }\`}
      >
        <div className="mx-auto grid max-w-xl grid-cols-4 gap-1 px-2 py-2">
          {(
            [
              ["street", "Street"],
              ["move", "Move"],
              ["vault", "Vault"],
              ["labs", "Labs & Docs"],
            ] as [NavTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id);
                setToast(\`Active tab: \${label}\`);
              }}
              className={\`flex h-12 items-center justify-center rounded-2xl text-xs font-black transition \${
                tab === id
                  ? "bg-[#FFCC00] text-slate-950 shadow-xs"
                  : nightMode
                  ? "text-slate-300 hover:bg-slate-800/80"
                  : "text-slate-600 hover:bg-slate-100"
              }\`}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
`;

fs.writeFileSync(path.join(v3Dir, "CarbonIqAppShell.tsx"), shellTsx, "utf8");
fs.writeFileSync(
  pagePath,
  `import CarbonIqAppShell from "@/components/v3/CarbonIqAppShell";\n\nexport default function HomePage() {\n  return <CarbonIqAppShell />;\n}\n`,
  "utf8"
);
console.log("Wrote CarbonIqAppShell.tsx and updated src/app/page.tsx.");