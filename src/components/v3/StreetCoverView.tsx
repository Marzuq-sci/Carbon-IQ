"use client";

import React, { useMemo, useState } from "react";

interface UrgentStep {
  id: string;
  title: string;
  detail: string;
}

const URGENT_STEPS: UrgentStep[] = [
  {
    id: "lit-road",
    title: "Step off unlit rail beds onto a lit main road or fuel station",
    detail:
      "Even beside prime corporate zones like Airport Residential Area (Noi Fetreke St), legacy rail beds go pitch black after dusk. Wait at a lit main road before booking a ride.",
  },
  {
    id: "official-channels",
    title: "Use official channels during bank-app or transfer disruptions",
    detail:
      "When mobile apps, instant transfers, or daily limits are restricted, switch to official ATMs, physical cards, USSD (*170# / bank USSD), GhanaPay, or branch counters.",
  },
  {
    id: "zero-credentials",
    title: "Never disclose MoMo PINs, account credentials, or OTPs",
    detail:
      "CarbonIQ is non-custodial and never requests, collects, or stores MoMo PINs, account credentials, or one-time passcodes.",
  },
  {
    id: "unique-ref",
    title: "Keep one deterministic reference ID offline",
    detail:
      "Avoid tapping submit repeatedly on weak signal. Deterministic IDs and authenticated envelopes prevent duplicate or altered records.",
  },
];

export default function StreetCoverView({
  nightMode,
  onJumpMove,
  onJumpVault,
  onJumpDocs,
  onNotify,
}: {
  nightMode: boolean;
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
    ? "border-slate-800/90 bg-[#0C1322] text-slate-100"
    : "border-slate-200 bg-white text-[#0B1B36]";
  const inner = nightMode
    ? "border-slate-800 bg-[#080E1A] text-slate-200"
    : "border-slate-200/80 bg-[#F7F9FD] text-slate-700";
  const muted = nightMode ? "text-slate-400" : "text-slate-600";

  return (
    <div className="space-y-4">
      <div className={`rounded-3xl border p-5 sm:p-6 ${card}`}>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFCC00]/15 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#FFCC00]">
          Layer 1 · Street Night Cover
        </div>
        <h1 className="mt-3 text-2xl font-black leading-tight tracking-tight sm:text-3xl">
          Built for real Accra streets—not luxury-SUV myths.
        </h1>
        <p className={`mt-2 text-sm leading-relaxed ${muted}`}>
          Zero login walls, zero PIN prompts, honest rail status, and full technical documentation
          built right in. Tap an immediate action below or open Move, Vault, or Labs.
        </p>

        <div className="mt-5 grid gap-3">
          <a
            href="https://www.google.com/maps/search/nearest+main+road+or+fuel+station/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[58px] items-center justify-between rounded-2xl bg-[#FFCC00] px-5 py-3.5 text-left text-sm font-black text-slate-950 shadow-xs transition hover:bg-[#f2c200]"
          >
            <div>
              <div>Find Nearest Lit Main Road / Fuel Station</div>
              <div className="text-[11px] font-semibold text-slate-800">
                Move clear of dark tracks before requesting Uber, Bolt, or Yango
              </div>
            </div>
            <span aria-hidden="true">Maps -&gt;</span>
          </a>

          <div className="grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={onJumpMove}
              className={`flex min-h-[56px] flex-col justify-center rounded-2xl border px-4 py-3 text-left transition hover:border-[#FFCC00] ${inner}`}
            >
              <span className="text-xs font-black sm:text-sm">SUV vs. Transit &amp; Rail</span>
              <span className={`text-[11px] ${muted}`}>Accra road &amp; rail reality</span>
            </button>

            <button
              type="button"
              onClick={onJumpVault}
              className={`flex min-h-[56px] flex-col justify-center rounded-2xl border px-4 py-3 text-left transition hover:border-[#FFCC00] ${inner}`}
            >
              <span className="text-xs font-black sm:text-sm">Absa / MoMo &amp; PQC</span>
              <span className={`text-[11px] ${muted}`}>Non-custodial &amp; CBAM</span>
            </button>

            <button
              type="button"
              onClick={onJumpDocs}
              className={`flex min-h-[56px] flex-col justify-center rounded-2xl border px-4 py-3 text-left transition hover:border-[#FFCC00] ${inner}`}
            >
              <span className="text-xs font-black sm:text-sm">Full Documentation</span>
              <span className={`text-[11px] ${muted}`}>8-chapter manual + .md</span>
            </button>
          </div>
        </div>
      </div>

      <div className={`rounded-3xl border p-5 ${card}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[11px] font-black uppercase tracking-wider text-amber-400">
            Active Payment-Rail &amp; Cyber Containment Guidance
          </div>
          <span className="rounded-full bg-[#003399] px-2.5 py-0.5 text-[10px] font-bold text-[#FFCC00]">
            Zero PINs · Non-Custodial
          </span>
        </div>
        <h2 className="mt-1 text-base font-black">
          Bank App or Instant-Transfer Disruption? Use Safe Fallback Channels
        </h2>
        <p className={`mt-1.5 text-xs leading-relaxed ${muted}`}>
          During temporary daily withdrawal caps, bank-app maintenance, or cyber-containment checks,
          switch to official ATMs, physical cards, USSD (*170# / bank USSD), or branch counters.
          Ignore unsolicited &quot;account unlock&quot; calls or links.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a
            href="tel:292"
            className="inline-flex h-9 items-center rounded-xl bg-[#FFCC00] px-3.5 text-xs font-black text-slate-950"
          >
            Call CSA 24h Cyber Desk (292)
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

      <div className={`rounded-3xl border p-5 ${card}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFCC00]">
              Layer 2 · Works Offline in RAM
            </div>
            <h2 className="mt-0.5 text-base font-black">Urgent Street &amp; Payment Checklist</h2>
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
                      onNotify(`Offline checklist: ${done} of ${URGENT_STEPS.length} complete`);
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