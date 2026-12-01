"use client";

import React, { useMemo, useState } from "react";

const URGENT_STEPS = [
  {
    id: "reject-shortcut",
    title: "Reject dark satellite shortcuts beside railway lines or alleys",
    detail:
      "Google/satellite maps calculate shortest daytime geometry and blur faces on old Street View photos. They cannot see armed or threatening groups loitering near tracks at night.",
  },
  {
    id: "lit-road",
    title: "Move straight to a lit main road, 24h fuel station, or hotel lobby",
    detail:
      "Even beside Airport Residential Area (Noi Fetreke St) or foreign transit hubs, wait in a bright, populated spot before ordering Uber, Bolt, or Yango.",
  },
  {
    id: "official-channels",
    title: "Use official channels during bank-app or transfer disruptions",
    detail:
      "During temporary limits or cyber-containment checks, switch to official ATMs, physical cards, USSD (*170# / bank USSD), GhanaPay, or branch counters.",
  },
  {
    id: "zero-credentials",
    title: "Never disclose MoMo PINs, account credentials, or OTPs",
    detail:
      "CarbonIQ is non-custodial under Act 987 and never requests, collects, or stores PINs, passwords, or one-time codes.",
  },
];

export default function StreetCoverView({
  nightMode,
  onOpenSos,
  onJumpTravel,
  onJumpMove,
  onJumpVault,
  onJumpDocs,
  onNotify,
}: {
  nightMode: boolean;
  onOpenSos: () => void;
  onJumpTravel: () => void;
  onJumpMove: () => void;
  onJumpVault: () => void;
  onJumpDocs: () => void;
  onNotify: (msg: string) => void;
}) {
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const doneCount = useMemo(
    () => URGENT_STEPS.filter((s) => Boolean(checkedMap[s.id])).length,
    [checkedMap]
  );

  const card = nightMode
    ? "border-slate-800/90 bg-[#0B1220] text-slate-100"
    : "border-slate-200 bg-white text-[#0B1B36]";
  const inner = nightMode
    ? "border-slate-800 bg-[#060B14] text-slate-200"
    : "border-slate-200/80 bg-[#F7F9FD] text-slate-700";
  const muted = nightMode ? "text-slate-400" : "text-slate-600";

  return (
    <div className="space-y-4">
      {/* Hero Command Card */}
      <div className={`rounded-3xl border p-5 sm:p-7 ${card}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFCC00]/15 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#FFCC00]">
            CarbonIQ v5 · Offline-First Street &amp; Traveler OS
          </span>
          <span className="rounded-full bg-[#003399] px-2.5 py-1 text-[10px] font-extrabold text-[#FFCC00]">
            Dual-PQC · Act 987 Non-Custodial
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-black leading-tight tracking-tight sm:text-3xl">
          Real street safety—never blindly trust a dark railway shortcut.
        </h1>
        <p className={`mt-2 text-sm leading-relaxed ${muted}`}>
          Built for Accra streets and solo travelers crossing time zones into Finland and beyond.
          Zero login walls, zero PIN prompts, 1-tap GPS SOS beacon, honest rail status, and full
          9-chapter technical documentation.
        </p>

        {/* Primary High-Contrast Actions */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={onOpenSos}
            className="flex min-h-[62px] items-center justify-between rounded-2xl bg-rose-600 px-5 py-3.5 text-left text-white shadow-md transition hover:bg-rose-500"
          >
            <div>
              <div className="text-sm font-black">Stranded / Unsafe? Open SOS Beacon</div>
              <div className="text-[11px] font-medium text-rose-100">
                Dual time-zone clock · 1-tap GPS SMS/WhatsApp · 112 / 292
              </div>
            </div>
            <span className="rounded-xl bg-white/15 px-2.5 py-1 text-xs font-black">SOS</span>
          </button>

          <button
            type="button"
            onClick={onJumpTravel}
            className="flex min-h-[62px] items-center justify-between rounded-2xl bg-[#FFCC00] px-5 py-3.5 text-left text-slate-950 shadow-md transition hover:bg-[#f2c200]"
          >
            <div>
              <div className="text-sm font-black">Traveler &amp; Finland Arrival Hub</div>
              <div className="text-[11px] font-semibold text-slate-800">
                eSIM setup · 112 / 116 117 · HSL &amp; VR transit · Cold prep
              </div>
            </div>
            <span className="rounded-xl bg-black/10 px-2.5 py-1 text-xs font-black">Go -&gt;</span>
          </button>
        </div>

        {/* Secondary Quick Jump Strip */}
        <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={onJumpMove}
            className={`flex min-h-[54px] flex-col justify-center rounded-2xl border px-4 py-2.5 text-left transition hover:border-[#FFCC00] ${inner}`}
          >
            <span className="text-xs font-black">SUV vs. Transit &amp; Rail</span>
            <span className={`text-[11px] ${muted}`}>Eq. (1) &amp; 3-status Ghana rail</span>
          </button>

          <button
            type="button"
            onClick={onJumpVault}
            className={`flex min-h-[54px] flex-col justify-center rounded-2xl border px-4 py-2.5 text-left transition hover:border-[#FFCC00] ${inner}`}
          >
            <span className="text-xs font-black">Absa / MoMo &amp; CBAM</span>
            <span className={`text-[11px] ${muted}`}>Non-custodial + Currency guide</span>
          </button>

          <button
            type="button"
            onClick={onJumpDocs}
            className={`flex min-h-[54px] flex-col justify-center rounded-2xl border px-4 py-2.5 text-left transition hover:border-[#FFCC00] ${inner}`}
          >
            <span className="text-xs font-black">Full Docs &amp; QUBO Labs</span>
            <span className={`text-[11px] ${muted}`}>9-chapter manual + .md export</span>
          </button>
        </div>
      </div>

      {/* Active Payment-Rail & Cyber Containment Card */}
      <div className={`rounded-3xl border p-5 ${card}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[11px] font-black uppercase tracking-wider text-amber-400">
            Active BoG / CSA Payment-Rail Containment Posture
          </div>
          <span className="rounded-full bg-[#003399] px-2.5 py-0.5 text-[10px] font-bold text-[#FFCC00]">
            Zero PINs · Zero OTPs
          </span>
        </div>
        <h2 className="mt-1 text-base font-black">
          Bank App or Instant-Transfer Disruption? Switch to Official Fallback Rails
        </h2>
        <p className={`mt-1.5 text-xs leading-relaxed ${muted}`}>
          During temporary transaction limits or cyber-containment checks, use official ATMs,
          physical cards, USSD (*170# / bank USSD), GhanaPay, or branch counters. Reject unsolicited
          &quot;account unlock&quot; calls or discounted old-cedi swap scams.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a
            href="tel:292"
            className="inline-flex h-9 items-center rounded-xl bg-[#FFCC00] px-3.5 text-xs font-black text-slate-950"
          >
            Call CSA 24h Desk (292)
          </a>
          <a
            href="https://wa.me/233501603111"
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex h-9 items-center rounded-xl border px-3.5 text-xs font-bold ${inner}`}
          >
            CSA WhatsApp (0501603111)
          </a>
          <a
            href="mailto:report@csa.gov.gh"
            className={`inline-flex h-9 items-center rounded-xl border px-3.5 text-xs font-bold ${inner}`}
          >
            report@csa.gov.gh
          </a>
        </div>
      </div>

      {/* Offline Street & Payment Checklist */}
      <div className={`rounded-3xl border p-5 ${card}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFCC00]">
              Works 100% Offline in RAM
            </div>
            <h2 className="mt-0.5 text-base font-black">Street, Anti-Shortcut &amp; Payment Checklist</h2>
            <p className={`text-xs ${muted}`}>
              {doneCount} of {URGENT_STEPS.length} steps marked
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCheckedMap({});
              onNotify("Offline checklist reset");
            }}
            className={`h-8 rounded-lg border px-3 text-xs font-bold ${
              nightMode ? "border-slate-700 text-slate-200" : "border-slate-300 text-slate-700"
            }`}
          >
            Reset
          </button>
        </div>

        <div className="mt-3.5 space-y-2.5">
          {URGENT_STEPS.map((item, idx) => {
            const checked = Boolean(checkedMap[item.id]);
            return (
              <label
                key={item.id}
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition ${
                  checked ? "border-[#FFCC00]/60 bg-[#003399]/20" : inner
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => {
                    setCheckedMap((prev) => {
                      const next = { ...prev, [item.id]: !prev[item.id] };
                      const done = URGENT_STEPS.filter((s) => Boolean(next[s.id])).length;
                      onNotify(`Checklist: ${done} of ${URGENT_STEPS.length} complete`);
                      return next;
                    });
                  }}
                  className="mt-1 h-4 w-4 shrink-0 accent-[#FFCC00]"
                />
                <div>
                  <div className="text-xs font-extrabold sm:text-sm">
                    {idx + 1}. {item.title}
                  </div>
                  <p className={`mt-0.5 text-xs ${muted}`}>{item.detail}</p>
                </div>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}