"use client";

import React, { useEffect, useState } from "react";

type RegionKey = "FI" | "GH" | "UK" | "US";

interface EmergencyLine {
  label: string;
  number: string;
  note: string;
}

const REGION_LINES: Record<RegionKey, { title: string; lines: EmergencyLine[] }> = {
  FI: {
    title: "Global Corridor & EU / Schengen",
    lines: [
      { label: "Universal Emergency", number: "112", note: "Police · Ambulance · Fire · Rescue (24/7, English)" },
      { label: "Urgent Medical Advice", number: "116117", note: "Non-life-threatening care guidance" },
      { label: "Poison Information Centre", number: "0800147111", note: "24/7 free national line" },
    ],
  },
  GH: {
    title: "Ghana (Accra & Nationwide)",
    lines: [
      { label: "Ghana Unified Emergency", number: "112", note: "Police · Ambulance · Fire" },
      { label: "Ghana Police Service", number: "191", note: "Direct police dispatch" },
      { label: "National Ambulance / Fire", number: "193", note: "Medical dispatch (Fire: 192)" },
      { label: "CSA 24h Cyber & MoMo Desk", number: "292", note: "WhatsApp +233501603111" },
    ],
  },
  UK: {
    title: "United Kingdom",
    lines: [
      { label: "UK Emergency Services", number: "999", note: "Police · Ambulance · Fire (also 112)" },
      { label: "NHS Non-Emergency", number: "111", note: "24/7 urgent medical advice" },
    ],
  },
  US: {
    title: "United States & Canada",
    lines: [
      { label: "Emergency Services", number: "911", note: "Police · Ambulance · Fire" },
    ],
  },
};

export default function SosStrandedDrawer({
  open,
  onClose,
  onNotify,
}: {
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const [region, setRegion] = useState<RegionKey>("FI");
  const [localClock, setLocalClock] = useState<string>("");
  const [accraClock, setAccraClock] = useState<string>("");
  const [localTz, setLocalTz] = useState<string>("Local");
  const [gpsStatus, setGpsStatus] = useState<string>("Not requested yet (stays on device)");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [situation, setSituation] = useState<string>(
    "Stranded / unsafe walking route (avoiding dark tracks/alleys) — moving to nearest lit main road or fuel station."
  );

  useEffect(() => {
    const updateClocks = () => {
      const now = new Date();
      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Local";
        setLocalTz(tz);
        setLocalClock(
          now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
        );
        setAccraClock(
          now.toLocaleTimeString("en-GB", {
            timeZone: "Africa/Accra",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        );
      } catch {
        setLocalClock(now.toTimeString().slice(0, 8));
        setAccraClock(now.toUTCString().slice(17, 25));
      }
    };
    updateClocks();
    const id = setInterval(updateClocks, 1000);
    return () => clearInterval(id);
  }, []);

  if (!open) return null;

  const captureGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsStatus("Geolocation unavailable on this browser — type landmark manually.");
      return;
    }
    setGpsStatus("Locking GPS coordinates on device...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setCoords({ lat, lng });
        setGpsStatus(`Locked: ${lat}, ${lng} (±${Math.round(pos.coords.accuracy)}m)`);
        onNotify(`GPS locked locally: ${lat}, ${lng}`);
      },
      () => {
        setGpsStatus("Location permission denied or weak signal — use landmark / street name.");
        onNotify("GPS unavailable — you can still send SMS/WhatsApp alert");
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 15000 }
    );
  };

  const buildBeaconText = () => {
    const mapPin = coords
      ? `https://maps.google.com/?q=${coords.lat},${coords.lng}`
      : "[GPS not attached — reply or call me]";
    return [
      "SOS / STRANDED TRAVELER ALERT (CarbonIQ)",
      `Status: ${situation}`,
      `Local Time (${localTz}): ${localClock} | Accra (GMT): ${accraClock}`,
      `Location Pin: ${mapPin}`,
    ].join("\n");
  };

  const copyBeacon = async () => {
    const msg = buildBeaconText();
    try {
      await navigator.clipboard.writeText(msg);
      onNotify("Copied SOS distress beacon to clipboard");
    } catch {
      onNotify("Ready to send SOS via SMS or WhatsApp");
    }
  };

  const encoded = encodeURIComponent(buildBeaconText());

  return (
    <div className="mx-auto max-w-5xl px-3 pt-3 sm:px-5">
      <div className="rounded-3xl border border-rose-500/60 bg-[#1A080F] p-5 text-white shadow-2xl space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/20 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-rose-300">
              Stranded-Traveler SOS · Cross-Time-Zone Beacon
            </div>
            <h2 className="mt-1.5 text-lg font-black">
              Move Away From Unlit Tracks / Threatening Groups Immediately
            </h2>
            <p className="mt-0.5 text-xs text-rose-200/90">
              Never trust shortest-path satellite shortcuts at night. Head straight to a lit main
              road, 24h fuel station, hotel lobby, or police station.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-xl border border-rose-400/50 px-3.5 text-xs font-bold text-rose-100 hover:bg-rose-900/50"
          >
            Close SOS
          </button>
        </div>

        {/* Dual Time-Zone Strip */}
        <div className="grid gap-2 sm:grid-cols-2 tabular-nums">
          <div className="rounded-2xl border border-rose-400/25 bg-black/35 px-4 py-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
              Your Local Time ({localTz})
            </div>
            <div className="mt-0.5 font-mono text-base font-black text-white">{localClock}</div>
          </div>
          <div className="rounded-2xl border border-rose-400/25 bg-black/35 px-4 py-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#FFCC00]">
              Home / Accra Time (GMT)
            </div>
            <div className="mt-0.5 font-mono text-base font-black text-[#FFCC00]">{accraClock}</div>
          </div>
        </div>

        {/* 1-Tap Safe-Haven Escapes (Anti-Satellite-Shortcut) */}
        <div className="grid gap-2 sm:grid-cols-3">
          <a
            href="https://www.google.com/maps/search/24+hour+fuel+station+or+main+road/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[48px] items-center justify-between rounded-2xl bg-[#FFCC00] px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-[#f2c200]"
          >
            <span>Nearest 24h Fuel / Lit Road</span>
            <span>Maps -&gt;</span>
          </a>
          <a
            href="https://www.google.com/maps/search/police+station+near+me/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[48px] items-center justify-between rounded-2xl border border-rose-400/40 bg-black/40 px-4 py-2.5 text-xs font-black text-white hover:border-[#FFCC00]"
          >
            <span>Nearest Police Station</span>
            <span>Maps -&gt;</span>
          </a>
          <a
            href="https://www.google.com/maps/search/24+hour+hotel+lobby+near+me/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[48px] items-center justify-between rounded-2xl border border-rose-400/40 bg-black/40 px-4 py-2.5 text-xs font-black text-white hover:border-[#FFCC00]"
          >
            <span>Nearest Open Hotel Lobby</span>
            <span>Maps -&gt;</span>
          </a>
        </div>

        {/* On-Device GPS Beacon Builder */}
        <div className="rounded-2xl border border-rose-400/30 bg-black/40 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-black text-[#FFCC00]">
                1-Tap GPS &amp; Distress Message (Zero Tracking Servers)
              </div>
              <div className="text-[11px] text-rose-200">{gpsStatus}</div>
            </div>
            <button
              type="button"
              onClick={captureGps}
              className="h-9 rounded-xl bg-rose-600 px-3.5 text-xs font-black text-white hover:bg-rose-500"
            >
              Lock My GPS Pin
            </button>
          </div>

          <input
            type="text"
            value={situation}
            onChange={(e) => setSituation(e.target.value)}
            aria-label="SOS Situation Note"
            className="h-10 w-full rounded-xl border border-rose-400/30 bg-black/50 px-3 text-xs text-white outline-none focus:border-[#FFCC00]"
          />

          <div className="flex flex-wrap gap-2">
            <a
              href={`sms:?body=${encoded}`}
              className="inline-flex h-9 items-center rounded-xl bg-[#FFCC00] px-3.5 text-xs font-black text-slate-950"
            >
              Send via SMS
            </a>
            <a
              href={`https://wa.me/?text=${encoded}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center rounded-xl bg-emerald-500 px-3.5 text-xs font-black text-slate-950"
            >
              Send via WhatsApp
            </a>
            <button
              type="button"
              onClick={copyBeacon}
              className="inline-flex h-9 items-center rounded-xl border border-rose-300/40 px-3.5 text-xs font-bold text-white"
            >
              Copy Beacon Text
            </button>
          </div>
        </div>

        {/* Region-Filtered 1-Tap Dialer */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(["FI", "GH", "UK", "US"] as RegionKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setRegion(key)}
                className={`h-8 rounded-xl px-3 text-xs font-black transition ${
                  region === key
                    ? "bg-[#FFCC00] text-slate-950"
                    : "border border-rose-400/30 bg-black/30 text-rose-100 hover:border-rose-300"
                }`}
              >
                {REGION_LINES[key].title}
              </button>
            ))}
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {REGION_LINES[region].lines.map((line) => (
              <a
                key={`${region}-${line.number}`}
                href={`tel:${line.number}`}
                className="flex items-center justify-between rounded-2xl border border-rose-400/30 bg-black/35 px-4 py-3 transition hover:border-[#FFCC00]"
              >
                <div>
                  <div className="text-xs font-black">{line.label}</div>
                  <div className="text-[11px] text-rose-200">{line.note}</div>
                </div>
                <span className="rounded-xl bg-[#FFCC00] px-3 py-1 font-mono text-xs font-black text-slate-950">
                  {line.number}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}