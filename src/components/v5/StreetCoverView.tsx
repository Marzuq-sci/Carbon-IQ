"use client";

import React, { useMemo, useState } from "react";
import {
  BookDocsIcon,
  GlobeTravelIcon,
  ShieldCheckIcon,
  SosIcon,
  StreetNavIcon,
  VaultIcon,
} from "@/components/v5/V5Icons";

const URGENT_STEPS = [
  {
    id: "reject-shortcut",
    title: "Reject dark satellite shortcuts beside railway lines or alleys",
    detail:
      "Satellite maps optimize shortest daytime geometry and blur faces on old Street View imagery. They cannot show live night lighting or groups near tracks after dusk.",
  },
  {
    id: "lit-road",
    title: "Move straight to a lit main road, 24h fuel station, or hotel lobby",
    detail:
      "Even beside prime zones like Airport Residential (Noi Fetreke St) or foreign hubs, wait in a bright, populated spot before ordering a ride.",
  },
  {
    id: "official-channels",
    title: "Use official channels during bank-app or transfer disruptions",
    detail:
      "During temporary limits or cyber-containment checks, use official ATMs, physical cards, USSD (*170# / bank USSD), GhanaPay, or branch counters.",
  },
  {
    id: "zero-credentials",
    title: "Never disclose MoMo PINs, account credentials, or OTPs",
    detail:
      "CarbonIQ is non-custodial under Act 987 and never requests, collects, or stores PINs, passwords, or one-time passcodes.",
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
    ? "border-slate-800/90 bg-[#0B1220] text-slate-100 shadow-lg shadow-black/30"
    : "border-slate-200/90 bg-white text-[#0B1B36] shadow-sm";
  const inner = nightMode
    ? "border-slate-800 bg-[#060B14] text-slate-200"
    : "border-slate-200/90 bg-[#F7F9FD] text-slate-700";
  const muted = nightMode ? "text-slate-400" : "text-slate-600";

  return (
    <div className="space-y-4">
      <div className={`rounded-3xl border p-5 sm:p-7 ${card}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFCC00]/15 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#FFCC00]">
            <StreetNavIcon className="h-3.5 w-3.5" />
            <span>CarbonIQ v5 · Street &amp; Traveler OS</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#003399] px-3 py-1 text-[10px] font-extrabold text-[#FFCC00]">
            <ShieldCheckIcon className="h-3.5 w-3.5" />
            <span>Dual-PQC · Act 987</span>
          </span>
        </div>

        <h1 className="mt-3.5 text-2xl font-black leading-tight tracking-tight sm:text-3xl">
          Real street safety—never blindly trust a dark railway shortcut.
        </h1>
        <p className={`mt-2 text-sm leading-relaxed ${muted}`}>
          Built for Accra streets and travelers crossing time zones into Finland and beyond. Zero
          login walls, zero PIN prompts, 1-tap GPS SOS beacon, honest rail status, and full
          9-chapter technical documentation.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={onOpenSos}
            className="flex min-h-[64px] items-center justify-between gap-3 rounded-2xl bg-rose-600 px-4 py-3.5 text-left text-white shadow-md transition hover:bg-rose-500"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
                <SosIcon className="h-5 w-5" />
              </span>
              <div>
                <div className="text-sm font-black leading-snug">Stranded / Unsafe? Open SOS</div>
                <div className="mt-0.5 text-[11px] font-medium text-rose-100">
                  Dual clock · 1-tap GPS SMS/WhatsApp · 112 / 292
                </div>
              </div>
            </div>
            <span className="shrink-0 rounded-lg bg-black/25 px-2.5 py-1 text-[11px] font-black">
              SOS
            </span>
          </button>

          <button
            type="button"
            onClick={onJumpTravel}
            className="flex min-h-[64px] items-center justify-between gap-3 rounded-2xl bg-[#FFCC00] px-4 py-3.5 text-left text-slate-950 shadow-md transition hover:bg-[#f2c200]"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-950/10">
                <GlobeTravelIcon className="h-5 w-5" />
              </span>
              <div>
                <div className="text-sm font-black leading-snug">Traveler &amp; Finland Hub</div>
                <div className="mt-0.5 text-[11px] font-semibold text-slate-800">
                  eSIM setup · 112 / 116 117 · HSL &amp; VR · Cold prep
                </div>
              </div>
            </div>
            <span className="shrink-0 rounded-lg bg-slate-950/10 px-2.5 py-1 text-[11px] font-black">
              Open
            </span>
          </button>
        </div>

        <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={onJumpMove}
            className={`flex min-h-[58px] items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition hover:border-[#FFCC00] ${inner}`}
          >
            <StreetNavIcon className="h-4 w-4 shrink-0 text-[#FFCC00]" />
            <div>
              <div className="text-xs font-black">SUV vs. Transit &amp; Rail</div>
              <div className={`text-[11px] ${muted}`}>Eq. (1) &amp; 3-status Ghana rail</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onJumpVault}
            className={`flex min-h-[58px] items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition hover:border-[#FFCC00] ${inner}`}
          >
            <VaultIcon className="h-4 w-4 shrink-0 text-[#FFCC00]" />
            <div>
              <div className="text-xs font-black">Absa / MoMo &amp; CBAM</div>
              <div className={`text-[11px] ${muted}`}>Non-custodial + Cedi/GBP guide</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onJumpDocs}
            className={`flex min-h-[58px] items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition hover:border-[#FFCC00] ${inner}`}
          >
            <BookDocsIcon className="h-4 w-4 shrink-0 text-[#FFCC00]" />
            <div>
              <div className="text-xs font-black">Full Docs &amp; QUBO Labs</div>
              <div className={`text-[11px] ${muted}`}>9-chapter manual + .md export</div>
            </div>
          </button>
        </div>
      </div>

      {/* Active BoG / CSA Payment-Rail Containment Card */}
      <div className={`rounded-3xl border p-5 space-y-3 ${card}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-400">
            <ShieldCheckIcon className="h-4 w-4" />
            <span>BoG / CSA Payment-Rail Containment</span>
          </span>
          <span className="rounded-full bg-[#003399] px-3 py-0.5 text-[10px] font-bold text-[#FFCC00]">
            Zero PINs · Zero OTPs
          </span>
        </div>
        <h2 className="text-base font-black">
          Bank App or Instant-Transfer Disruption? Use Official Fallback Channels
        </h2>
        <p className={`text-xs leading-relaxed ${muted}`}>
          During temporary limits or cyber-containment checks, switch to official ATMs, physical
          cards, USSD (*170# / bank USSD), GhanaPay, or branch counters. Reject unsolicited
          &quot;account unlock&quot; calls or discounted old-cedi swap scams.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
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
      <div className={`rounded-3xl border p-5 space-y-3 ${card}`}>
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

        <div className="space-y-2.5">
          {URGENT_STEPS.map((item, idx) => {
            const checked = Boolean(checkedMap[item.id]);
            return (
              <label
                key={item.id}
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition ${
                  checked ? "border-[#FFCC00]/70 bg-[#003399]/20" : inner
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
                  <p className={`mt-0.5 text-xs leading-relaxed ${muted}`}>{item.detail}</p>
                </div>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}