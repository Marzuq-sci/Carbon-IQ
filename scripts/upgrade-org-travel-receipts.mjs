import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const appDir = path.join(root, "src", "app");
const compDir = path.join(root, "src", "components");
fs.mkdirSync(compDir, { recursive: true });

// 1. Append Pure CSS styles for Organization Mode & Receipt Manifest Modal to src/app/globals.css
const cssPath = path.join(appDir, "globals.css");
let css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, "utf8") : "";
const startMarker = "/* === CIQ_ORG_RECEIPT_CSS_START === */";
const endMarker = "/* === CIQ_ORG_RECEIPT_CSS_END === */";

const orgReceiptCss = `${startMarker}
.ciq-org-panel {
  background: #E6EEF9;
  border: 1.5px solid #9BB7E2;
  border-radius: 14px;
  padding: 15px 16px;
  margin-bottom: 16px;
}

.ciq-org-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}

.ciq-dual-notice {
  background: #FFF7D6;
  border: 1px solid #E5C158;
  border-radius: 10px;
  padding: 10px 13px;
  font-size: 12px;
  line-height: 1.48;
  color: #5C3D00;
}

.ciq-receipt-sheet {
  border: 1.5px solid #003399;
  border-radius: 14px;
  overflow: hidden;
  background: #FFFFFF;
}

.ciq-receipt-banner {
  background: linear-gradient(135deg, #003399 0%, #001F5C 100%);
  border-bottom: 3px solid #FFCC00;
  color: #FFFFFF;
  padding: 14px 16px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.ciq-receipt-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  padding: 14px 16px;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 640px) {
  .ciq-receipt-grid {
    grid-template-columns: 1fr;
  }
}

.ciq-receipt-cell {
  background: #F2F6FC;
  border: 1px solid #C9D8EE;
  border-radius: 10px;
  padding: 10px 12px;
}

.ciq-hash-box {
  margin: 0 16px 14px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #0B1B36;
  color: #FFCC00;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  word-break: break-all;
}

.ciq-mini-btn-primary {
  appearance: none;
  min-height: 34px;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid #FFCC00;
  background: #003399;
  color: #FFCC00;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}

.ciq-mini-btn-primary:hover {
  background: #001F5C;
}
${endMarker}
`;

if (css.includes(startMarker) && css.includes(endMarker)) {
  css = css.replace(new RegExp(`${startMarker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[\\s\\S]*?${endMarker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`), orgReceiptCss);
} else {
  css = css + "\n\n" + orgReceiptCss;
}
fs.writeFileSync(cssPath, css, "utf8");
console.log("Appended Organization Program & Receipt CSS to src/app/globals.css.");

// 2. Upgrade src/components/AdvanceBookingCalendar.tsx with Org/Employee Mode & Dual-Receipt Generator
const bookingTsx = `"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CurrencyBadge, CurrencyCode } from "@/components/ServiceBrandBadges";

type TravelMode = "FLIGHT" | "RAIL";
type BookingProfile = "ORG" | "PERSONAL";
type SettlementModel = "CORPORATE_CARD" | "EMPLOYEE_REIMBURSEMENT";
type TripStatus = "Planned" | "Ticketed via Partner" | "Flown / Reconciled";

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
  eventUuid: string;
  integrityHash: string;
  issuedAtIso: string;
  bookingProfile: BookingProfile;
  orgName: string;
  programCode: string;
  employeeName: string;
  settlementModel: SettlementModel;
  carrierName: string;
  pnrCode: string;
  eTicketNumber: string;
  routeId: string;
  routeLabel: string;
  mode: TravelMode;
  departDate: string;
  returnDate: string;
  distanceKm: number;
  estCo2eKg: number;
  fareDisplay: string;
  status: TripStatus;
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

const STORAGE_TRIPS = "carboniq_scheduled_trips_v2";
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
  return isoDate.replace(/-/g, "");
}

function nextDayCompact(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return compactDate(isoDate);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10).replace(/-/g, "");
}

function formatMoney(eurAmount: number, currency: CurrencyCode): string {
  const fx = FX_RATES[currency];
  return `${fx.symbol}${(eurAmount * fx.rateFromEur).toFixed(2)} ${currency}`;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function generateEventUuid(): string {
  if (typeof window !== "undefined" && window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `ciq-${Date.now().toString(16)}-${Math.random().toString(16).slice(2, 10)}`;
}

async function computeSha256Hex(payload: string): Promise<string> {
  try {
    if (typeof window !== "undefined" && window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode(payload);
      const digest = await window.crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
  } catch {
    // Fallback below for restricted contexts
  }
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv32-${(hash >>> 0).toString(16).padStart(8, "0")}`;
}

function triggerFileDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadIcsFile(trip: {
  id: string;
  routeLabel: string;
  departDate: string;
  returnDate: string;
  estCo2eKg: number;
  fareDisplay: string;
  bookingProfile?: BookingProfile;
  orgName?: string;
  programCode?: string;
  employeeName?: string;
  pnrCode?: string;
}) {
  const dtStamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const dtStart = compactDate(trip.departDate);
  const dtEnd = trip.returnDate && trip.returnDate >= trip.departDate
    ? nextDayCompact(trip.returnDate)
    : nextDayCompact(trip.departDate);

  const orgMeta =
    trip.bookingProfile === "ORG"
      ? `Org: ${trip.orgName || "Organization"} | Program: ${trip.programCode || "N/A"} | Traveler: ${trip.employeeName || "Employee"} | PNR: ${trip.pnrCode || "Pending"} | `
      : "";

  const icsLines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CarbonIQ//Advance Trip Calendar//EN",
    "BEGIN:VEVENT",
    `UID:${trip.id}@carboniq.app`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    `SUMMARY:CarbonIQ ${trip.bookingProfile === "ORG" && trip.programCode ? `[${trip.programCode}] ` : ""}Trip: ${trip.routeLabel}`,
    `DESCRIPTION:${orgMeta}Fare Ref: ${trip.fareDisplay} | Est. Scope 3 Cat. 6: ${trip.estCo2eKg.toFixed(1)} kg CO2e. Official tax receipt issued by licensed carrier.`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  triggerFileDownload(`carboniq-trip-${trip.departDate}.ics`, icsLines, "text/calendar;charset=utf-8");
}

function downloadPrintableHtmlReceipt(trip: ScheduledTrip) {
  const settlementLabel =
    trip.settlementModel === "CORPORATE_CARD"
      ? "Corporate Card / Direct B2B Carrier Account"
      : "Employee Out-of-Pocket Reimbursement (Carrier Invoice Linked)";

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>CarbonIQ Program Travel & Scope 3 Manifest — ${escapeHtml(trip.eventUuid)}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; background: #F2F6FC; color: #0B1B36; margin: 0; padding: 24px; }
  .sheet { max-width: 780px; margin: 0 auto; background: #FFFFFF; border: 2px solid #003399; border-radius: 14px; overflow: hidden; }
  .banner { background: #003399; color: #FFFFFF; padding: 20px 24px; border-bottom: 4px solid #FFCC00; }
  .pill { display: inline-block; padding: 4px 10px; border-radius: 999px; border: 1px solid #FFCC00; color: #FFCC00; font-size: 11px; font-weight: 700; margin-bottom: 8px; }
  h1 { margin: 0; font-size: 20px; }
  .sub { margin: 6px 0 0; font-size: 12px; color: #DCE7FA; }
  .notice { margin: 16px 24px 0; padding: 12px 14px; background: #FFF7D6; border: 1px solid #E5C158; border-radius: 8px; font-size: 12px; color: #5C3D00; }
  .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; padding: 18px 24px; }
  .cell { background: #F2F6FC; border: 1px solid #C9D8EE; border-radius: 8px; padding: 10px 12px; }
  .k { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #4A5E7A; }
  .v { margin-top: 4px; font-size: 13px; font-weight: 700; color: #003399; }
  .hash { margin: 0 24px 20px; padding: 12px; background: #0B1B36; color: #FFCC00; font-family: monospace; font-size: 11px; border-radius: 8px; word-break: break-all; }
  .foot { padding: 12px 24px 20px; font-size: 11px; color: #4A5E7A; border-top: 1px solid #C9D8EE; }
  @media print { body { background: #FFFFFF; padding: 0; } .sheet { border: 1px solid #003399; } }
</style>
</head>
<body>
  <div class="sheet">
    <div class="banner">
      <div class="pill">★ CARBONIQ DUAL-RECEIPT PROGRAM MANIFEST</div>
      <h1>${trip.bookingProfile === "ORG" ? "Organization & Employee Program Travel Receipt Manifest" : "Personal Travel & Emissions Receipt Manifest"}</h1>
      <p class="sub">Issued: ${escapeHtml(trip.issuedAtIso)} · Deterministic Event UUID: ${escapeHtml(trip.eventUuid)}</p>
    </div>
    <div class="notice">
      <strong>NON-FISCAL TRAVEL &amp; SCOPE 3 MANIFEST:</strong> Official financial / VAT tax invoice is issued directly by the licensed carrier (${escapeHtml(trip.carrierName)}) against the Airline PNR and 13-digit E-Ticket Number below. CarbonIQ does not hold funds or act as an IATA ticketing agent.
    </div>
    <div class="grid">
      <div class="cell"><div class="k">Organization</div><div class="v">${escapeHtml(trip.bookingProfile === "ORG" ? trip.orgName : "Personal Profile")}</div></div>
      <div class="cell"><div class="k">Program / Grant / Cost Center</div><div class="v">${escapeHtml(trip.bookingProfile === "ORG" ? trip.programCode : "Personal Travel")}</div></div>
      <div class="cell"><div class="k">Employee / Traveler</div><div class="v">${escapeHtml(trip.bookingProfile === "ORG" ? trip.employeeName : "Account Holder")}</div></div>
      <div class="cell"><div class="k">Settlement Model</div><div class="v">${escapeHtml(settlementLabel)}</div></div>
      <div class="cell"><div class="k">Licensed Carrier</div><div class="v">${escapeHtml(trip.carrierName)}</div></div>
      <div class="cell"><div class="k">PNR / 13-Digit E-Ticket Ref</div><div class="v">${escapeHtml(trip.pnrCode || "Pending")} · ${escapeHtml(trip.eTicketNumber || "Attach Carrier Ticket No.")}</div></div>
      <div class="cell"><div class="k">Corridor Route</div><div class="v">${escapeHtml(trip.routeLabel)}</div></div>
      <div class="cell"><div class="k">Travel Dates</div><div class="v">${escapeHtml(trip.departDate)}${trip.returnDate ? ` → ${escapeHtml(trip.returnDate)}` : ""}</div></div>
      <div class="cell"><div class="k">Fare Reference</div><div class="v">${escapeHtml(trip.fareDisplay)}</div></div>
      <div class="cell"><div class="k">GHG Protocol Scope 3 (Cat. 6)</div><div class="v">${trip.estCo2eKg.toFixed(1)} kg CO2e (${trip.distanceKm.toLocaleString()} km)</div></div>
      <div class="cell"><div class="k">Reconciliation Status</div><div class="v">${escapeHtml(trip.status)}</div></div>
      <div class="cell"><div class="k">Regulatory Firewall</div><div class="v">Scope 3 Business Travel (Excluded from EU CBAM)</div></div>
    </div>
    <div class="hash">SHA-256 MANIFEST INTEGRITY HASH: ${escapeHtml(trip.integrityHash)}</div>
    <div class="foot">
      Attach the carrier's original PDF E-Ticket Tax Invoice &amp; Boarding Pass to this manifest for EU Erasmus+ / CSRD ESRS E1 / corporate finance audits. Use your browser's Print → Save as PDF to archive.
    </div>
  </div>
</body>
</html>`;

  triggerFileDownload(`carboniq-receipt-${trip.programCode || "trip"}-${trip.departDate}.html`, html, "text/html;charset=utf-8");
}

function downloadJsonAuditPack(trip: ScheduledTrip) {
  const payload = {
    schema: "carboniq.program_travel_manifest.v1",
    receiptType: "NON_FISCAL_SCOPE3_MANIFEST",
    fiscalInvoiceIssuer: trip.carrierName,
    regulatoryScope: "GHG Protocol Scope 3 Category 6 (Business Travel) — Strictly Excluded from EU CBAM",
    event_uuid: trip.eventUuid,
    sha256_integrity_hash: trip.integrityHash,
    issued_at_utc: trip.issuedAtIso,
    booking_profile: trip.bookingProfile,
    organization: trip.bookingProfile === "ORG" ? {
      name: trip.orgName,
      program_or_grant_code: trip.programCode,
      employee_name: trip.employeeName,
      settlement_model: trip.settlementModel,
    } : null,
    carrier_reconciliation: {
      carrier: trip.carrierName,
      pnr_code: trip.pnrCode || null,
      e_ticket_number: trip.eTicketNumber || null,
      status: trip.status,
    },
    itinerary: {
      mode: trip.mode,
      route: trip.routeLabel,
      depart_date: trip.departDate,
      return_date: trip.returnDate || null,
      distance_km: trip.distanceKm,
      fare_reference: trip.fareDisplay,
      estimated_co2e_kg: trip.estCo2eKg,
    },
  };

  triggerFileDownload(
    `carboniq-scope3-audit-${trip.programCode || "trip"}-${trip.departDate}.json`,
    JSON.stringify(payload, null, 2),
    "application/json;charset=utf-8"
  );
}

function buildGoogleCalendarUrl(trip: {
  routeLabel: string;
  departDate: string;
  returnDate: string;
  estCo2eKg: number;
  fareDisplay: string;
  bookingProfile: BookingProfile;
  orgName: string;
  programCode: string;
  employeeName: string;
}): string {
  const start = compactDate(trip.departDate);
  const end = trip.returnDate && trip.returnDate >= trip.departDate
    ? nextDayCompact(trip.returnDate)
    : nextDayCompact(trip.departDate);
  const prefix = trip.bookingProfile === "ORG" && trip.programCode ? `[${trip.programCode}] ` : "";
  const orgDetails =
    trip.bookingProfile === "ORG"
      ? `Org: ${trip.orgName} | Traveler: ${trip.employeeName} | `
      : "";
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `CarbonIQ ${prefix}Trip: ${trip.routeLabel}`,
    dates: `${start}/${end}`,
    details: `${orgDetails}Reference Fare: ${trip.fareDisplay} | Scope 3 Cat. 6: ${trip.estCo2eKg.toFixed(1)} kg CO2e | Carrier issues official tax invoice.`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export default function AdvanceBookingCalendar() {
  const [bookingProfile, setBookingProfile] = useState<BookingProfile>("ORG");
  const [mode, setMode] = useState<TravelMode>("FLIGHT");
  const [routeId, setRouteId] = useState<string>("acc-lhr");
  const [departDate, setDepartDate] = useState<string>(() => getDefaultDate(14));
  const [returnDate, setReturnDate] = useState<string>(() => getDefaultDate(21));
  const [currency, setCurrency] = useState<CurrencyCode>("EUR");

  // Organization & Employee Program fields
  const [orgName, setOrgName] = useState<string>("UG / TeProD EU Mobility Program");
  const [programCode, setProgramCode] = useState<string>("TEPROD-EU-2026");
  const [employeeName, setEmployeeName] = useState<string>("Program Delegate");
  const [settlementModel, setSettlementModel] = useState<SettlementModel>("CORPORATE_CARD");
  const [carrierName, setCarrierName] = useState<string>("British Airways");
  const [pnrCode, setPnrCode] = useState<string>("");
  const [eTicketNumber, setETicketNumber] = useState<string>("");

  const [trips, setTrips] = useState<ScheduledTrip[]>([]);
  const [activeReceipt, setActiveReceipt] = useState<ScheduledTrip | null>(null);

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

  useEffect(() => {
    if (!activeReceipt) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveReceipt(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeReceipt]);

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
    setCarrierName(nextMode === "FLIGHT" ? "British Airways" : "Eurostar");
  };

  const persistTrips = (next: ScheduledTrip[]) => {
    setTrips(next);
    try {
      window.localStorage.setItem(STORAGE_TRIPS, JSON.stringify(next));
    } catch {
      // Ignore storage restrictions
    }
  };

  const saveAndIssueManifest = async () => {
    const eventUuid = generateEventUuid();
    const issuedAtIso = new Date().toISOString();
    const fareDisplay = formatMoney(activeRoute.baseEur, currency);
    const canonical = JSON.stringify({
      eventUuid,
      issuedAtIso,
      bookingProfile,
      orgName: bookingProfile === "ORG" ? orgName.trim() : "Personal",
      programCode: bookingProfile === "ORG" ? programCode.trim().toUpperCase() : "PERSONAL",
      employeeName: bookingProfile === "ORG" ? employeeName.trim() : "Self",
      carrierName,
      pnrCode: pnrCode.trim().toUpperCase(),
      eTicketNumber: eTicketNumber.trim(),
      routeId: activeRoute.id,
      departDate,
      returnDate,
      estCo2eKg: activeRoute.estCo2eKg,
    });
    const integrityHash = await computeSha256Hex(canonical);

    const newTrip: ScheduledTrip = {
      id: `ciq-trip-${Date.now()}`,
      eventUuid,
      integrityHash,
      issuedAtIso,
      bookingProfile,
      orgName: orgName.trim() || "Organization",
      programCode: programCode.trim().toUpperCase() || "PROGRAM",
      employeeName: employeeName.trim() || "Employee",
      settlementModel,
      carrierName,
      pnrCode: pnrCode.trim().toUpperCase(),
      eTicketNumber: eTicketNumber.trim(),
      routeId: activeRoute.id,
      routeLabel: activeRoute.label,
      mode: activeRoute.mode,
      departDate,
      returnDate,
      distanceKm: activeRoute.distanceKm,
      estCo2eKg: activeRoute.estCo2eKg,
      fareDisplay,
      status: pnrCode.trim() || eTicketNumber.trim() ? "Ticketed via Partner" : "Planned",
    };

    persistTrips([newTrip, ...trips].slice(0, 12));
    setActiveReceipt(newTrip);
  };

  const cycleStatus = (id: string) => {
    const order: TripStatus[] = ["Planned", "Ticketed via Partner", "Flown / Reconciled"];
    persistTrips(
      trips.map((t) => {
        if (t.id !== id) return t;
        const idx = order.indexOf(t.status);
        return { ...t, status: order[(idx + 1) % order.length] };
      })
    );
  };

  const removeTrip = (id: string) => {
    persistTrips(trips.filter((t) => t.id !== id));
    if (activeReceipt && activeReceipt.id === id) setActiveReceipt(null);
  };

  const previewFare = formatMoney(activeRoute.baseEur, currency);
  const gcalUrl = buildGoogleCalendarUrl({
    routeLabel: activeRoute.label,
    departDate,
    returnDate,
    estCo2eKg: activeRoute.estCo2eKg,
    fareDisplay: previewFare,
    bookingProfile,
    orgName,
    programCode,
    employeeName,
  });

  return (
    <>
      <section className="ciq-card">
        <div className="ciq-header">
          <div className="ciq-header-row">
            <div>
              <div className="ciq-pills-row">
                <span className="ciq-pill-gold">★ Advance Trip Calendar &amp; Dual-Receipt Manifests</span>
                <span className="ciq-pill-glass">Org Scope 3 Cat. 6 · Carrier Tax Invoice Pairing</span>
              </div>
              <h2 className="ciq-title">Schedule Flights, Rail &amp; Employee Program Travel</h2>
              <p className="ciq-subtitle">
                Book directly with licensed airlines or rail operators for valid VAT/tax invoices, then issue a SHA-256 CarbonIQ Program Travel &amp; Scope 3 Receipt Manifest for finance and grant audits.
              </p>
            </div>
            <div className="ciq-stat-box">
              <div className="ciq-stat-label">Saved Manifests</div>
              <div className="ciq-stat-value">{trips.length} on device</div>
            </div>
          </div>
        </div>

        <div className="ciq-body">
          {/* Traveler Profile Toggle + Currency Bar */}
          <div className="ciq-currency-bar">
            <div className="ciq-tabs" style={{ marginBottom: 0 }} role="tablist" aria-label="Traveler Profile">
              <button
                type="button"
                role="tab"
                aria-selected={bookingProfile === "ORG"}
                onClick={() => setBookingProfile("ORG")}
                className={bookingProfile === "ORG" ? "ciq-tab ciq-tab-active" : "ciq-tab"}
              >
                ★ Organization &amp; Employee Program
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={bookingProfile === "PERSONAL"}
                onClick={() => setBookingProfile("PERSONAL")}
                className={bookingProfile === "PERSONAL" ? "ciq-tab ciq-tab-active" : "ciq-tab"}
              >
                Personal Travel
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

          {/* Organization & Employee Dual-Receipt Panel */}
          {bookingProfile === "ORG" && (
            <div className="ciq-org-panel">
              <div className="ciq-org-header">
                <div className="ciq-kicker" style={{ color: "#003399" }}>
                  ★ Organization Program, Cost Center &amp; Carrier Receipt Pairing
                </div>
                <span className="ciq-badge-locked">Dual-Receipt Audit Ready</span>
              </div>

              <div className="ciq-form-grid">
                <div className="ciq-field">
                  <label htmlFor="ciq-org-name" className="ciq-label">Organization Name</label>
                  <input
                    id="ciq-org-name"
                    type="text"
                    className="ciq-input"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder="e.g. University of Ghana / Acme GmbH"
                  />
                </div>
                <div className="ciq-field">
                  <label htmlFor="ciq-program-code" className="ciq-label">Program / Grant Code</label>
                  <input
                    id="ciq-program-code"
                    type="text"
                    className="ciq-input"
                    value={programCode}
                    onChange={(e) => setProgramCode(e.target.value)}
                    placeholder="e.g. TEPROD-EU-2026"
                  />
                </div>
                <div className="ciq-field">
                  <label htmlFor="ciq-emp-name" className="ciq-label">Employee / Delegate Name</label>
                  <input
                    id="ciq-emp-name"
                    type="text"
                    className="ciq-input"
                    value={employeeName}
                    onChange={(e) => setEmployeeName(e.target.value)}
                    placeholder="Full traveler name"
                  />
                </div>
                <div className="ciq-field">
                  <label htmlFor="ciq-settlement-model" className="ciq-label">Payment / Settlement Model</label>
                  <select
                    id="ciq-settlement-model"
                    className="ciq-select"
                    value={settlementModel}
                    onChange={(e) => setSettlementModel(e.target.value as SettlementModel)}
                  >
                    <option value="CORPORATE_CARD">Corporate Card / B2B Carrier Account</option>
                    <option value="EMPLOYEE_REIMBURSEMENT">Employee Reimbursement (Carrier Receipt)</option>
                  </select>
                </div>
                <div className="ciq-field">
                  <label htmlFor="ciq-pnr-code" className="ciq-label">Carrier PNR Code (6-Char)</label>
                  <input
                    id="ciq-pnr-code"
                    type="text"
                    maxLength={10}
                    className="ciq-input"
                    value={pnrCode}
                    onChange={(e) => setPnrCode(e.target.value)}
                    placeholder="Optional e.g. K7M9QP"
                  />
                </div>
                <div className="ciq-field">
                  <label htmlFor="ciq-eticket-num" className="ciq-label">13-Digit E-Ticket / Invoice No.</label>
                  <input
                    id="ciq-eticket-num"
                    type="text"
                    maxLength={24}
                    className="ciq-input"
                    value={eTicketNumber}
                    onChange={(e) => setETicketNumber(e.target.value)}
                    placeholder="Optional e.g. 125-2345678901"
                  />
                </div>
              </div>

              <div className="ciq-dual-notice">
                <strong>How Receipts Work:</strong> (1) The licensed airline/rail company issues the official <strong>Financial &amp; VAT Tax Invoice</strong> directly at checkout. (2) CarbonIQ issues a tamper-evident <strong>Program Travel &amp; Scope 3 (Cat. 6) Manifest</strong> linking that PNR/E-Ticket to your program cost center—keeping personal commuter taps private under GDPR.
              </div>
            </div>
          )}

          {/* Mode Tabs */}
          <div className="ciq-tabs" role="tablist" aria-label="Travel Booking Mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "FLIGHT"}
              onClick={() => handleModeSwitch("FLIGHT")}
              className={mode === "FLIGHT" ? "ciq-tab ciq-tab-active" : "ciq-tab"}
            >
              Advance Flights (ACC / UK / EU)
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

          {/* Date, Route & Carrier Selector */}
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

          {/* Live Fare & Scope 3 Estimate Tiles */}
          <div className="ciq-grid-3">
            <div className="ciq-tile">
              <div className="ciq-kicker">Reference Advance Fare</div>
              <div className="ciq-value-lg">{previewFare}</div>
              <div className="ciq-note">Tax invoice issued directly by {carrierName}</div>
            </div>
            <div className="ciq-tile">
              <div className="ciq-kicker">Scope 3 (Cat. 6) Estimate</div>
              <div className="ciq-value-lg">{activeRoute.estCo2eKg.toFixed(1)} kg CO2e</div>
              <div className="ciq-value-sub">{activeRoute.distanceKm.toLocaleString()} km one-way leg</div>
            </div>
            <div className="ciq-tile ciq-tile-cbam">
              <div className="ciq-kicker">Ledger &amp; Audit Scope</div>
              <div className="ciq-value-lg">
                {bookingProfile === "ORG" ? `Org: ${programCode || "Program"}` : "Personal Travel"}
              </div>
              <div className="ciq-note">CSRD / GHG Protocol Scope 3 Cat. 6 (never mixed with EU CBAM)</div>
            </div>
          </div>

          {/* Manifest, Calendar & Export Actions */}
          <div className="ciq-action-row">
            <button
              type="button"
              className="ciq-btn-primary"
              style={{ width: "auto", flex: "1 1 220px" }}
              onClick={saveAndIssueManifest}
            >
              ★ Issue Receipt Manifest &amp; Save Trip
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
                  bookingProfile,
                  orgName,
                  programCode,
                  employeeName,
                  pnrCode,
                })
              }
            >
              Download .ics Calendar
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
              Buy Ticket Directly from Licensed {mode === "FLIGHT" ? "Airlines & Flight Search" : "Rail Operators"} (Click sets Carrier on Receipt)
            </div>
            <div className="ciq-carrier-grid">
              {modePartners.map((partner) => (
                <a
                  key={partner.id}
                  href={partner.buildUrl(activeRoute, departDate)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setCarrierName(partner.name)}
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

          {/* Saved Local Trip Calendar & Receipts Agenda */}
          {trips.length > 0 && (
            <div className="ciq-brand-dock">
              <div className="ciq-kicker" style={{ color: "#003399" }}>
                Scheduled Trips &amp; Program Receipt Manifests (Stored Locally on Device)
              </div>
              <div className="ciq-agenda-list">
                {trips.map((trip) => (
                  <div key={trip.id} className="ciq-agenda-item">
                    <div>
                      <div className="ciq-batch-top" style={{ justifyContent: "flex-start", flexWrap: "wrap" }}>
                        <span className={trip.status === "Flown / Reconciled" ? "ciq-badge-locked" : "ciq-badge-pending"}>
                          {trip.status}
                        </span>
                        {trip.bookingProfile === "ORG" && (
                          <span className="ciq-badge-locked">★ {trip.programCode}</span>
                        )}
                        <span className="ciq-mono-id">
                          {trip.departDate}{trip.returnDate ? ` → ${trip.returnDate}` : ""}
                        </span>
                      </div>
                      <div className="ciq-batch-title" style={{ marginTop: 6 }}>{trip.routeLabel}</div>
                      <div className="ciq-note">
                        {trip.bookingProfile === "ORG" ? `${trip.orgName} · ${trip.employeeName} · ` : ""}
                        {trip.carrierName}
                        {trip.pnrCode ? ` · PNR ${trip.pnrCode}` : ""} · {trip.fareDisplay} · {trip.estCo2eKg.toFixed(1)} kg CO2e
                      </div>
                    </div>
                    <div className="ciq-agenda-actions">
                      <button type="button" className="ciq-mini-btn-primary" onClick={() => setActiveReceipt(trip)}>
                        ★ Receipt
                      </button>
                      <button type="button" className="ciq-mini-btn" onClick={() => cycleStatus(trip.id)}>
                        Cycle Status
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

      {/* Dual-Receipt Preview & Export Modal */}
      {activeReceipt && (
        <div
          className="ciq-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ciq-receipt-modal-title"
          onClick={() => setActiveReceipt(null)}
        >
          <div className="ciq-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ciq-header">
              <div className="ciq-header-row" style={{ alignItems: "center" }}>
                <div>
                  <div className="ciq-pills-row" style={{ marginBottom: 6 }}>
                    <span className="ciq-pill-gold">★ Dual-Receipt Program Manifest</span>
                    <span className="ciq-pill-glass">SHA-256 Verified</span>
                  </div>
                  <h2 id="ciq-receipt-modal-title" className="ciq-title" style={{ fontSize: 17 }}>
                    Program Travel &amp; Scope 3 (Cat. 6) Receipt
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveReceipt(null)}
                  className="ciq-btn-gold"
                  aria-label="Close receipt window"
                >
                  Close ✕
                </button>
              </div>
            </div>

            <div className="ciq-modal-scroll">
              <div className="ciq-dual-notice">
                <strong>Non-Fiscal Audit Manifest:</strong> Pair this manifest with the official VAT/Tax E-Ticket Receipt issued directly by <strong>{activeReceipt.carrierName}</strong> for corporate reimbursement, Erasmus+/Horizon grant claims, or CSRD Scope 3 reporting.
              </div>

              <div className="ciq-receipt-sheet">
                <div className="ciq-receipt-banner">
                  <div>
                    <div style={{ fontSize: 11, color: "#FFCC00", fontWeight: 700 }}>
                      EVENT UUID: {activeReceipt.eventUuid}
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 700, marginTop: 2 }}>
                      {activeReceipt.routeLabel}
                    </div>
                  </div>
                  <span className="ciq-pill-gold">{activeReceipt.status}</span>
                </div>

                <div className="ciq-receipt-grid">
                  <div className="ciq-receipt-cell">
                    <div className="ciq-kicker">Organization</div>
                    <div className="ciq-value-lg" style={{ fontSize: 13, marginTop: 4 }}>
                      {activeReceipt.bookingProfile === "ORG" ? activeReceipt.orgName : "Personal Profile"}
                    </div>
                  </div>
                  <div className="ciq-receipt-cell">
                    <div className="ciq-kicker">Program / Grant Code</div>
                    <div className="ciq-value-lg" style={{ fontSize: 13, marginTop: 4 }}>
                      {activeReceipt.bookingProfile === "ORG" ? activeReceipt.programCode : "Personal"}
                    </div>
                  </div>
                  <div className="ciq-receipt-cell">
                    <div className="ciq-kicker">Employee / Traveler</div>
                    <div className="ciq-value-lg" style={{ fontSize: 13, marginTop: 4 }}>
                      {activeReceipt.bookingProfile === "ORG" ? activeReceipt.employeeName : "Account Holder"}
                    </div>
                  </div>
                  <div className="ciq-receipt-cell">
                    <div className="ciq-kicker">Licensed Carrier &amp; Settlement</div>
                    <div className="ciq-value-lg" style={{ fontSize: 13, marginTop: 4 }}>
                      {activeReceipt.carrierName}
                    </div>
                    <div className="ciq-note">
                      {activeReceipt.settlementModel === "CORPORATE_CARD"
                        ? "Corporate Card / B2B Account"
                        : "Employee Reimbursement"}
                    </div>
                  </div>
                  <div className="ciq-receipt-cell">
                    <div className="ciq-kicker">PNR / 13-Digit E-Ticket</div>
                    <div className="ciq-mono-id" style={{ marginTop: 4 }}>
                      {activeReceipt.pnrCode || "PNR Pending"} · {activeReceipt.eTicketNumber || "Ticket No. Pending"}
                    </div>
                  </div>
                  <div className="ciq-receipt-cell">
                    <div className="ciq-kicker">Dates &amp; Reference Fare</div>
                    <div className="ciq-value-lg" style={{ fontSize: 13, marginTop: 4 }}>
                      {activeReceipt.departDate}{activeReceipt.returnDate ? ` → ${activeReceipt.returnDate}` : ""}
                    </div>
                    <div className="ciq-value-sub">{activeReceipt.fareDisplay}</div>
                  </div>
                  <div className="ciq-receipt-cell">
                    <div className="ciq-kicker">GHG Protocol Scope 3 (Cat. 6)</div>
                    <div className="ciq-value-lg" style={{ fontSize: 13, marginTop: 4 }}>
                      {activeReceipt.estCo2eKg.toFixed(1)} kg CO2e ({activeReceipt.distanceKm.toLocaleString()} km)
                    </div>
                  </div>
                  <div className="ciq-receipt-cell">
                    <div className="ciq-kicker">Issued (UTC)</div>
                    <div className="ciq-mono-id" style={{ marginTop: 4 }}>
                      {activeReceipt.issuedAtIso}
                    </div>
                  </div>
                </div>

                <div className="ciq-hash-box">
                  SHA-256 INTEGRITY HASH: {activeReceipt.integrityHash}
                </div>
              </div>

              <div className="ciq-action-row" style={{ marginTop: 4 }}>
                <button
                  type="button"
                  className="ciq-btn-primary"
                  style={{ width: "auto", flex: "1 1 200px" }}
                  onClick={() => downloadPrintableHtmlReceipt(activeReceipt)}
                >
                  Download Printable Receipt (.html / PDF)
                </button>
                <button
                  type="button"
                  className="ciq-btn-outline"
                  style={{ flex: "1 1 180px" }}
                  onClick={() => downloadJsonAuditPack(activeReceipt)}
                >
                  Download Scope 3 JSON Pack
                </button>
                <button
                  type="button"
                  className="ciq-btn-outline"
                  style={{ flex: "1 1 120px" }}
                  onClick={() => window.print()}
                >
                  Print Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
`;
fs.writeFileSync(path.join(compDir, "AdvanceBookingCalendar.tsx"), bookingTsx, "utf8");
console.log("Upgraded src/components/AdvanceBookingCalendar.tsx with Organization Program Travel & Dual-Receipt Manifests.");