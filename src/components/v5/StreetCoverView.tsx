"use client";

import React, { useMemo, useState } from "react";
import {
  BookDocsIcon,
  GlobeTravelIcon,
  ShieldCheckIcon,
  SosIcon,
  StreetNavIcon,
  VaultIcon,
  WarningTriangleIcon,
} from "@/components/v5/V5Icons";
import { useV5I18n, type V5Messages } from "@/lib/i18nV5";

const URGENT_STEP_SPECS: readonly {
  id: string;
  titleKey: keyof V5Messages;
  detailKey: keyof V5Messages;
}[] = [
  { id: "reject-shortcut", titleKey: "stStep1T", detailKey: "stStep1D" },
  { id: "lit-road", titleKey: "stStep2T", detailKey: "stStep2D" },
  { id: "official-channels", titleKey: "stStep3T", detailKey: "stStep3D" },
  { id: "zero-credentials", titleKey: "stStep4T", detailKey: "stStep4D" },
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
  const { dir, t } = useV5I18n();
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const doneCount = useMemo(
    () => URGENT_STEP_SPECS.filter((s) => Boolean(checkedMap[s.id])).length,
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
    <div dir={dir} className="space-y-5">
      {/* SOVEREIGN HERO CARD */}
      <div className={`ciq-animate-in relative overflow-hidden rounded-3xl border ${surface}`}>
        <div className="ciq-gold-hairline h-1 w-full" />
        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#E8C55A]">
              <StreetNavIcon size={14} className="h-3.5 w-3.5" />
              <span>{t.stHeroPillLeft}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-400">
              <ShieldCheckIcon size={14} className="h-3.5 w-3.5" />
              <span>{t.stHeroPillRight}</span>
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-black leading-tight tracking-tight sm:text-3xl">
            {t.stHeroTitle}
          </h1>
          <p className={`mt-2.5 max-w-2xl text-sm leading-relaxed ${muted}`}>
            {t.stHeroSub}
          </p>

          {/* TELEMETRY METRICS STRIP */}
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {(
              [
                [t.stMet1L, "100% RAM", "text-emerald-400"],
                [t.stMet2L, "Zero PIN / OTP", "text-[#E8C55A]"],
                [t.stMet3L, "RSA-4096 + PQC", "text-blue-400"],
                [t.stMet4L, "112 \u00B7 292", "text-rose-400"],
              ] as const
            ).map(([label, val, tone]) => (
              <div
                key={label}
                className={`rounded-2xl border px-3.5 py-2.5 ${
                  nightMode ? "border-[#1A2942] bg-[#060D1A]/90" : "border-slate-200 bg-slate-50"
                }`}
              >
                <div className={`text-[10px] font-bold uppercase tracking-wider ${muted}`}>
                  {label}
                </div>
                <div className={`mt-0.5 text-xs font-black sm:text-sm ${tone}`}>{val}</div>
              </div>
            ))}
          </div>

          {/* PRIMARY ACTION GRID */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={onOpenSos}
              className="ciq-sos-pulse group flex min-h-[64px] items-center justify-between gap-3 rounded-2xl bg-red-600 px-4 py-3.5 text-start text-white shadow-lg transition hover:bg-red-500"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
                  <SosIcon size={16} className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-sm font-black">{t.stSosCtaTitle}</div>
                  <div className="text-[11px] font-medium text-red-100">{t.stSosCtaSub}</div>
                </div>
              </div>
              <span className="shrink-0 rounded-lg bg-black/25 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider">
                SOS
              </span>
            </button>

            <button
              type="button"
              onClick={onJumpTravel}
              className="group flex min-h-[64px] items-center justify-between gap-3 rounded-2xl bg-[#D4AF37] px-4 py-3.5 text-start text-[#060D1A] shadow-lg transition hover:bg-[#E5C14B]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#060D1A]/12">
                  <GlobeTravelIcon size={16} className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-sm font-black">{t.stTravelCtaTitle}</div>
                  <div className="text-[11px] font-semibold text-[#0A1628]/80">
                    {t.stTravelCtaSub}
                  </div>
                </div>
              </div>
              <span className="shrink-0 rounded-lg bg-[#060D1A]/12 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider">
                {t.stOpenBtn}
              </span>
            </button>
          </div>

          {/* SECONDARY MODULE TILES */}
          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            <button
              type="button"
              onClick={onJumpMove}
              className={`flex min-h-[58px] items-center gap-3 rounded-2xl border px-3.5 py-3 text-start transition ${tile}`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
                <StreetNavIcon size={16} className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-black">{t.stTile1T}</div>
                <div className={`truncate text-[11px] ${muted}`}>{t.stTile1S}</div>
              </div>
            </button>

            <button
              type="button"
              onClick={onJumpVault}
              className={`flex min-h-[58px] items-center gap-3 rounded-2xl border px-3.5 py-3 text-start transition ${tile}`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#E8C55A]">
                <VaultIcon size={16} className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-black">{t.stTile2T}</div>
                <div className={`truncate text-[11px] ${muted}`}>{t.stTile2S}</div>
              </div>
            </button>

            <button
              type="button"
              onClick={onJumpDocs}
              className={`flex min-h-[58px] items-center gap-3 rounded-2xl border px-3.5 py-3 text-start transition ${tile}`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <BookDocsIcon size={16} className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-black">{t.stTile3T}</div>
                <div className={`truncate text-[11px] ${muted}`}>{t.stTile3S}</div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* ISO AMBER CAUTION CARD — BOG / CSA CONTAINMENT */}
      <div
        className={`ciq-animate-delay-1 rounded-3xl border border-amber-500/45 p-5 space-y-3 ${
          nightMode ? "bg-[#141108]" : "bg-amber-50/80"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-400">
            <WarningTriangleIcon size={15} className="h-3.5 w-3.5 text-amber-400" />
            <span>{t.stAdvBadge}</span>
          </span>
          <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400">
            {t.stAdvZero}
          </span>
        </div>
        <h2 className="text-sm font-black sm:text-base">{t.stAdvTitle}</h2>
        <p className={`text-xs leading-relaxed ${muted}`}>{t.stAdvBody}</p>
        <div className="flex flex-wrap gap-2 pt-1">
          <a
            href="tel:292"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-amber-400 px-3.5 text-xs font-black text-slate-950 transition hover:bg-amber-300"
          >
            {t.stAdvCall}
          </a>
          <a
            href="https://wa.me/233501603111"
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex min-h-[44px] items-center rounded-xl border px-3.5 text-xs font-bold transition ${tile}`}
          >
            CSA WhatsApp (0501603111)
          </a>
          <a
            href="mailto:report@csa.gov.gh"
            className={`inline-flex min-h-[44px] items-center rounded-xl border px-3.5 text-xs font-bold transition ${tile}`}
          >
            report@csa.gov.gh
          </a>
        </div>
      </div>

      {/* OFFLINE STREET & PAYMENT CHECKLIST */}
      <div className={`ciq-animate-delay-2 rounded-3xl border p-5 space-y-3.5 ${surface}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#E8C55A]">
              {t.stChkBadge}
            </div>
            <h2 className="mt-0.5 text-base font-black">{t.stChkTitle}</h2>
            <p className={`text-xs ${muted}`}>
              {doneCount} / {URGENT_STEP_SPECS.length} {t.stChkVerified}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCheckedMap({});
              onNotify(`${t.stChkReset} (0/${URGENT_STEP_SPECS.length})`);
            }}
            className={`min-h-[40px] rounded-xl border px-3 text-xs font-bold transition ${
              nightMode
                ? "border-[#1F3252] text-slate-200 hover:border-[#D4AF37]"
                : "border-slate-300 text-slate-700 hover:border-slate-500"
            }`}
          >
            {t.stChkReset}
          </button>
        </div>

        <div className="space-y-2.5">
          {URGENT_STEP_SPECS.map((item, idx) => {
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
                      const done = URGENT_STEP_SPECS.filter((s) => Boolean(next[s.id])).length;
                      onNotify(`${t.stChkTitle}: ${done}/${URGENT_STEP_SPECS.length}`);
                      return next;
                    });
                  }}
                  className="mt-1 h-4 w-4 shrink-0 accent-emerald-500"
                />
                <div>
                  <div className="text-xs font-extrabold sm:text-sm">
                    {idx + 1}. {t[item.titleKey]}
                  </div>
                  <p className={`mt-0.5 text-xs leading-relaxed ${muted}`}>
                    {t[item.detailKey]}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}
