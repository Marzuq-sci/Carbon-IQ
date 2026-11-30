"use client";

import React, { useMemo, useState } from "react";

type BookLayer = 1 | 2 | 3;

interface EmergencyChecklistItem {
  id: string;
  title: string;
  detail: string;
}

const PAGE2_CHECKLIST: EmergencyChecklistItem[] = [
  {
    id: "official-channel",
    title: "Use official channels only",
    detail: "Avoid unsolicited links, calls, or messages; rely on verified official channels if an app or rail is slow.",
  },
  {
    id: "zero-secrets",
    title: "Never share PINs, passwords, or OTPs",
    detail: "CarbonIQ never asks for or stores PINs, banking passwords, or one-time passcodes during urgent steps or retries.",
  },
  {
    id: "offline-idempotency",
    title: "Keep unique references & avoid duplicate submits",
    detail: "When signal or payment rails are degraded or capped, keep deterministic IDs and let authenticated checks prevent duplicates.",
  },
  {
    id: "safe-escalation",
    title: "Escalate account or limit issues through official support",
    detail: "Route temporary transaction limits, outages, or suspicious activity directly to official bank, PSP, switch, or regulatory channels.",
  },
];

const FULL_DOCS_MD = `# CarbonIQ — Full App & Scope Documentation

## Scope Summary
- **In Scope:** Unified MRV tracking, two-stage verification, Tier-3 optimization & research labs, Dual-PQC envelope (ML-KEM-768 + QCSD-3328 + HKDF-SHA-512 + AES-256-GCM), and offline-ready web / Android APK delivery.
- **Out of Scope:** Not a deposit-taking bank or central clearing switch; never requests or stores MoMo PINs, banking passwords, or OTPs; treats external rail disruptions or temporary limits as channel events distinct from cryptographic security.
- **Key Isolation:** Private keys remain strictly offline in \`secrets/carboniq-private-keys.enc.json\` (never committed to Git or bundled into client apps).
`;

export default function MomoUberWorkspace() {
  const [layer, setLayer] = useState<BookLayer>(1);
  const [urgentNote, setUrgentNote] = useState<string>(
    "Layer 1 active: immediate help first, extra pages hidden until you turn the page."
  );
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [pUp, setPUp] = useState<number>(0.7);
  const [uUp, setUUp] = useState<number>(10000);
  const [pRisk, setPRisk] = useState<number>(0.15);
  const [lRisk, setLRisk] = useState<number>(15000);
  const [cost, setCost] = useState<number>(1000);

  const ev = useMemo(() => pUp * uUp - pRisk * lRisk - cost, [pUp, uUp, pRisk, lRisk, cost]);

  const completedCount = useMemo(
    () => PAGE2_CHECKLIST.filter((item) => Boolean(checkedIds[item.id])).length,
    [checkedIds]
  );

  const toggleChecklistItem = (id: string) => {
    setCheckedIds((prev) => {
      const nextVal = !prev[id];
      const nextMap = { ...prev, [id]: nextVal };
      const doneNow = PAGE2_CHECKLIST.filter((item) => Boolean(nextMap[item.id])).length;
      setUrgentNote(`Offline checklist progress: ${doneNow} of ${PAGE2_CHECKLIST.length} steps marked.`);
      return nextMap;
    });
  };

  const resetChecklist = () => {
    setCheckedIds({});
    setUrgentNote("Offline checklist reset: 0 of 4 steps marked.");
  };

  const handleDownloadDocs = () => {
    const blob = new Blob([FULL_DOCS_MD], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "CarbonIQ_Full_App_and_Scope_Documentation.md";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setUrgentNote("Downloaded full documentation on-device.");
  };

  return (
    <section
      id="ciq-momo-uber-workspace"
      aria-label="CarbonIQ Layered Emergency Reader"
      className="mx-auto my-5 max-w-4xl px-3 sm:px-4"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        {/* Book Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFCC00] text-xs font-black text-slate-950">
              CIQ
            </span>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#003399] dark:text-[#FFCC00]">
                Page {layer} of 3 · {layer === 1 ? "Immediate Action" : layer === 2 ? "Next Steps & Safety" : "Docs & Math"}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{urgentNote}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLayer((prev) => (prev > 1 ? ((prev - 1) as BookLayer) : 1))}
              disabled={layer === 1}
              className="h-9 rounded-lg border border-slate-300 px-3 text-xs font-bold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
            >
              Prev Page
            </button>
            <button
              type="button"
              onClick={() => setLayer((prev) => (prev < 3 ? ((prev + 1) as BookLayer) : 3))}
              disabled={layer === 3}
              className="h-9 rounded-lg bg-[#003399] px-3.5 text-xs font-bold text-white disabled:opacity-40 dark:bg-[#FFCC00] dark:text-slate-950"
            >
              Next Page
            </button>
          </div>
        </div>

        {/* LAYER 1: Single Calm Action Screen for a Stranger in an Emergency */}
        {layer === 1 && (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-amber-400/50 bg-amber-50/70 p-4 dark:border-amber-500/30 dark:bg-amber-950/30">
              <div className="text-xs font-extrabold uppercase tracking-wider text-amber-900 dark:text-amber-300">
                Start Here First
              </div>
              <h2 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                Need immediate guidance without reading the whole app?
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                Stay calm. You do not need prior experience or any secret PIN/password here. Tap
                below to move to clear step-by-step actions—or keep reading only if you need more.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setLayer(2);
                  setUrgentNote("Turned to Page 2: offline urgent checklist and safe channel rules.");
                }}
                className="h-12 flex-1 rounded-xl bg-[#FFCC00] px-5 text-sm font-black text-slate-950 shadow-xs transition hover:bg-[#f2c200]"
              >
                Start Emergency Steps (Page 2)
              </button>
              <button
                type="button"
                onClick={() => {
                  setLayer(3);
                  setUrgentNote("Turned to Page 3: full documentation download and math tools.");
                }}
                className="h-12 rounded-xl border border-slate-300 px-5 text-sm font-bold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                Skip to Docs &amp; Math (Page 3)
              </button>
            </div>
          </div>
        )}

        {/* LAYER 2: Interactive Offline Checklist & Safe Fallback */}
        {layer === 2 && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Page 2 — Offline Urgent Action Checklist
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Works offline on-device · {completedCount} of {PAGE2_CHECKLIST.length} steps checked
                </p>
              </div>
              <button
                type="button"
                onClick={resetChecklist}
                className="h-8 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Reset Checklist
              </button>
            </div>

            <div className="space-y-2.5">
              {PAGE2_CHECKLIST.map((item, idx) => {
                const isChecked = Boolean(checkedIds[item.id]);
                return (
                  <label
                    key={item.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                      isChecked
                        ? "border-emerald-500/40 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-950/25"
                        : "border-slate-200 bg-slate-50/70 hover:border-[#003399]/40 dark:border-slate-800 dark:bg-slate-950/50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleChecklistItem(item.id)}
                      className="mt-1 h-4 w-4 shrink-0 rounded accent-[#003399]"
                    />
                    <div className="text-xs sm:text-sm">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {idx + 1}. {item.title}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                        {item.detail}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => setLayer(1)}
                className="h-10 rounded-xl border border-slate-300 px-4 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Back to Page 1
              </button>
              <button
                type="button"
                onClick={() => setLayer(3)}
                className="h-10 rounded-xl bg-[#003399] px-4 text-xs font-bold text-white dark:bg-[#FFCC00] dark:text-slate-950"
              >
                Turn to Page 3: Full Docs &amp; EV Check
              </button>
            </div>
          </div>
        )}

        {/* LAYER 3: Full Documentation Download & EV Check */}
        {layer === 3 && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/50 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Page 3 — Full Documentation &amp; Scope
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  Downloads the full scope, zero-PIN boundaries, and Dual-PQC summary on-device.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadDocs}
                className="h-10 shrink-0 rounded-xl bg-[#003399] px-4 text-xs font-bold text-white dark:bg-[#FFCC00] dark:text-slate-950"
              >
                Download Docs (.md)
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/50">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                  Expected Value Check
                </span>
                <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-extrabold text-slate-900 dark:bg-slate-800 dark:text-[#FFCC00]">
                  EV = {ev < 0 ? "-" : "+"}${Math.abs(Math.round(ev)).toLocaleString("en-US")}
                </span>
              </div>
              <div className="mt-2 grid gap-3 text-xs sm:grid-cols-3">
                <label className="space-y-1">
                  <span>Upside ({Math.round(pUp * 100)}% * ${uUp})</span>
                  <input type="range" min={0} max={1} step={0.01} value={pUp} onChange={(e) => setPUp(parseFloat(e.target.value))} className="w-full" />
                  <input type="range" min={0} max={50000} step={500} value={uUp} onChange={(e) => setUUp(parseFloat(e.target.value))} className="w-full" />
                </label>
                <label className="space-y-1">
                  <span>Risk ({Math.round(pRisk * 100)}% * ${lRisk})</span>
                  <input type="range" min={0} max={1} step={0.01} value={pRisk} onChange={(e) => setPRisk(parseFloat(e.target.value))} className="w-full" />
                  <input type="range" min={0} max={50000} step={500} value={lRisk} onChange={(e) => setLRisk(parseFloat(e.target.value))} className="w-full" />
                </label>
                <label className="space-y-1">
                  <span>Cost (${cost})</span>
                  <input type="range" min={0} max={10000} step={250} value={cost} onChange={(e) => setCost(parseFloat(e.target.value))} className="w-full" />
                </label>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}