import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const appDir = path.join(root, "src", "app");
const compDir = path.join(root, "src", "components");
fs.mkdirSync(compDir, { recursive: true });

// 1. Append Pure CSS styles for Advance Booking & Calendar forms/cards to src/app/globals.css
const cssPath = path.join(appDir, "globals.css");
let css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, "utf8") : "";
const startMarker = "/* === CIQ_BOOKING_CAL_CSS_START === */";
const endMarker = "/* === CIQ_BOOKING_CAL_CSS_END === */";

const bookingCss = `${startMarker}
.ciq-form-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 14px;
}

@media (max-width: 780px) {
  .ciq-form-grid {
    grid-template-columns: 1fr;
  }
}

.ciq-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ciq-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #003399;
}

.ciq-input,
.ciq-select {
  appearance: none;
  width: 100%;
  min-height: 42px;
  padding: 9px 12px;
  border-radius: 10px;
  border: 1px solid #C9D8EE;
  background: #FFFFFF;
  color: #0B1B36;
  font-size: 13px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.ciq-input:focus,
.ciq-select:focus {
  outline: 2px solid #003399;
  border-color: #003399;
}

.ciq-action-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 14px;
}

.ciq-btn-outline {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 42px;
  padding: 9px 14px;
  border-radius: 10px;
  border: 1.5px solid #003399;
  background: #FFFFFF;
  color: #003399;
  font-size: 12px;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
}

.ciq-btn-outline:hover {
  background: #E6EEF9;
}

.ciq-carrier-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-top: 10px;
}

@media (max-width: 820px) {
  .ciq-carrier-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.ciq-agenda-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 12px;
}

.ciq-agenda-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid #C9D8EE;
  background: #F2F6FC;
}

.ciq-agenda-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ciq-mini-btn {
  appearance: none;
  min-height: 34px;
  padding: 6px 11px;
  border-radius: 8px;
  border: 1px solid #C9D8EE;
  background: #FFFFFF;
  color: #003399;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}

.ciq-mini-btn:hover {
  background: #E6EEF9;
  border-color: #003399;
}
${endMarker}
`;

if (css.includes(startMarker) && css.includes(endMarker)) {
  css = css.replace(new RegExp(`${startMarker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[\\s\\S]*?${endMarker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`), bookingCss);
} else {
  css = css + "\n\n" + bookingCss;
}
fs.writeFileSync(cssPath, css, "utf8");
console.log("Appended Advance Booking & Calendar CSS to src/app/globals.css.");

// 2. Create src/components/AdvanceBookingCalendar.tsx
const bookingTsx = `"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CurrencyBadge, CurrencyCode } from "@/components/ServiceBrandBadges";

type TravelMode = "FLIGHT" | "RAIL";

interface RoutePreset {
  id: string;
  mode: TravelMode;
  label: string;
  originCode: string;
  destCode: string;
  distanceKm: number;
  estCo2eKg: number;
  baseEur: number;
  googleQuery: string;
}

interface ScheduledTrip {
  id: string;
  routeId: string;
  routeLabel: string;
  mode: TravelMode;
  departDate: string;
  returnDate: string;
  estCo2eKg: number;
  fareDisplay: string;
  status: "Planned" | "Ticketed via Partner";
}

interface CarrierPartner {
  id: string;
  mode: TravelMode;
  name: string;
  role: string;
  badgeText: string;
  bg: string;
  fg: string;
  buildUrl: (route: RoutePreset, departDate: string) => string;
}

const STORAGE_TRIPS = "carboniq_scheduled_trips_v1";
const STORAGE_CURRENCY = "carboniq_active_currency_v1";

const FX_RATES: Record<CurrencyCode, { symbol: string; rateFromEur: number }> = {
  EUR: { symbol: "€", rateFromEur: 1.0 },
  GBP: { symbol: "£", rateFromEur: 0.85 },
  GHS: { symbol: "₵", rateFromEur: 16.2 },
};

const ROUTES: RoutePreset[] = [
  {
    id: "acc-lhr",
    mode: "FLIGHT",
    label: "Accra (ACC) → London (LHR)",
    originCode: "ACC",
    destCode: "LHR",
    distanceKm: 5095,
    estCo2eKg: 458.5,
    baseEur: 640,
    googleQuery: "Flights to LHR from ACC",
  },
  {
    id: "lhr-hel",
    mode: "FLIGHT",
    label: "London (LHR) → Helsinki (HEL)",
    originCode: "LHR",
    destCode: "HEL",
    distanceKm: 1848,
    estCo2eKg: 179.2,
    baseEur: 215,
    googleQuery: "Flights to HEL from LHR",
  },
  {
    id: "acc-bru",
    mode: "FLIGHT",
    label: "Accra (ACC) → Brussels (BRU)",
    originCode: "ACC",
    destCode: "BRU",
    distanceKm: 5060,
    estCo2eKg: 455.4,
    baseEur: 610,
    googleQuery: "Flights to BRU from ACC",
  },
  {
    id: "acc-ams",
    mode: "FLIGHT",
    label: "Accra (ACC) → Amsterdam (AMS)",
    originCode: "ACC",
    destCode: "AMS",
    distanceKm: 5215,
    estCo2eKg: 469.3,
    baseEur: 655,
    googleQuery: "Flights to AMS from ACC",
  },
  {
    id: "lon-par-rail",
    mode: "RAIL",
    label: "London St Pancras → Paris / Brussels (Eurostar)",
    originCode: "STP",
    destCode: "BRU",
    distanceKm: 373,
    estCo2eKg: 5.2,
    baseEur: 78,
    googleQuery: "Eurostar London to Brussels",
  },
  {
    id: "hel-tmp-rail",
    mode: "RAIL",
    label: "Helsinki → Tampere / Turku (VR Rail Finland)",
    originCode: "HKI",
    destCode: "TPE",
    distanceKm: 187,
    estCo2eKg: 1.9,
    baseEur: 24,
    googleQuery: "VR Finland train Helsinki to Tampere",
  },
  {
    id: "acc-tem-rail",
    mode: "RAIL",
    label: "Accra Central → Tema / Afienya (Ghana Rail GRDA)",
    originCode: "ACC",
    destCode: "TEM",
    distanceKm: 32,
    estCo2eKg: 1.1,
    baseEur: 1.2,
    googleQuery: "Ghana Railway Accra to Tema",
  },
];

const PARTNERS: CarrierPartner[] = [
  {
    id: "gflights",
    mode: "FLIGHT",
    name: "Google Flights",
    role: "Compare & book date",
    badgeText: "GF",
    bg: "#4285F4",
    fg: "#FFFFFF",
    buildUrl: (route, date) =>
      `https://www.google.com/travel/flights?q=${encodeURIComponent(`${route.googleQuery} on ${date}`)}`,
  },
  {
    id: "ba",
    mode: "FLIGHT",
    name: "British Airways",
    role: "ACC ↔ LHR direct",
    badgeText: "BA",
    bg: "#075AAA",
    fg: "#FFFFFF",
    buildUrl: () => "https://www.britishairways.com/travel/home/public/en_gb/",
  },
  {
    id: "klm",
    mode: "FLIGHT",
    name: "KLM Royal Dutch",
    role: "ACC ↔ AMS / EU",
    badgeText: "KL",
    bg: "#00A1DE",
    fg: "#FFFFFF",
    buildUrl: () => "https://www.klm.com/",
  },
  {
    id: "finnair",
    mode: "FLIGHT",
    name: "Finnair",
    role: "EU ↔ Helsinki (HEL)",
    badgeText: "AY",
    bg: "#0B1560",
    fg: "#FFFFFF",
    buildUrl: () => "https://www.finnair.com/",
  },
  {
    id: "brussels",
    mode: "FLIGHT",
    name: "Brussels Airlines",
    role: "ACC ↔ BRU / EU",
    badgeText: "SN",
    bg: "#003399",
    fg: "#FFCC00",
    buildUrl: () => "https://www.brusselsairlines.com/",
  },
  {
    id: "awa",
    mode: "FLIGHT",
    name: "Africa World Air",
    role: "Ghana & West Africa",
    badgeText: "AW",
    bg: "#B91C1C",
    fg: "#FFFFFF",
    buildUrl: () => "https://www.flyafricaworld.com/",
  },
  {
    id: "eurostar",
    mode: "RAIL",
    name: "Eurostar",
    role: "UK ↔ EU high-speed",
    badgeText: "ES",
    bg: "#0019A8",
    fg: "#FFCC00",
    buildUrl: () => "https://www.eurostar.com/",
  },
  {
    id: "vr-finland",
    mode: "RAIL",
    name: "VR Finland",
    role: "Finnish electric rail",
    badgeText: "VR",
    bg: "#003399",
    fg: "#FFFFFF",
    buildUrl: () => "https://www.vr.fi/en",
  },
  {
    id: "trainline",
    mode: "RAIL",
    name: "Trainline EU/UK",
    role: "Advance rail tickets",
    badgeText: "TL",
    bg: "#0044B8",
    fg: "#FFCC00",
    buildUrl: () => "https://www.thetrainline.com/",
  },
  {
    id: "grda",
    mode: "RAIL",
    name: "Ghana Rail Maps",
    role: "GRDA corridor info",
    badgeText: "GH",
    bg: "#001F5C",
    fg: "#FFCC00",
    buildUrl: () => "https://www.google.com/maps/search/?api=1&query=Ghana+Railway+Accra+Tema",
  },
];

function CarrierMark({ text, bg, fg }: { text: string; bg: string; fg: string }) {
  return (
    <svg width={30} height={30} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill={bg} />
      <text
        x="16"
        y="20"
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="800"
        fill={fg}
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        {text}
      </text>
    </svg>
  );
}

function getDefaultDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

function compactDate(isoDate: string): string {
  return isoDate.replaceAll("-", "");
}

function nextDayCompact(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return compactDate(isoDate);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10).replaceAll("-", "");
}

function formatMoney(eurAmount: number, currency: CurrencyCode): string {
  const fx = FX_RATES[currency];
  return `${fx.symbol}${(eurAmount * fx.rateFromEur).toFixed(2)} ${currency}`;
}

function downloadIcsFile(trip: {
  id: string;
  routeLabel: string;
  departDate: string;
  returnDate: string;
  estCo2eKg: number;
  fareDisplay: string;
}) {
  const dtStamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const dtStart = compactDate(trip.departDate);
  const dtEnd = trip.returnDate && trip.returnDate >= trip.departDate
    ? nextDayCompact(trip.returnDate)
    : nextDayCompact(trip.departDate);

  const icsLines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CarbonIQ//Advance Trip Calendar//EN",
    "BEGIN:VEVENT",
    `UID:${trip.id}@carboniq.app`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    `SUMMARY:CarbonIQ Trip: ${trip.routeLabel}`,
    `DESCRIPTION:Planned via CarbonIQ (${trip.fareDisplay}, est. ${trip.estCo2eKg.toFixed(1)} kg CO2e). Ticket purchased directly from licensed carrier. Personal travel ledger kept separate from EU CBAM industrial scope.`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsLines], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `carboniq-trip-${trip.departDate}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function buildGoogleCalendarUrl(trip: {
  routeLabel: string;
  departDate: string;
  returnDate: string;
  estCo2eKg: number;
  fareDisplay: string;
}): string {
  const start = compactDate(trip.departDate);
  const end = trip.returnDate && trip.returnDate >= trip.departDate
    ? nextDayCompact(trip.returnDate)
    : nextDayCompact(trip.departDate);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `CarbonIQ Trip: ${trip.routeLabel}`,
    dates: `${start}/${end}`,
    details: `Reference Fare: ${trip.fareDisplay} | Est. Footprint: ${trip.estCo2eKg.toFixed(1)} kg CO2e | Zero-custody handoff to licensed operator.`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export default function AdvanceBookingCalendar() {
  const [mode, setMode] = useState<TravelMode>("FLIGHT");
  const [routeId, setRouteId] = useState<string>("acc-lhr");
  const [departDate, setDepartDate] = useState<string>(() => getDefaultDate(14));
  const [returnDate, setReturnDate] = useState<string>(() => getDefaultDate(21));
  const [currency, setCurrency] = useState<CurrencyCode>("EUR");
  const [trips, setTrips] = useState<ScheduledTrip[]>([]);

  useEffect(() => {
    try {
      const savedTrips = window.localStorage.getItem(STORAGE_TRIPS);
      if (savedTrips) setTrips(JSON.parse(savedTrips));
      const savedCurr = window.localStorage.getItem(STORAGE_CURRENCY) as CurrencyCode | null;
      if (savedCurr && FX_RATES[savedCurr]) setCurrency(savedCurr);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const modeRoutes = useMemo(() => ROUTES.filter((r) => r.mode === mode), [mode]);
  const activeRoute = useMemo(
    () => ROUTES.find((r) => r.id === routeId) || modeRoutes[0],
    [routeId, modeRoutes]
  );
  const modePartners = useMemo(() => PARTNERS.filter((p) => p.mode === mode), [mode]);

  const handleModeSwitch = (nextMode: TravelMode) => {
    setMode(nextMode);
    const first = ROUTES.find((r) => r.mode === nextMode);
    if (first) setRouteId(first.id);
  };

  const persistTrips = (next: ScheduledTrip[]) => {
    setTrips(next);
    try {
      window.localStorage.setItem(STORAGE_TRIPS, JSON.stringify(next));
    } catch {
      // Ignore storage restrictions
    }
  };

  const savePlannedTrip = () => {
    const newTrip: ScheduledTrip = {
      id: `ciq-trip-${Date.now()}`,
      routeId: activeRoute.id,
      routeLabel: activeRoute.label,
      mode: activeRoute.mode,
      departDate,
      returnDate,
      estCo2eKg: activeRoute.estCo2eKg,
      fareDisplay: formatMoney(activeRoute.baseEur, currency),
      status: "Planned",
    };
    persistTrips([newTrip, ...trips].slice(0, 8));
  };

  const toggleStatus = (id: string) => {
    persistTrips(
      trips.map((t) =>
        t.id === id
          ? { ...t, status: t.status === "Planned" ? "Ticketed via Partner" : "Planned" }
          : t
      )
    );
  };

  const removeTrip = (id: string) => {
    persistTrips(trips.filter((t) => t.id !== id));
  };

  const previewFare = formatMoney(activeRoute.baseEur, currency);
  const gcalUrl = buildGoogleCalendarUrl({
    routeLabel: activeRoute.label,
    departDate,
    returnDate,
    estCo2eKg: activeRoute.estCo2eKg,
    fareDisplay: previewFare,
  });

  return (
    <section className="ciq-card">
      <div className="ciq-header">
        <div className="ciq-header-row">
          <div>
            <div className="ciq-pills-row">
              <span className="ciq-pill-gold">★ Advance Trip Calendar &amp; Direct Ticketing</span>
              <span className="ciq-pill-glass">Zero-Custody Carrier Handoff · Offline .ics</span>
            </div>
            <h2 className="ciq-title">Schedule Flights &amp; Rail in Advance</h2>
            <p className="ciq-subtitle">
              Plan travel dates, sync offline .ics or Google Calendar reminders, preview trip emissions, and buy tickets directly from licensed airlines &amp; rail operators.
            </p>
          </div>
          <div className="ciq-stat-box">
            <div className="ciq-stat-label">Scheduled Trips</div>
            <div className="ciq-stat-value">{trips.length} on device</div>
          </div>
        </div>
      </div>

      <div className="ciq-body">
        {/* Mode + Currency Row */}
        <div className="ciq-currency-bar">
          <div className="ciq-tabs" style={{ marginBottom: 0 }} role="tablist" aria-label="Travel Booking Mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "FLIGHT"}
              onClick={() => handleModeSwitch("FLIGHT")}
              className={mode === "FLIGHT" ? "ciq-tab ciq-tab-active" : "ciq-tab"}
            >
              ★ Advance Flights (ACC / UK / EU)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "RAIL"}
              onClick={() => handleModeSwitch("RAIL")}
              className={mode === "RAIL" ? "ciq-tab ciq-tab-active" : "ciq-tab"}
            >
              Advance Rail (Eurostar / VR / GRDA)
            </button>
          </div>

          <div className="ciq-currency-pills" role="group" aria-label="Booking currency">
            {(["EUR", "GBP", "GHS"] as CurrencyCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  setCurrency(code);
                  try {
                    window.localStorage.setItem(STORAGE_CURRENCY, code);
                  } catch {
                    // Ignore storage restrictions
                  }
                }}
                className={currency === code ? "ciq-curr-btn ciq-curr-btn-active" : "ciq-curr-btn"}
              >
                <CurrencyBadge code={code} size={18} />
                <span>{code}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Date & Route Selector */}
        <div className="ciq-form-grid">
          <div className="ciq-field">
            <label htmlFor="ciq-route-select" className="ciq-label">Corridor Route</label>
            <select
              id="ciq-route-select"
              className="ciq-select"
              value={activeRoute.id}
              onChange={(e) => setRouteId(e.target.value)}
            >
              {modeRoutes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div className="ciq-field">
            <label htmlFor="ciq-depart-date" className="ciq-label">Departure Date</label>
            <input
              id="ciq-depart-date"
              type="date"
              className="ciq-input"
              value={departDate}
              onChange={(e) => setDepartDate(e.target.value)}
            />
          </div>

          <div className="ciq-field">
            <label htmlFor="ciq-return-date" className="ciq-label">Return Date (Optional)</label>
            <input
              id="ciq-return-date"
              type="date"
              className="ciq-input"
              value={returnDate}
              min={departDate}
              onChange={(e) => setReturnDate(e.target.value)}
            />
          </div>
        </div>

        {/* Live Fare & Carbon Estimate Tiles */}
        <div className="ciq-grid-3">
          <div className="ciq-tile">
            <div className="ciq-kicker">Reference Advance Fare</div>
            <div className="ciq-value-lg">{previewFare}</div>
            <div className="ciq-note">Paid directly on carrier checkout (zero CarbonIQ custody)</div>
          </div>
          <div className="ciq-tile">
            <div className="ciq-kicker">Distance &amp; Est. Footprint</div>
            <div className="ciq-value-lg">{activeRoute.estCo2eKg.toFixed(1)} kg CO2e</div>
            <div className="ciq-value-sub">{activeRoute.distanceKm.toLocaleString()} km one-way leg</div>
          </div>
          <div className="ciq-tile ciq-tile-cbam">
            <div className="ciq-kicker">Ledger &amp; Legal Boundary</div>
            <div className="ciq-value-lg">Personal Travel Ledger</div>
            <div className="ciq-note">Isolated from EU CBAM metals; carrier issues official ticket.</div>
          </div>
        </div>

        {/* Calendar Save & Export Actions */}
        <div className="ciq-action-row">
          <button
            type="button"
            className="ciq-btn-primary"
            style={{ width: "auto", flex: "1 1 180px" }}
            onClick={savePlannedTrip}
          >
            + Save to Trip Calendar
          </button>
          <button
            type="button"
            className="ciq-btn-outline"
            style={{ flex: "1 1 180px" }}
            onClick={() =>
              downloadIcsFile({
                id: `preview-${activeRoute.id}-${departDate}`,
                routeLabel: activeRoute.label,
                departDate,
                returnDate,
                estCo2eKg: activeRoute.estCo2eKg,
                fareDisplay: previewFare,
              })
            }
          >
            Download .ics Calendar File
          </button>
          <a
            href={gcalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ciq-btn-outline"
            style={{ flex: "1 1 180px" }}
          >
            Add to Google Calendar ↗
          </a>
        </div>

        {/* Direct Operator Ticketing Launchers */}
        <div className="ciq-brand-dock">
          <div className="ciq-kicker" style={{ color: "#003399" }}>
            Buy Ticket Directly from Licensed {mode === "FLIGHT" ? "Airlines & Flight Search" : "Rail Operators"}
          </div>
          <div className="ciq-carrier-grid">
            {modePartners.map((partner) => (
              <a
                key={partner.id}
                href={partner.buildUrl(activeRoute, departDate)}
                target="_blank"
                rel="noopener noreferrer"
                className="ciq-brand-card"
              >
                <CarrierMark text={partner.badgeText} bg={partner.bg} fg={partner.fg} />
                <div>
                  <div className="ciq-brand-name">{partner.name}</div>
                  <div className="ciq-brand-sub">{partner.role}</div>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Saved Local Trip Calendar Agenda */}
        {trips.length > 0 && (
          <div className="ciq-brand-dock">
            <div className="ciq-kicker" style={{ color: "#003399" }}>
              Your Upcoming Scheduled Trips (Stored Locally on Device)
            </div>
            <div className="ciq-agenda-list">
              {trips.map((trip) => (
                <div key={trip.id} className="ciq-agenda-item">
                  <div>
                    <div className="ciq-batch-top" style={{ justifyContent: "flex-start" }}>
                      <span className={trip.status === "Ticketed via Partner" ? "ciq-badge-locked" : "ciq-badge-pending"}>
                        {trip.status}
                      </span>
                      <span className="ciq-mono-id">
                        {trip.departDate}{trip.returnDate ? ` → ${trip.returnDate}` : ""}
                      </span>
                    </div>
                    <div className="ciq-batch-title" style={{ marginTop: 6 }}>{trip.routeLabel}</div>
                    <div className="ciq-note">
                      {trip.fareDisplay} · Est. {trip.estCo2eKg.toFixed(1)} kg CO2e
                    </div>
                  </div>
                  <div className="ciq-agenda-actions">
                    <button type="button" className="ciq-mini-btn" onClick={() => toggleStatus(trip.id)}>
                      {trip.status === "Planned" ? "Mark Ticketed" : "Mark Planned"}
                    </button>
                    <button type="button" className="ciq-mini-btn" onClick={() => downloadIcsFile(trip)}>
                      .ics
                    </button>
                    <button type="button" className="ciq-mini-btn" onClick={() => removeTrip(trip.id)}>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
`;
fs.writeFileSync(path.join(compDir, "AdvanceBookingCalendar.tsx"), bookingTsx, "utf8");
console.log("Created src/components/AdvanceBookingCalendar.tsx");

// 3. Mount AdvanceBookingCalendar into src/app/layout.tsx inside .ciq-shell (idempotent)
const layoutPath = path.join(appDir, "layout.tsx");
if (fs.existsSync(layoutPath)) {
  let layout = fs.readFileSync(layoutPath, "utf8");
  if (!layout.includes("AdvanceBookingCalendar")) {
    const importLines = [...layout.matchAll(/^import .*;?\r?\n/gm)];
    const importStmt = 'import AdvanceBookingCalendar from "@/components/AdvanceBookingCalendar";\n';
    if (importLines.length > 0) {
      const last = importLines[importLines.length - 1];
      const idx = last.index + last[0].length;
      layout = layout.slice(0, idx) + importStmt + layout.slice(idx);
    } else {
      layout = importStmt + layout;
    }

    if (layout.includes("<GlobalCorridorPortability />")) {
      layout = layout.replace(
        "<GlobalCorridorPortability />",
        "<GlobalCorridorPortability />\n          <AdvanceBookingCalendar />"
      );
    } else if (layout.includes("<EuCbamProvenancePanel />")) {
      layout = layout.replace(
        "<EuCbamProvenancePanel />",
        "<AdvanceBookingCalendar />\n          <EuCbamProvenancePanel />"
      );
    }

    fs.writeFileSync(layoutPath, layout, "utf8");
    console.log("Mounted AdvanceBookingCalendar inside .ciq-shell in src/app/layout.tsx.");
  }
}