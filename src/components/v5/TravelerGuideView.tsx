"use client";

import React, { useMemo, useState } from "react";
import { useV5I18n } from "@/lib/i18nV5";

const FINLAND_ARRIVAL_STEPS = [
  {
    id: "esim-before-flight",
    label: "Install a Europe/Finland travel eSIM on Wi-Fi before flying",
    detail:
      "Activates cleanly on your first Finnish/EU tower so you are never stranded offline after landing.",
  },
  {
    id: "sim-vs-esim",
    label: "Know data-only eSIM vs. local voice/SMS SIM (Telia, DNA, Elisa)",
    detail:
      "Travel eSIMs are often data-only; airport kiosks focus on physical tourist SIMs while carrier shops in town issue local prepaid SIMs/eSIMs.",
  },
  {
    id: "reject-rail-shortcuts",
    label: "Never follow dark satellite walking shortcuts beside tracks or isolated parks",
    detail:
      "Always verify night routes stay on lit main streets, stations, or bus/tram corridors - not unlit shortcuts.",
  },
  {
    id: "cold-and-112",
    label: "Save 112 / 116 117 / HSL & keep phone battery warm in freezing weather",
    detail:
      "Cold drains lithium batteries fast. Keep your phone inside an inner coat pocket and carry a charged power bank.",
  },
];

export default function TravelerGuideView({
  nightMode,
  onOpenSos,
  onNotify,
}: {
  nightMode: boolean;
  onOpenSos: () => void;
  onNotify: (msg: string) => void;
}) {
  const { dir, t } = useV5I18n();
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [carrierCheck, setCarrierCheck] = useState<string>("esim-prepaid");
  const [stayAddress, setStayAddress] = useState<string>("");
  const [stayNotes, setStayNotes] = useState<string>("");

  const completedCount = useMemo(
    () => FINLAND_ARRIVAL_STEPS.filter((s) => Boolean(checked[s.id])).length,
    [checked]
  );

  const card = nightMode
    ? "border-slate-800/90 bg-[#0B1220] text-slate-100"
    : "border-slate-200 bg-white text-[#0B1B36]";
  const inner = nightMode
    ? "border-slate-800 bg-[#060B14] text-slate-200"
    : "border-slate-200/80 bg-[#F7F9FD] text-slate-700";
  const muted = nightMode ? "text-slate-400" : "text-slate-600";

  const copyEmergencyPack = async () => {
    const summary = [
      "FINLAND TRAVELER QUICK CARD (CarbonIQ v5)",
      "Emergency (Police/Ambulance/Fire, 24/7, English): 112",
      "Urgent Non-Emergency Medical Advice: 116 117",
      "Poison Information Centre (24/7 free): 0800 147 111",
      stayAddress ? `Destination / Stay: ${stayAddress}` : "Destination / Stay: [Not set yet]",
      stayNotes ? `Notes: ${stayNotes}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(summary);
      onNotify(t.trCopyCardBtn);
    } catch {
      onNotify("112 (24/7)");
    }
  };

  return (
    <div dir={dir} className="space-y-4">
      <div className={`rounded-3xl border p-5 sm:p-6 ${card}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-[#003399] px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#FFCC00]">
            {t.trBadge}
          </span>
          <button
            type="button"
            onClick={onOpenSos}
            className="min-h-[40px] rounded-xl bg-rose-600 px-3 text-xs font-black text-white hover:bg-rose-500"
          >
            {t.trSosBtn}
          </button>
        </div>

        <h2 className="mt-2.5 text-xl font-black tracking-tight">{t.trTitle}</h2>
        <p className={`mt-1.5 text-xs leading-relaxed sm:text-sm ${muted}`}>{t.trSub}</p>

        <div className={`mt-4 rounded-2xl border p-4 space-y-3 ${inner}`}>
          <div className="text-xs font-black uppercase tracking-wider text-[#FFCC00]">
            {t.trConnHead}
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {[
              { id: "esim-prepaid", title: t.trOpt1T, desc: t.trOpt1D },
              { id: "airport-local", title: t.trOpt2T, desc: t.trOpt2D },
              { id: "wifi-fallback", title: t.trOpt3T, desc: t.trOpt3D },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setCarrierCheck(opt.id);
                  onNotify(opt.title);
                }}
                className={`rounded-2xl border p-3.5 text-start transition ${
                  carrierCheck === opt.id
                    ? "border-[#FFCC00] bg-[#003399]/25"
                    : "border-transparent bg-black/15 hover:border-slate-600"
                }`}
              >
                <div className="text-xs font-extrabold">{opt.title}</div>
                <p className={`mt-1 text-[11px] leading-snug ${muted}`}>{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-4">
          <a
            href="tel:112"
            className="flex min-h-[54px] flex-col justify-center rounded-2xl bg-[#FFCC00] px-4 py-2.5 text-slate-950 hover:bg-[#f2c200]"
          >
            <span className="text-xs font-black">112 (FI/EU)</span>
            <span className="text-[11px] font-semibold">24/7 Emergency</span>
          </a>
          <a
            href="tel:116117"
            className={`flex min-h-[54px] flex-col justify-center rounded-2xl border px-4 py-2.5 hover:border-[#FFCC00] ${inner}`}
          >
            <span className="text-xs font-black">116 117</span>
            <span className={`text-[11px] ${muted}`}>Medical Advice</span>
          </a>
          <a
            href="https://www.hsl.fi/en"
            target="_blank"
            rel="noopener noreferrer"
            className={`flex min-h-[54px] flex-col justify-center rounded-2xl border px-4 py-2.5 hover:border-[#FFCC00] ${inner}`}
          >
            <span className="text-xs font-black">HSL Helsinki</span>
            <span className={`text-[11px] ${muted}`}>Metro {"\u00B7"} Rail {"\u00B7"} Bus</span>
          </a>
          <a
            href="https://www.vr.fi/en"
            target="_blank"
            rel="noopener noreferrer"
            className={`flex min-h-[54px] flex-col justify-center rounded-2xl border px-4 py-2.5 hover:border-[#FFCC00] ${inner}`}
          >
            <span className="text-xs font-black">VR Finland Rail</span>
            <span className={`text-[11px] ${muted}`}>Intercity Rail</span>
          </a>
        </div>
      </div>

      <div className={`rounded-3xl border p-5 space-y-3 ${card}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFCC00]">
              {t.trScratchBadge}
            </div>
            <h3 className="text-base font-black">{t.trScratchTitle}</h3>
          </div>
          <button
            type="button"
            onClick={copyEmergencyPack}
            className="min-h-[40px] rounded-xl bg-[#003399] px-3.5 text-xs font-black text-[#FFCC00]"
          >
            {t.trCopyCardBtn}
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={stayAddress}
            onChange={(e) => setStayAddress(e.target.value)}
            placeholder={t.trAddrPh}
            className={`h-11 rounded-xl border px-3.5 text-xs font-semibold outline-none focus:border-[#FFCC00] ${inner}`}
          />
          <input
            type="text"
            value={stayNotes}
            onChange={(e) => setStayNotes(e.target.value)}
            placeholder={t.trNotesPh}
            className={`h-11 rounded-xl border px-3.5 text-xs font-semibold outline-none focus:border-[#FFCC00] ${inner}`}
          />
        </div>
      </div>

      <div className={`rounded-3xl border p-5 space-y-2.5 ${card}`}>
        <div className="flex items-center justify-between">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFCC00]">
            {t.trReadyHead}
          </div>
          <span className={`text-xs font-bold ${muted}`}>
            {completedCount}/{FINLAND_ARRIVAL_STEPS.length} {t.trReadyWord}
          </span>
        </div>
        {FINLAND_ARRIVAL_STEPS.map((item, idx) => {
          const isDone = Boolean(checked[item.id]);
          return (
            <label
              key={item.id}
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition ${
                isDone ? "border-[#FFCC00]/60 bg-[#003399]/20" : inner
              }`}
            >
              <input
                type="checkbox"
                checked={isDone}
                onChange={() => {
                  setChecked((prev) => {
                    const next = { ...prev, [item.id]: !prev[item.id] };
                    const count = FINLAND_ARRIVAL_STEPS.filter((s) => Boolean(next[s.id])).length;
                    onNotify(`${t.trReadyHead}: ${count}/${FINLAND_ARRIVAL_STEPS.length}`);
                    return next;
                  });
                }}
                className="mt-1 h-4 w-4 shrink-0 accent-[#FFCC00]"
              />
              <div>
                <div className="text-xs font-extrabold sm:text-sm">
                  {idx + 1}. {item.label}
                </div>
                <p className={`mt-0.5 text-xs ${muted}`}>{item.detail}</p>
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}
