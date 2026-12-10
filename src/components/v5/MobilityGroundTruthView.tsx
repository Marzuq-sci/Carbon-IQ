"use client";

import React, { useMemo, useState } from "react";
import TravelerGuideView from "@/components/v5/TravelerGuideView";
import { useV5I18n } from "@/lib/i18nV5";

export type MoveSheet = "travel" | "accra" | "corridor" | "trip";

const GHANA_RAIL = [
  {
    name: "Tema - Mpakadan (96.7 km Standard Gauge)",
    state: "ACTIVE",
    badge: "Active Commercial Rail",
    detail:
      "Operational standard-gauge line with scheduled passenger service. Use official stations and lit road feeders.",
  },
  {
    name: "Legacy Accra Narrow-Gauge Urban Tracks",
    state: "DORMANT",
    badge: "Dormant / Unlit - Do Not Route at Night",
    detail:
      "Runs meters from prime corporate streets (Airport Residential / Noi Fetreke St) yet turns into dirt-filled sleepers, compounds, parked trucks, and unlit crossings after dark.",
  },
  {
    name: "Accra - Kumasi Eastern & Western Rebuilds",
    state: "REBUILD",
    badge: "Buffer Clearance / Multi-Year Rebuild",
    detail:
      "Active corridor buffer clearance and multi-year reconstruction. Daily urban trips remain 90%+ road-first.",
  },
];

const GLOBAL_PARALLEL_CITIES = [
  { city: "Helsinki & Espoo, Finland", pattern: "Integrated HSL rail/metro/tram/bus, 112 emergency & 112 Suomi, winter prep." },
  { city: "Accra, Ghana", pattern: "Luxury SUVs & prime offices pressed right against dormant narrow-gauge rail beds." },
  { city: "Lagos, Nigeria", pattern: "Oshodi / Agege rail reserves shared with street markets and dense road spillover." },
  { city: "Nairobi, Kenya", pattern: "Kibera & Mukuru residential buffers pressing inches from active/legacy tracks." },
  { city: "Cape Town, South Africa", pattern: "Central Line shutdowns turned commuter rail corridors into dense settlements." },
];

export default function MobilityGroundTruthView({
  nightMode,
  activeSheet,
  onSelectSheet,
  onOpenSos,
  corridorSlot,
  onNotify,
}: {
  nightMode: boolean;
  activeSheet: MoveSheet;
  onSelectSheet: (s: MoveSheet) => void;
  onOpenSos: () => void;
  corridorSlot: React.ReactNode;
  onNotify: (msg: string) => void;
}) {
  const { dir, t } = useV5I18n();
  const [distanceKm, setDistanceKm] = useState<number>(14);
  const [trotroPax, setTrotroPax] = useState<number>(14);
  const [qbsPax, setQbsPax] = useState<number>(48);
  const [tripRoute, setTripRoute] = useState<string>("Accra (ACC) \u2192 Helsinki (HEL)");
  const [tripDate, setTripDate] = useState<string>("2026-12-10");

  const modalRows = useMemo(() => {
    const suv = 0.32 * distanceKm;
    const sedan = 0.192 * distanceKm;
    const trotro = (0.85 / Math.max(1, trotroPax)) * distanceKm;
    const qbs = (1.15 / Math.max(1, qbsPax)) * distanceKm;
    const ev = 0;
    return [
      { label: "Single-Occupancy Luxury SUV (ICE)", kg: suv, savedVsSuv: 0, tag: "Highest Burden" },
      { label: "Single-Occupancy Sedan (Eq. 1 Baseline)", kg: sedan, savedVsSuv: suv - sedan, tag: "0.192 kg/km" },
      { label: `Accra Trotro (${trotroPax} pax)`, kg: trotro, savedVsSuv: suv - trotro, tag: "Shared Road" },
      { label: `Aayalolo QBS Bus (${qbsPax} pax)`, kg: qbs, savedVsSuv: suv - qbs, tag: "Trunk Bus" },
      { label: "SmartTransyt Electric Minibus", kg: ev, savedVsSuv: suv, tag: "Zero Tailpipe" },
    ];
  }, [distanceKm, trotroPax, qbsPax]);

  const card = nightMode
    ? "border-slate-800/90 bg-[#0B1220] text-slate-100"
    : "border-slate-200 bg-white text-[#0B1B36]";
  const inner = nightMode
    ? "border-slate-800 bg-[#060B14] text-slate-200"
    : "border-slate-200/80 bg-[#F7F9FD] text-slate-700";
  const muted = nightMode ? "text-slate-400" : "text-slate-600";

  const handleDownloadIcs = () => {
    const cleanDate = tripDate.replace(/-/g, "");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//CarbonIQ//Offline Trip//EN",
      "BEGIN:VEVENT",
      `DTSTART;VALUE=DATE:${cleanDate}`,
      `SUMMARY:CarbonIQ Corridor Trip: ${tripRoute}`,
      "DESCRIPTION:Offline-first travel reminder with Global Corridor readiness.",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `carboniq_trip_${cleanDate}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify(`carboniq_trip_${cleanDate}.ics`);
  };

  return (
    <div dir={dir} className="space-y-4">
      <div className={`rounded-2xl border p-1.5 ${card}`}>
        <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
          {(
            [
              ["travel", t.mvTabTravel],
              ["accra", t.mvTabAccra],
              ["corridor", t.mvTabCorridor],
              ["trip", t.mvTabTrip],
            ] as [MoveSheet, string][]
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

      <div className={activeSheet === "travel" ? "block" : "hidden"}>
        <TravelerGuideView nightMode={nightMode} onOpenSos={onOpenSos} onNotify={onNotify} />
      </div>

      <div className={activeSheet === "accra" ? "block space-y-4" : "hidden"}>
        <div className={`rounded-3xl border p-5 space-y-4 ${card}`}>
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFCC00]">
              {t.mvEqBadge}
            </div>
            <h2 className="mt-0.5 text-lg font-black">
              {t.mvEqTitle} ({distanceKm} km)
            </h2>
          </div>

          <div className="grid gap-3 text-xs sm:grid-cols-3">
            <label className={`rounded-2xl border p-3 space-y-1 ${inner}`}>
              <span className="font-bold">
                {t.mvDistLabel}: {distanceKm} km
              </span>
              <input
                type="range"
                min={2}
                max={45}
                step={1}
                value={distanceKm}
                onChange={(e) => setDistanceKm(parseInt(e.target.value, 10))}
                className="w-full"
              />
            </label>
            <label className={`rounded-2xl border p-3 space-y-1 ${inner}`}>
              <span className="font-bold">
                {t.mvTrotroLabel}: {trotroPax} pax
              </span>
              <input
                type="range"
                min={5}
                max={20}
                step={1}
                value={trotroPax}
                onChange={(e) => setTrotroPax(parseInt(e.target.value, 10))}
                className="w-full"
              />
            </label>
            <label className={`rounded-2xl border p-3 space-y-1 ${inner}`}>
              <span className="font-bold">
                {t.mvQbsLabel}: {qbsPax} pax
              </span>
              <input
                type="range"
                min={15}
                max={75}
                step={1}
                value={qbsPax}
                onChange={(e) => setQbsPax(parseInt(e.target.value, 10))}
                className="w-full"
              />
            </label>
          </div>

          <div className="space-y-2 tabular-nums">
            {modalRows.map((row) => (
              <div
                key={row.label}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 text-xs ${inner}`}
              >
                <div>
                  <span className="font-extrabold">{row.label}</span>{" "}
                  <span className={`ms-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${muted}`}>
                    {row.tag}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono">
                  <span className="font-black">{row.kg.toFixed(2)} kg CO2e</span>
                  {row.savedVsSuv > 0 && (
                    <span className="rounded-lg bg-[#003399] px-2 py-0.5 text-[11px] font-bold text-[#FFCC00]">
                      -{row.savedVsSuv.toFixed(2)} kg {t.mvVsSuv}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={`rounded-3xl border p-5 ${card}`}>
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFCC00]">
            {t.mvMoversBadge}
          </div>
          <h2 className="mt-1 text-base font-black">{t.mvMoversTitle}</h2>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-4">
            {[
              { name: "Uber Accra", url: "https://m.uber.com/" },
              { name: "Bolt Accra", url: "https://bolt.eu/" },
              { name: "Yango Accra", url: "https://yango.com/" },
              { name: "EV Chargers", url: "https://www.google.com/maps/search/EV+charging+station+Accra/" },
            ].map((item) => (
              <a
                key={item.name}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex h-12 items-center justify-center rounded-2xl border text-xs font-black transition hover:border-[#FFCC00] ${inner}`}
              >
                {item.name}
              </a>
            ))}
          </div>
        </div>

        <div className={`rounded-3xl border p-5 ${card}`}>
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFCC00]">
            {t.mvRailBadge}
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {GHANA_RAIL.map((r) => (
              <div key={r.name} className={`rounded-2xl border p-4 ${inner}`}>
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                    r.state === "ACTIVE"
                      ? "bg-[#003399] text-[#FFCC00]"
                      : r.state === "DORMANT"
                      ? "bg-rose-600/20 text-rose-400"
                      : "bg-amber-500/20 text-amber-400"
                  }`}
                >
                  {r.badge}
                </span>
                <div className="mt-2 text-sm font-extrabold">{r.name}</div>
                <p className={`mt-1.5 text-xs leading-relaxed ${muted}`}>{r.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className={`rounded-3xl border p-5 ${card}`}>
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFCC00]">
            {t.mvParBadge}
          </div>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {GLOBAL_PARALLEL_CITIES.map((row) => (
              <div key={row.city} className={`rounded-2xl border p-3.5 ${inner}`}>
                <div className="text-xs font-black">{row.city}</div>
                <p className={`mt-1 text-xs ${muted}`}>{row.pattern}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={activeSheet === "corridor" ? "block" : "hidden"}>{corridorSlot}</div>

      <div className={activeSheet === "trip" ? "block" : "hidden"}>
        <div className={`rounded-3xl border p-5 space-y-4 ${card}`}>
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFCC00]">
              {t.mvTripBadge}
            </div>
            <h2 className="mt-1 text-base font-black">{t.mvTripTitle}</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-bold">
              <span>{t.mvTripRouteLabel}</span>
              <select
                value={tripRoute}
                onChange={(e) => setTripRoute(e.target.value)}
                className={`h-11 w-full rounded-xl border px-3 text-xs font-semibold ${inner}`}
              >
                <option value="Accra (ACC) \u2192 Helsinki (HEL)">
                  Accra (ACC) {"\u2192"} Helsinki (HEL)
                </option>
                <option value="Helsinki (HEL) \u2192 Espoo / Tampere (VR/HSL)">
                  Helsinki (HEL) {"\u2192"} Espoo / Tampere (VR/HSL)
                </option>
                <option value="Accra (ACC) \u2192 London (LHR)">
                  Accra (ACC) {"\u2192"} London (LHR)
                </option>
                <option value="Tema Harbour \u2192 Afienya (Ghana Rail)">
                  Tema Harbour {"\u2192"} Afienya (Ghana Rail)
                </option>
              </select>
            </label>
            <label className="space-y-1 text-xs font-bold">
              <span>{t.mvTripDateLabel}</span>
              <input
                type="date"
                value={tripDate}
                onChange={(e) => setTripDate(e.target.value)}
                className={`h-11 w-full rounded-xl border px-3 text-xs font-semibold ${inner}`}
              />
            </label>
          </div>
          <button
            type="button"
            onClick={handleDownloadIcs}
            className="min-h-[44px] rounded-xl bg-[#FFCC00] px-5 text-xs font-black text-slate-950"
          >
            {t.mvTripDownload}
          </button>
        </div>
      </div>
    </div>
  );
}
