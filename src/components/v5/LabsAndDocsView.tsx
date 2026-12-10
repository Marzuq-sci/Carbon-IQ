"use client";

import React, { useMemo, useState } from "react";
import FullDocumentationView from "@/components/v5/FullDocumentationView";
import { useV5I18n } from "@/lib/i18nV5";

export type LabSheet = "docs" | "ev" | "quantum" | "rsa";

const EV_PRESETS = [
  { id: "scope-bloat", label: "Off-Mission Widget in Banking/MRV App", pUp: 0.25, uUp: 4000, pCred: 0.45, lCred: 45000, pTail: 0.03, lTail: 250000, cImpl: 2500, benchmarkEv: 18500 },
  { id: "qubo-routing", label: "Greedy GPS vs. Tier-3 QUBO (Accra)", pUp: 0.6, uUp: 6000, pCred: 0.85, lCred: 22000, pTail: 0.05, lTail: 40000, cImpl: 1200, benchmarkEv: 24000 },
  { id: "dual-pqc", label: "Single Crypto vs. Dual-PQC Combiner", pUp: 0.9, uUp: 8000, pCred: 0.08, lCred: 60000, pTail: 0.015, lTail: 5000000, cImpl: 5000, benchmarkEv: 12000 },
  { id: "two-stage-mrv", label: "Single Self-Report vs. Two-Stage Lock", pUp: 0.75, uUp: 10000, pCred: 0.35, lCred: 35000, pTail: 0.06, lTail: 120000, cImpl: 1500, benchmarkEv: 16000 },
];

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fmtUsd(val: number): string {
  const sign = val < 0 ? "-" : val > 0 ? "+" : "";
  return `${sign}$${Math.abs(Math.round(val)).toLocaleString("en-US")}`;
}

export default function LabsAndDocsView({
  nightMode,
  activeSheet,
  onSelectSheet,
  quantumSlot,
  rsaSlot,
  onNotify,
}: {
  nightMode: boolean;
  activeSheet: LabSheet;
  onSelectSheet: (sheet: LabSheet) => void;
  quantumSlot: React.ReactNode;
  rsaSlot: React.ReactNode;
  onNotify: (msg: string) => void;
}) {
  const { dir, t } = useV5I18n();
  const [presetId, setPresetId] = useState<string>(EV_PRESETS[0].id);
  const preset = useMemo(
    () => EV_PRESETS.find((p) => p.id === presetId) ?? EV_PRESETS[0],
    [presetId]
  );

  const [pUp, setPUp] = useState<number>(preset.pUp);
  const [uUp, setUUp] = useState<number>(preset.uUp);
  const [pCred, setPCred] = useState<number>(preset.pCred);
  const [lCred, setLCred] = useState<number>(preset.lCred);
  const [pTail, setPTail] = useState<number>(preset.pTail);
  const [lTail, setLTail] = useState<number>(preset.lTail);
  const [cImpl, setCImpl] = useState<number>(preset.cImpl);

  const selectPreset = (id: string) => {
    const next = EV_PRESETS.find((p) => p.id === id);
    if (!next) return;
    setPresetId(id);
    setPUp(next.pUp);
    setUUp(next.uUp);
    setPCred(next.pCred);
    setLCred(next.lCred);
    setPTail(next.pTail);
    setLTail(next.lTail);
    setCImpl(next.cImpl);
  };

  const evMetrics = useMemo(() => {
    const ev = pUp * uUp - pCred * lCred - pTail * lTail - cImpl;
    const suboptGap = Math.max(0, preset.benchmarkEv - ev);
    const trials = 10000;
    const rng = mulberry32(20261201);
    const losses = new Float64Array(trials);
    for (let i = 0; i < trials; i++) {
      let pay = -cImpl;
      if (rng() < pUp) pay += uUp;
      if (rng() < pCred) pay -= lCred;
      if (rng() < pTail) pay -= lTail;
      losses[i] = pay < 0 ? -pay : 0;
    }
    losses.sort();
    const cut = Math.floor(0.99 * trials);
    let tailSum = 0;
    for (let i = cut; i < trials; i++) tailSum += losses[i];
    return { ev, suboptGap, es99: tailSum / (trials - cut), var99: losses[cut] };
  }, [pUp, uUp, pCred, lCred, pTail, lTail, cImpl, preset.benchmarkEv]);

  const card = nightMode
    ? "border-slate-800/90 bg-[#0B1220] text-slate-100"
    : "border-slate-200 bg-white text-[#0B1B36]";
  const inner = nightMode
    ? "border-slate-800 bg-[#060B14] text-slate-200"
    : "border-slate-200/80 bg-[#F7F9FD] text-slate-700";
  const muted = nightMode ? "text-slate-400" : "text-slate-600";

  return (
    <div dir={dir} className="space-y-4">
      <div className={`rounded-2xl border p-1.5 ${card}`}>
        <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
          {(
            [
              ["docs", t.lbTabDocs],
              ["ev", t.lbTabEv],
              ["quantum", t.lbTabQuantum],
              ["rsa", t.lbTabRsa],
            ] as [LabSheet, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => onSelectSheet(id)}
              className={`min-h-[44px] rounded-xl px-2 text-xs font-extrabold transition ${
                activeSheet === id
                  ? "bg-[#003399] text-[#FFCC00]"
                  : nightMode
                  ? "text-slate-300 hover:bg-slate-800"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className={activeSheet === "docs" ? "block" : "hidden"}>
        <FullDocumentationView nightMode={nightMode} onNotify={onNotify} />
      </div>

      <div className={activeSheet === "ev" ? "block" : "hidden"}>
        <div className={`rounded-3xl border p-5 space-y-4 ${card}`}>
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFCC00]">
              {t.lbEvBadge}
            </div>
            <h2 className="mt-0.5 text-lg font-black">{t.lbEvTitle}</h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {EV_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => selectPreset(p.id)}
                className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-bold ${
                  presetId === p.id
                    ? "bg-[#003399] text-[#FFCC00]"
                    : nightMode
                    ? "border border-slate-700 bg-slate-900 text-slate-300"
                    : "border border-slate-300 bg-slate-50 text-slate-700"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-3 tabular-nums">
            <div className={`rounded-2xl border p-4 ${inner}`}>
              <div className={`text-[11px] font-bold uppercase ${muted}`}>{t.lbEvVal}</div>
              <div className="mt-1 text-xl font-black">{fmtUsd(evMetrics.ev)}</div>
              <div className="mt-0.5 text-[11px] font-bold text-[#FFCC00]">
                {evMetrics.ev < 0 ? t.lbEvReject : t.lbEvAccept}
              </div>
            </div>
            <div className={`rounded-2xl border p-4 ${inner}`}>
              <div className={`text-[11px] font-bold uppercase ${muted}`}>{t.lbEvGap}</div>
              <div className="mt-1 text-xl font-black">{fmtUsd(evMetrics.suboptGap)}</div>
              <div className={`mt-0.5 text-[11px] ${muted}`}>
                vs. V* = {fmtUsd(preset.benchmarkEv)}
              </div>
            </div>
            <div className={`rounded-2xl border p-4 ${inner}`}>
              <div className={`text-[11px] font-bold uppercase ${muted}`}>{t.lbEvEs}</div>
              <div className="mt-1 text-xl font-black text-rose-400">
                ${Math.round(evMetrics.es99).toLocaleString("en-US")}
              </div>
              <div className={`mt-0.5 text-[11px] ${muted}`}>
                VaR_0.99: ${Math.round(evMetrics.var99).toLocaleString("en-US")}
              </div>
            </div>
          </div>

          <div className="grid gap-3 text-xs sm:grid-cols-3">
            <label className={`rounded-2xl border p-3.5 space-y-1.5 ${inner}`}>
              <span className="font-bold">
                {t.lbSliderUp}: {Math.round(pUp * 100)}% * ${uUp}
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
            <label className={`rounded-2xl border p-3.5 space-y-1.5 ${inner}`}>
              <span className="font-bold">
                {t.lbSliderCred}: {Math.round(pCred * 100)}% * ${lCred}
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={pCred}
                onChange={(e) => setPCred(parseFloat(e.target.value))}
                className="w-full"
              />
              <input
                type="range"
                min={0}
                max={100000}
                step={1000}
                value={lCred}
                onChange={(e) => setLCred(parseFloat(e.target.value))}
                className="w-full"
              />
            </label>
            <label className={`rounded-2xl border p-3.5 space-y-1.5 ${inner}`}>
              <span className="font-bold">
                {t.lbSliderTail}: {(pTail * 100).toFixed(1)}% * ${lTail}
              </span>
              <input
                type="range"
                min={0}
                max={0.15}
                step={0.002}
                value={pTail}
                onChange={(e) => setPTail(parseFloat(e.target.value))}
                className="w-full"
              />
              <input
                type="range"
                min={0}
                max={5000000}
                step={25000}
                value={lTail}
                onChange={(e) => setLTail(parseFloat(e.target.value))}
                className="w-full"
              />
            </label>
          </div>
        </div>
      </div>

      <div className={activeSheet === "quantum" ? "block" : "hidden"}>{quantumSlot}</div>
      <div className={activeSheet === "rsa" ? "block" : "hidden"}>{rsaSlot}</div>
    </div>
  );
}
