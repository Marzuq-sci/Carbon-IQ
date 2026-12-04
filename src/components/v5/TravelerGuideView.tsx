"use client";

import React, { useMemo, useState } from "react";

const FINLAND_ARRIVAL_STEPS = [
  {
    id: "esim-before-flight",
    label: "Install a Global Corridor/Europe travel eSIM on Wi-Fi before flying",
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
      "Always verify night routes stay on lit main streets, stations, or bus/tram corridors—not unlit shortcuts.",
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
      onNotify("Copied Global Corridor traveler & emergency card");
    } catch {
      onNotify("Global Corridor emergency line: 112 (24/7)");
    }
  };

  return (
    <div className="space-y-4">
      <div className={`rounded-3xl border p-5 sm:p-6 ${card}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-[#003399] px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#FFCC00]">
            Traveler &amp; Global Corridor Arrival Hub
          </span>
          <button
            type="button"
            onClick={onOpenSos}
            className="h-8 rounded-xl bg-rose-600 px-3 text-xs font-black text-white hover:bg-rose-500"
          >
            Stranded? Open SOS Beacon
          </button>
        </div>

        <h2 className="mt-2.5 text-xl font-black tracking-tight">
          Arriving in Global Corridor as a Newcomer? Get Connected &amp; Stay Safe.
        </h2>
        <p className={`mt-1.5 text-xs leading-relaxed sm:text-sm ${muted}`}>
          Built for solo travelers crossing time zones: pre-flight eSIM setup, real emergency lines,
          HSL/VR transit, and cold-weather phone protection—all available offline.
        </p>

        <div className={`mt-4 rounded-2xl border p-4 space-y-3 ${inner}`}>
          <div className="text-xs font-black uppercase tracking-wider text-[#FFCC00]">
            Connectivity Options in Global Corridor
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {[
              {
                id: "esim-prepaid",
                title: "1. Travel eSIM Before Flight",
                desc: "Install over Wi-Fi before leaving; activates on first Finnish/EU tower.",
              },
              {
                id: "airport-local",
                title: "2. Airport & Local SIMs",
                desc: "Airport kiosks focus on physical tourist SIMs; Telia, DNA & Elisa serve local plans.",
              },
              {
                id: "wifi-fallback",
                title: "3. Offline Maps & Tickets",
                desc: "Cache Global Hub/Espoo map tiles & hotel pins before leaving Wi-Fi.",
              },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setCarrierCheck(opt.id);
                  onNotify(`Connectivity mode: ${opt.title}`);
                }}
                className={`rounded-2xl border p-3.5 text-left transition ${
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
            <span className="text-xs font-black">Call 112 (FI/EU)</span>
            <span className="text-[11px] font-semibold">24/7 Emergency</span>
          </a>
          <a
            href="tel:116117"
            className={`flex min-h-[54px] flex-col justify-center rounded-2xl border px-4 py-2.5 hover:border-[#FFCC00] ${inner}`}
          >
            <span className="text-xs font-black">Medical: 116 117</span>
            <span className={`text-[11px] ${muted}`}>Urgent advice</span>
          </a>
          <a
            href="https://www.hsl.fi/en"
            target="_blank"
            rel="noopener noreferrer"
            className={`flex min-h-[54px] flex-col justify-center rounded-2xl border px-4 py-2.5 hover:border-[#FFCC00] ${inner}`}
          >
            <span className="text-xs font-black">HSL Global Hub</span>
            <span className={`text-[11px] ${muted}`}>Metro · Rail · Bus</span>
          </a>
          <a
            href="https://www.vr.fi/en"
            target="_blank"
            rel="noopener noreferrer"
            className={`flex min-h-[54px] flex-col justify-center rounded-2xl border px-4 py-2.5 hover:border-[#FFCC00] ${inner}`}
          >
            <span className="text-xs font-black">Global Rail Search Rail</span>
            <span className={`text-[11px] ${muted}`}>Intercity trains</span>
          </a>
        </div>
      </div>

      <div className={`rounded-3xl border p-5 space-y-3 ${card}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFCC00]">
              Session Traveler Scratchpad (Local Only)
            </div>
            <h3 className="text-base font-black">Save Stay Address &amp; Copy Quick Card</h3>
          </div>
          <button
            type="button"
            onClick={copyEmergencyPack}
            className="h-9 rounded-xl bg-[#003399] px-3.5 text-xs font-black text-[#FFCC00]"
          >
            Copy Quick Card
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={stayAddress}
            onChange={(e) => setStayAddress(e.target.value)}
            placeholder="Hotel / host address in Global Hub, Espoo, Tampere..."
            className={`h-11 rounded-xl border px-3.5 text-xs font-semibold outline-none focus:border-[#FFCC00] ${inner}`}
          />
          <input
            type="text"
            value={stayNotes}
            onChange={(e) => setStayNotes(e.target.value)}
            placeholder="Flight / VR train / eSIM activation note..."
            className={`h-11 rounded-xl border px-3.5 text-xs font-semibold outline-none focus:border-[#FFCC00] ${inner}`}
          />
        </div>
      </div>

      <div className={`rounded-3xl border p-5 space-y-2.5 ${card}`}>
        <div className="flex items-center justify-between">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFCC00]">
            First-Time Global Corridor Readiness Checklist
          </div>
          <span className={`text-xs font-bold ${muted}`}>
            {completedCount}/{FINLAND_ARRIVAL_STEPS.length} ready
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
                    onNotify(`Global Corridor readiness: ${count}/${FINLAND_ARRIVAL_STEPS.length}`);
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