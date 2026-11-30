"use client";

import React, { useMemo, useState } from "react";

type TabId = "home" | "mrv" | "ev" | "docs";

const FULL_DOCS_MD = `# CarbonIQ — Full App & Scope Documentation

## Scope
- **In Scope:** Unified MRV tracking (mobility, two-stage waste/hub verification, smart-grid/appliance eco-cycles), Tier-3 QUBO/annealing & Climate.us research labs, RSA/Shor lab, Dual-PQC envelope (ML-KEM-768 + QCSD-3328 + HKDF-SHA-512 + AES-256-GCM), and offline-ready static web / Android APK delivery.
- **Out of Scope:** Not a deposit-taking bank or central clearing switch; never requests or stores MoMo PINs, banking passwords, or OTPs; treats external channel outages or temporary limits as operational rail events distinct from cryptographic security.
- **Key Isolation:** Private keys remain strictly offline in \`secrets/carboniq-private-keys.enc.json\` (never committed to Git or bundled into client apps).
`;

export default function MomoUberWorkspace() {
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [statusMessage, setStatusMessage] = useState<string>("Ready · Open access · Zero PIN stored");
  const [pUp, setPUp] = useState<number>(0.65);
  const [uUp, setUUp] = useState<number>(12000);
  const [pRisk, setPRisk] = useState<number>(0.15);
  const [lRisk, setLRisk] = useState<number>(18000);
  const [cost, setCost] = useState<number>(1000);

  const expectedValue = useMemo(
    () => pUp * uUp - pRisk * lRisk - cost,
    [pUp, uUp, pRisk, lRisk, cost]
  );

  const downloadDocs = () => {
    const blob = new Blob([FULL_DOCS_MD], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "CarbonIQ_Full_App_and_Scope_Documentation.md";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatusMessage("Downloaded CarbonIQ_Full_App_and_Scope_Documentation.md");
  };

  return (
    <section
      id="ciq-momo-uber-workspace"
      aria-label="CarbonIQ App Store Grade Workspace"
      className="mx-auto my-5 max-w-5xl px-3 sm:px-4"
    >
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
        {/* Top Bar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFCC00] text-sm font-black text-slate-950 shadow-xs">
              CIQ
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                  CarbonIQ
                </h2>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  Open · Offline-Ready
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{statusMessage}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={downloadDocs}
              className="h-11 rounded-xl bg-[#FFCC00] px-4 text-xs font-extrabold text-slate-950 shadow-xs transition hover:bg-[#f2c200] active:scale-[0.99] sm:text-sm"
            >
              Download Docs (.md)
            </button>
          </div>
        </div>

        {/* Clean Segmented Navigation */}
        <div
          role="tablist"
          aria-label="CarbonIQ sections"
          className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80 sm:grid-cols-4"
        >
          {(
            [
              ["home", "Home"],
              ["mrv", "MRV & Rails"],
              ["ev", "EV Simulator"],
              ["docs", "Scope & Docs"],
            ] as [TabId, string][]
          ).map(([id, label]) => {
            const selected = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setActiveTab(id);
                  setStatusMessage(`Viewing ${label}`);
                }}
                className={`h-10 rounded-lg text-xs font-bold transition ${
                  selected
                    ? "bg-[#003399] text-white shadow-xs dark:bg-slate-950 dark:text-[#FFCC00]"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Active Content */}
        <div className="mt-4">
          {activeTab === "home" && (
            <div className="grid gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setActiveTab("mrv")}
                className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-4 text-left transition hover:border-[#003399]/50 dark:border-slate-800 dark:bg-slate-950/50"
              >
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#003399] dark:text-[#FFCC00]">
                  MRV &amp; Resilience
                </div>
                <div className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                  Two-Stage Verification
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  Idempotent events, zero PIN storage, and clear rail-vs-crypto boundaries.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("ev")}
                className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-4 text-left transition hover:border-[#003399]/50 dark:border-slate-800 dark:bg-slate-950/50"
              >
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#003399] dark:text-[#FFCC00]">
                  Decision Math
                </div>
                <div className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                  Live EV Calculator
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  Test expected value and risk trade-offs anytime with instant sliders.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("docs")}
                className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-4 text-left transition hover:border-[#003399]/50 dark:border-slate-800 dark:bg-slate-950/50"
              >
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#003399] dark:text-[#FFCC00]">
                  Documentation
                </div>
                <div className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                  Full Scope &amp; PQC
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  Inspect in-scope vs. out-of-scope boundaries and download full docs.
                </p>
              </button>
            </div>
          )}

          {activeTab === "mrv" && (
            <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/50">
              <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                MRV &amp; Payment-Rail Clarity
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                CarbonIQ pairs offline-ready edge capture and two-stage hub verification with
                Dual-PQC protection (ML-KEM-768 + QCSD-3328 + HKDF-SHA-512 + AES-256-GCM).
                External app/rail slowdowns or temporary limits are treated as channel events
                separately from cryptographic integrity, with zero PIN or password storage.
              </p>
            </div>
          )}

          {activeTab === "ev" && (
            <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/50">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Expected Value Simulator
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                    expectedValue < 0
                      ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                      : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  }`}
                >
                  EV = {expectedValue < 0 ? "-" : "+"}${Math.abs(Math.round(expectedValue)).toLocaleString("en-US")}
                </span>
              </div>

              <div className="mt-3 grid gap-3 text-xs sm:grid-cols-3">
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Upside: {Math.round(pUp * 100)}% * ${uUp}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={pUp}
                    onChange={(e) => setPUp(parseFloat(e.target.value))}
                    className="w-full"
                  />
                  <input
                    type="range"
                    min={0}
                    max={50000}
                    step={500}
                    value={uUp}
                    onChange={(e) => setUUp(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </label>

                <label className="space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Risk: {Math.round(pRisk * 100)}% * ${lRisk}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={pRisk}
                    onChange={(e) => setPRisk(parseFloat(e.target.value))}
                    className="w-full"
                  />
                  <input
                    type="range"
                    min={0}
                    max={100000}
                    step={1000}
                    value={lRisk}
                    onChange={(e) => setLRisk(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </label>

                <label className="space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Cost: ${cost}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={20000}
                    step={250}
                    value={cost}
                    onChange={(e) => setCost(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </label>
              </div>
            </div>
          )}

          {activeTab === "docs" && (
            <div className="flex flex-col gap-3 rounded-xl border border-slate-200/90 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/50 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Scope &amp; Full Documentation
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  Clear in-scope and out-of-scope boundaries, zero-PIN design, Dual-PQC overview,
                  and instant Markdown download.
                </p>
              </div>
              <button
                type="button"
                onClick={downloadDocs}
                className="h-10 shrink-0 rounded-xl bg-[#003399] px-4 text-xs font-bold text-white hover:bg-[#002673] dark:bg-[#FFCC00] dark:text-slate-950"
              >
                Download Full Docs (.md)
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}