"use client";

import React, { useMemo, useState } from "react";`nimport BeautyAdShowcaseView from "@/components/v5/BeautyAdShowcaseView";
import {
  BookDocsIcon,
  GlobeTravelIcon,
  ShieldCheckIcon,
  SosIcon,
  StreetNavIcon,
  VaultIcon,
  WarningTriangleIcon,
} from "@/components/v5/V5Icons";

const URGENT_STEPS = [
  {
    id: "reject-shortcut",
    title: "Reject dark satellite shortcuts beside railway lines or alleys",
    detail:
      "Satellite routing optimizes shortest daytime geometry and blurs faces on old Street View photos. Never enter dormant narrow-gauge rail reserves after dusk.",
  },
  {
    id: "lit-road",
    title: "Move straight to a lit main road, 24h fuel station, or hotel lobby",
    detail:
      "Even beside prime districts like Airport Residential (Noi Fetreke St) or foreign hubs, wait in a bright, populated location before ordering a ride.",
  },
  {
    id: "official-channels",
    title: "Use official channels during bank-app or transfer disruptions",
    detail:
      "During temporary limits or BoG/CSA containment checks, use official ATMs, physical cards, USSD (*170# / bank USSD), GhanaPay, or branch counters.",
  },
  {
    id: "zero-credentials",
    title: "Never disclose MoMo PINs, account credentials, or OTPs",
    detail:
      "CarbonIQ is strictly non-custodial under Ghana Act 987 and never requests, collects, or stores PINs, passwords, or one-time passcodes.",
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

  const surface = nightMode
    ? "border-[#1B2B45] bg-[#0A1324] text-slate-100 shadow-xl shadow-black/40"
    : "border-slate-200 bg-white text-[#0A1628] shadow-sm";
  const tile = nightMode
    ? "border-[#1A2942] bg-[#060D1A] text-slate-200 hover:border-[#D4AF37]/70"
    : "border-slate-200 bg-[#F7F9FC] text-[#0A1628] hover:border-[#003399]/60";
  const muted = nightMode ? "text-slate-400" : "text-slate-600";

  return (
    <div className="space-y-5">
      {/* SOVEREIGN HERO CARD */}
      <div className={`ciq-animate-in relative overflow-hidden rounded-3xl border ${surface}`}>
        <div className="ciq-gold-hairline h-1 w-full" />
        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#E8C55A]">
              <StreetNavIcon size={14} className="h-3.5 w-3.5" />
              <span>Accra Ground Truth · Finland Corridor</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-400">
              <ShieldCheckIcon size={14} className="h-3.5 w-3.5" />
              <span>Act 987 · Dual-PQC Verified</span>
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-black leading-tight tracking-tight sm:text-3xl">
            Institutional-grade street safety &amp; sovereign mobility intelligence.
          </h1>
          <p className={`mt-2.5 max-w-2xl text-sm leading-relaxed ${muted}`}>
            Engineered for Accra night conditions and solo travelers crossing into Helsinki and
            beyond. Zero login walls, zero PIN prompts, 1-tap GPS SOS distress beacon, honest rail
            status, and full 9-chapter mathematical documentation.
          </p>

          {/* TELEMETRY METRICS STRIP (BoG-STYLE EXECUTIVE BAR) */}
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              ["Offline Readiness", "100% RAM", "text-emerald-400"],
              ["Custody Posture", "Zero PIN / OTP", "text-[#E8C55A]"],
              ["Crypto Boundary", "RSA-4096 + PQC", "text-blue-400"],
              ["Emergency Dial", "112 · 292", "text-rose-400"],
            ].map(([label, val, tone]) => (
              <div
                key={label}
                className={`rounded-2xl border px-3.5 py-2.5 ${
                  nightMode ? "border-[#1A2942] bg-[#060D1A]/90" : "border-slate-200 bg-slate-50"
                }`}
              >
                <div className={`text-[10px] font-bold uppercase tracking-wider ${muted}`}>{label}</div>
                <div className={`mt-0.5 text-xs font-black sm:text-sm ${tone}`}>{val}</div>
              </div>
            ))}
          </div>

          {/* PRIMARY ACTION GRID */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {/* ISO RED = STRICTLY LIFE-SAFETY SOS */}
            <button
              type="button"
              onClick={onOpenSos}
              className="ciq-sos-pulse group flex min-h-[64px] items-center justify-between gap-3 rounded-2xl bg-red-600 px-4 py-3.5 text-left text-white shadow-lg transition hover:bg-red-500"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
                  <SosIcon size={16} className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-sm font-black">Stranded / Unsafe? Open SOS</div>
                  <div className="text-[11px] font-medium text-red-100">
                    Dual clock · 1-tap GPS SMS/WhatsApp · 112 / 292
                  </div>
                </div>
              </div>
              <span className="shrink-0 rounded-lg bg-black/25 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider">
                SOS
              </span>
            </button>

            {/* SOVEREIGN GOLD = PRIMARY NAVIGATION */}
            <button
              type="button"
              onClick={onJumpTravel}
              className="group flex min-h-[64px] items-center justify-between gap-3 rounded-2xl bg-[#D4AF37] px-4 py-3.5 text-left text-[#060D1A] shadow-lg transition hover:bg-[#E5C14B]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#060D1A]/12">
                  <GlobeTravelIcon size={16} className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-sm font-black">Traveler &amp; Finland Arrival Hub</div>
                  <div className="text-[11px] font-semibold text-[#0A1628]/80">
                    eSIM setup · 112 / 116 117 · HSL &amp; VR · Cold prep
                  </div>
                </div>
              </div>
              <span className="shrink-0 rounded-lg bg-[#060D1A]/12 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider">
                Open
              </span>
            </button>
          </div>

          {/* SECONDARY MODULE TILES */}
          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            <button
              type="button"
              onClick={onJumpMove}
              className={`flex min-h-[58px] items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition ${tile}`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
                <StreetNavIcon size={16} className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-black">SUV vs. Transit &amp; Rail</div>
                <div className={`truncate text-[11px] ${muted}`}>Eq. (1) &amp; 3-status Ghana rail</div>
              </div>
            </button>

            <button
              type="button"
              onClick={onJumpVault}
              className={`flex min-h-[58px] items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition ${tile}`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#E8C55A]">
                <VaultIcon size={16} className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-black">Absa / MoMo &amp; CBAM</div>
                <div className={`truncate text-[11px] ${muted}`}>Non-custodial + Cedi/GBP anatomy</div>
              </div>
            </button>

            <button
              type="button"
              onClick={onJumpDocs}
              className={`flex min-h-[58px] items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition ${tile}`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <BookDocsIcon size={16} className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-black">Full Docs &amp; QUBO Labs</div>
                <div className={`truncate text-[11px] ${muted}`}>9-chapter manual + .md export</div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* ISO AMBER CAUTION CARD (NEVER RED) — BOG / CSA CONTAINMENT */}
      <div
        className={`ciq-animate-delay-1 rounded-3xl border border-amber-500/45 p-5 space-y-3 ${
          nightMode ? "bg-[#141108]" : "bg-amber-50/80"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-400">
            <WarningTriangleIcon size={15} className="h-3.5 w-3.5 text-amber-400" />
            <span>Regulatory Advisory · BoG / CSA Payment-Rail Containment</span>
          </span>
          <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400">
            Zero PINs · Zero OTPs
          </span>
        </div>
        <h2 className="text-sm font-black sm:text-base">
          Bank App or Instant-Transfer Disruption? Switch to Official Fallback Rails
        </h2>
        <p className={`text-xs leading-relaxed ${muted}`}>
          During temporary limits or cyber-containment checks, switch to official ATMs, physical
          cards, USSD (*170# / bank USSD), GhanaPay, or branch counters. Reject unsolicited
          &quot;account unlock&quot; calls or discounted old-cedi swap scams.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <a
            href="tel:292"
            className="inline-flex h-9 items-center rounded-xl bg-amber-400 px-3.5 text-xs font-black text-slate-950 transition hover:bg-amber-300"
          >
            Call CSA 24h Desk (292)
          </a>
          <a
            href="https://wa.me/233501603111"
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex h-9 items-center rounded-xl border px-3.5 text-xs font-bold transition ${tile}`}
          >
            CSA WhatsApp (0501603111)
          </a>
          <a
            href="mailto:report@csa.gov.gh"
            className={`inline-flex h-9 items-center rounded-xl border px-3.5 text-xs font-bold transition ${tile}`}
          >
            report@csa.gov.gh
          </a>
        </div>
      </div>

      <BeautyAdShowcaseView nightMode={nightMode} onNotify={onNotify} />

      {/* OFFLINE STREET & PAYMENT CHECKLIST */}
      <div className={`ciq-animate-delay-2 rounded-3xl border p-5 space-y-3.5 ${surface}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#E8C55A]">
              Works 100% Offline in RAM
            </div>
            <h2 className="mt-0.5 text-base font-black">Street, Anti-Shortcut &amp; Payment Checklist</h2>
            <p className={`text-xs ${muted}`}>
              {doneCount} of {URGENT_STEPS.length} protocols verified
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCheckedMap({});
              onNotify("Offline checklist reset");
            }}
            className={`h-8 rounded-xl border px-3 text-xs font-bold transition ${
              nightMode
                ? "border-[#1F3252] text-slate-200 hover:border-[#D4AF37]"
                : "border-slate-300 text-slate-700 hover:border-slate-500"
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
                  checked ? "border-emerald-500/60 bg-emerald-500/10" : tile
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
                  className="mt-1 h-4 w-4 shrink-0 accent-emerald-500"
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