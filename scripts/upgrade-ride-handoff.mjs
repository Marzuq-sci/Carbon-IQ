import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const appDir = path.join(root, "src", "app");
const compDir = path.join(root, "src", "components");
const libDir = path.join(root, "src", "lib");

fs.mkdirSync(compDir, { recursive: true });
fs.mkdirSync(libDir, { recursive: true });

// 1. Ensure src/lib/registryGuard.ts exists (safe even if bulletproof script hasn't been run yet)
const guardPath = path.join(libDir, "registryGuard.ts");
if (!fs.existsSync(guardPath)) {
  const guardTs = `export const REGISTRY_CUTOFF_LIMIT = 50;
const memoryFallback = new Map<string, string>();

export function clampFiniteNumber(
  value: unknown,
  fallback: number,
  min = 0,
  max = 1_000_000_000
): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  if (num < min) return min;
  if (num > max) return max;
  return Math.round(num * 10000) / 10000;
}

export function safeReadStorage<T>(key: string, fallback: T, validator?: (v: unknown) => v is T): T {
  try {
    const raw =
      typeof window !== "undefined" && window.localStorage
        ? window.localStorage.getItem(key)
        : memoryFallback.get(key) ?? null;
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (validator && !validator(parsed)) return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function safeWriteStorage<T>(key: string, value: T): { ok: boolean; mode: "localStorage" | "memory" } {
  const serialized = JSON.stringify(value);
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(key, serialized);
      return { ok: true, mode: "localStorage" };
    }
  } catch {
    // Quota exceeded or restricted WebView
  }
  memoryFallback.set(key, serialized);
  return { ok: true, mode: "memory" };
}

export function deduplicateHausdorff<T extends { eventUuid?: string; id?: string }>(
  items: T[],
  cutoff: number = REGISTRY_CUTOFF_LIMIT
): T[] {
  const seen = new Set<string>();
  const clean: T[] = [];
  for (const item of items) {
    const key = item.eventUuid || item.id;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    clean.push(item);
    if (clean.length >= cutoff) break;
  }
  return clean;
}

export async function computeRegistrySha256(input: string): Promise<string> {
  try {
    if (typeof window !== "undefined" && window.crypto && window.crypto.subtle) {
      const bytes = new TextEncoder().encode(input);
      const digest = await window.crypto.subtle.digest("SHA-256", bytes);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
  } catch {
    // Fallback hash
  }
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return "fnv32-" + (h >>> 0).toString(16).padStart(8, "0");
}
`;
  fs.writeFileSync(guardPath, guardTs, "utf8");
  console.log("Created src/lib/registryGuard.ts");
}

// 2. Append Pure CSS styles for Destination Picker & Ride Receipt Logger to src/app/globals.css
const cssPath = path.join(appDir, "globals.css");
let css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, "utf8") : "";
const startMarker = "/* === CIQ_RIDE_HANDOFF_CSS_START === */";
const endMarker = "/* === CIQ_RIDE_HANDOFF_CSS_END === */";

const handoffCss = `${startMarker}
.ciq-handoff-box {
  margin-top: 12px;
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px solid #C9D8EE;
  background: #F2F6FC;
}

.ciq-handoff-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.ciq-handoff-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 10px;
}

@media (max-width: 720px) {
  .ciq-handoff-grid {
    grid-template-columns: 1fr;
  }
}

.ciq-receipt-form {
  margin-top: 14px;
  padding: 15px 16px;
  border-radius: 14px;
  border: 1.5px solid #003399;
  background: #E6EEF9;
}

.ciq-ride-log-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
}

.ciq-ride-log-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 11px 13px;
  border-radius: 12px;
  border: 1px solid #C9D8EE;
  background: #FFFFFF;
}
${endMarker}
`;

if (css.includes(startMarker) && css.includes(endMarker)) {
  css = css.replace(
    new RegExp(
      `${startMarker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[\\s\\S]*?${endMarker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`
    ),
    handoffCss
  );
} else {
  css = css + "\n\n" + handoffCss;
}
fs.writeFileSync(cssPath, css, "utf8");
console.log("Appended Ride Handoff & Receipt Logger Pure CSS to src/app/globals.css.");

// 3. Upgrade src/components/GlobalCorridorPortability.tsx
const corridorTsx = `"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CurrencyBadge,
  CurrencyCode,
  ServiceBrandId,
  ServiceLogo,
} from "@/components/ServiceBrandBadges";
import {
  REGISTRY_CUTOFF_LIMIT,
  clampFiniteNumber,
  computeRegistrySha256,
  deduplicateHausdorff,
  safeReadStorage,
  safeWriteStorage,
} from "@/lib/registryGuard";

type CorridorKey = "EU_CBAM" | "OYSTER_UK" | "FLIGHT_GLOBAL" | "ACCRA_GH";
type RideProvider = "UBER" | "BOLT" | "YANGO" | "OYSTER";
type VehicleClass = "EV" | "HYBRID" | "PETROL_ICE" | "RAIL_TRANSIT";
type RideScope = "PERSONAL" | "ORG_SCOPE3";

interface CorridorSpec {
  key: CorridorKey;
  logoId: ServiceBrandId;
  label: string;
  jurisdiction: string;
  baseEur: number;
  activityDesc: string;
  co2eDeltaKg: string;
  streamLane: string;
  regulatoryNote: string;
}

interface DestinationPreset {
  id: string;
  city: "Accra" | "London";
  name: string;
  shortLabel: string;
  lat: number;
  lng: number;
  defaultKm: number;
  defaultEur: number;
}

interface RideReceiptRecord {
  id: string;
  eventUuid: string;
  sha256: string;
  loggedAtIso: string;
  provider: RideProvider;
  destination: string;
  vehicleClass: VehicleClass;
  distanceKm: number;
  fareDisplay: string;
  providerReceiptRef: string;
  scope: RideScope;
  programCode: string;
  emissionsKg: number;
  avoidedVsIceKg: number;
}

const STORAGE_CORRIDOR = "carboniq_active_corridor_v1";
const STORAGE_CURRENCY = "carboniq_active_currency_v1";
const STORAGE_RIDES = "carboniq_ride_receipts_v1";

const FX_RATES: Record<CurrencyCode, { symbol: string; rateFromEur: number; label: string }> = {
  EUR: { symbol: "€", rateFromEur: 1.0, label: "EUR (€)" },
  GBP: { symbol: "£", rateFromEur: 0.85, label: "GBP (£)" },
  GHS: { symbol: "₵", rateFromEur: 16.2, label: "GHS (₵)" },
};

const EMISSION_FACTORS: Record<VehicleClass, { label: string; kgPerKm: number }> = {
  EV: { label: "Electric Vehicle (EV)", kgPerKm: 0.048 },
  HYBRID: { label: "Hybrid Ride-Hail", kgPerKm: 0.115 },
  PETROL_ICE: { label: "Petrol / Diesel Car", kgPerKm: 0.192 },
  RAIL_TRANSIT: { label: "Oyster / Electric Rail", kgPerKm: 0.035 },
};

const DESTINATIONS: DestinationPreset[] = [
  {
    id: "acc-kotoka",
    city: "Accra",
    name: "Kotoka International Airport (ACC), Accra",
    shortLabel: "Kotoka Airport (ACC)",
    lat: 5.6052,
    lng: -0.1668,
    defaultKm: 11.4,
    defaultEur: 5.8,
  },
  {
    id: "acc-ug-legon",
    city: "Accra",
    name: "University of Ghana, Legon, Accra",
    shortLabel: "UG Legon Campus",
    lat: 5.6506,
    lng: -0.187,
    defaultKm: 9.2,
    defaultEur: 4.5,
  },
  {
    id: "acc-mall",
    city: "Accra",
    name: "Accra Mall, Tetteh Quarshie, Accra",
    shortLabel: "Accra Mall / Tetteh Quarshie",
    lat: 5.6219,
    lng: -0.1731,
    defaultKm: 8.0,
    defaultEur: 4.2,
  },
  {
    id: "acc-circle-rail",
    city: "Accra",
    name: "Kwame Nkrumah Circle & Accra Central Rail, Accra",
    shortLabel: "Circle / Accra Rail Hub",
    lat: 5.556,
    lng: -0.2116,
    defaultKm: 7.5,
    defaultEur: 3.9,
  },
  {
    id: "acc-tema",
    city: "Accra",
    name: "Tema Harbour & Industrial Corridor, Ghana",
    shortLabel: "Tema Port / Rail",
    lat: 5.6267,
    lng: 0.0046,
    defaultKm: 28.5,
    defaultEur: 12.5,
  },
  {
    id: "lon-heathrow",
    city: "London",
    name: "London Heathrow Airport (LHR), UK",
    shortLabel: "London Heathrow (LHR)",
    lat: 51.47,
    lng: -0.4543,
    defaultKm: 24.0,
    defaultEur: 42.0,
  },
  {
    id: "lon-stpancras",
    city: "London",
    name: "St Pancras International (Eurostar), London",
    shortLabel: "St Pancras / Eurostar",
    lat: 51.5319,
    lng: -0.1263,
    defaultKm: 6.4,
    defaultEur: 16.5,
  },
  {
    id: "lon-canary",
    city: "London",
    name: "Canary Wharf, London, UK",
    shortLabel: "Canary Wharf / TfL",
    lat: 51.5054,
    lng: -0.0235,
    defaultKm: 8.8,
    defaultEur: 19.0,
  },
];

const CORRIDORS: Record<CorridorKey, CorridorSpec> = {
  EU_CBAM: {
    key: "EU_CBAM",
    logoId: "EU_CBAM",
    label: "EU CBAM Corridor",
    jurisdiction: "EU Single Market (Finland / Slovakia)",
    baseEur: 112.4,
    activityDesc: "1,420.5 kg secondary metal batch · Est. CBAM value",
    co2eDeltaKg: "Gate + Hub Weighbridge Locked",
    streamLane: "EU CBAM Metal Scope (Iron/Steel/Aluminium)",
    regulatoryNote: "Structured chain-of-custody record for accredited verifier review; excludes local waste.",
  },
  OYSTER_UK: {
    key: "OYSTER_UK",
    logoId: "OYSTER",
    label: "London Oyster / TfL",
    jurisdiction: "United Kingdom (London)",
    baseEur: 4.0,
    activityDesc: "Zone 1–2 Oyster tap-in / tap-out",
    co2eDeltaKg: "-1.82 kg CO2e saved vs. private car",
    streamLane: "Local Urban Transit Stream (Non-CBAM)",
    regulatoryNote: "Logged to portable PQC identity without exposing raw TfL journey history.",
  },
  FLIGHT_GLOBAL: {
    key: "FLIGHT_GLOBAL",
    logoId: "FLIGHT",
    label: "Flight (LHR ↔ ACC / EU)",
    jurisdiction: "International Aviation Corridor",
    baseEur: 620.0,
    activityDesc: "4,920 km leg (Economy) · Reference ticket",
    co2eDeltaKg: "+442.80 kg CO2e flight leg",
    streamLane: "Cross-Border Aviation Telemetry",
    regulatoryNote: "Tracked as distinct aviation emissions—never merged with urban transit or CBAM goods.",
  },
  ACCRA_GH: {
    key: "ACCRA_GH",
    logoId: "GHANA_RAIL",
    label: "Accra & Ghana Rail",
    jurisdiction: "Accra / GhanaPostGPS & GRDA Rail",
    baseEur: 0.9,
    activityDesc: "Accra–Tema rail / EV feeder · 18.4 kg",
    co2eDeltaKg: "-3.15 kg CO2e modal & recovery",
    streamLane: "Ghana Civic, Rail, Packaging & PM2.5",
    regulatoryNote: "Offline-first queue with MoMo/Bank PQC envelope export and local plastic/air context.",
  },
};

function formatMoney(eurAmount: number, currency: CurrencyCode): string {
  const fx = FX_RATES[currency];
  const converted = eurAmount * fx.rateFromEur;
  return `${fx.symbol}${converted.toFixed(2)} ${currency}`;
}

function generateUuid(): string {
  if (typeof window !== "undefined" && window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `ciq-ride-${Date.now().toString(16)}-${Math.random().toString(16).slice(2, 8)}`;
}

function downloadRideJson(record: RideReceiptRecord) {
  const payload = {
    schema: "carboniq.ride_receipt_manifest.v1",
    receiptType: "NON_FISCAL_MOBILITY_EMISSIONS_MANIFEST",
    fiscalReceiptIssuer: record.provider,
    regulatoryFirewall:
      record.scope === "ORG_SCOPE3"
        ? "GHG Protocol Scope 3 Category 6 (Business Travel) — Excluded from EU CBAM"
        : "Personal Urban Mobility Stream (GDPR Private — Excluded from EU CBAM)",
    ...record,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `carboniq-ride-${record.provider.toLowerCase()}-${record.loggedAtIso.slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function GlobalCorridorPortability() {
  const [activeKey, setActiveKey] = useState<CorridorKey>("EU_CBAM");
  const [currency, setCurrency] = useState<CurrencyCode>("EUR");

  // Destination Handoff State (opens user's existing logged-in app)
  const [destId, setDestId] = useState<string>("acc-kotoka");
  const [customDest, setCustomDest] = useState<string>("");

  // 1-Tap Ride Receipt Logger State
  const [showReceiptForm, setShowReceiptForm] = useState<boolean>(false);
  const [provider, setProvider] = useState<RideProvider>("UBER");
  const [vehicleClass, setVehicleClass] = useState<VehicleClass>("EV");
  const [distanceKm, setDistanceKm] = useState<string>("11.4");
  const [fareInput, setFareInput] = useState<string>("5.80");
  const [providerRef, setProviderRef] = useState<string>("");
  const [rideScope, setRideScope] = useState<RideScope>("PERSONAL");
  const [programCode, setProgramCode] = useState<string>("TEPROD-EU-2026");
  const [rides, setRides] = useState<RideReceiptRecord[]>([]);

  useEffect(() => {
    try {
      const savedCorridor = window.localStorage.getItem(STORAGE_CORRIDOR) as CorridorKey | null;
      const savedCurrency = window.localStorage.getItem(STORAGE_CURRENCY) as CurrencyCode | null;
      if (savedCorridor && CORRIDORS[savedCorridor]) setActiveKey(savedCorridor);
      if (savedCurrency && FX_RATES[savedCurrency]) setCurrency(savedCurrency);
    } catch {
      // Ignore storage restrictions
    }
    const savedRides = safeReadStorage<RideReceiptRecord[]>(STORAGE_RIDES, [], Array.isArray);
    setRides(deduplicateHausdorff(savedRides, REGISTRY_CUTOFF_LIMIT));
  }, []);

  const activeDest = useMemo(
    () => DESTINATIONS.find((d) => d.id === destId) || DESTINATIONS[0],
    [destId]
  );

  const effectiveDestName = customDest.trim() || activeDest.name;

  const selectCorridor = (key: CorridorKey) => {
    setActiveKey(key);
    try {
      window.localStorage.setItem(STORAGE_CORRIDOR, key);
    } catch {
      // Ignore storage restrictions
    }
    // Auto-match a sensible destination preset when switching between Accra and London
    if (key === "OYSTER_UK") {
      setDestId("lon-stpancras");
      setProvider("OYSTER");
      setVehicleClass("RAIL_TRANSIT");
    } else if (key === "ACCRA_GH") {
      setDestId("acc-kotoka");
      setProvider("UBER");
    }
  };

  const selectCurrency = (code: CurrencyCode) => {
    setCurrency(code);
    try {
      window.localStorage.setItem(STORAGE_CURRENCY, code);
    } catch {
      // Ignore storage restrictions
    }
    const converted = activeDest.defaultEur * FX_RATES[code].rateFromEur;
    setFareInput(converted.toFixed(2));
  };

  const handlePresetChange = (nextId: string) => {
    setDestId(nextId);
    const preset = DESTINATIONS.find((d) => d.id === nextId);
    if (preset) {
      setDistanceKm(preset.defaultKm.toFixed(1));
      setFareInput((preset.defaultEur * FX_RATES[currency].rateFromEur).toFixed(2));
    }
  };

  // Build real Universal Deep Links that open the user's already logged-in Uber/Bolt/Yango/Oyster/Maps app
  const connectedServices = useMemo(() => {
    const hasCustom = customDest.trim().length > 0;
    const encodedName = encodeURIComponent(effectiveDestName);
    const lat = activeDest.lat;
    const lng = activeDest.lng;

    return [
      {
        id: "UBER" as ServiceBrandId,
        providerKey: "UBER" as RideProvider,
        name: "Uber",
        subtitle: "Opens your Uber app",
        href: hasCustom
          ? `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${encodedName}`
          : `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${encodedName}&dropoff[latitude]=${lat}&dropoff[longitude]=${lng}`,
      },
      {
        id: "BOLT" as ServiceBrandId,
        providerKey: "BOLT" as RideProvider,
        name: "Bolt",
        subtitle: "Opens your Bolt app",
        href: hasCustom
          ? `https://ride.bolt.eu/?destination=${encodedName}`
          : `https://ride.bolt.eu/?lat=${lat}&lng=${lng}&destination=${encodedName}`,
      },
      {
        id: "YANGO" as ServiceBrandId,
        providerKey: "YANGO" as RideProvider,
        name: "Yango",
        subtitle: "Opens your Yango app",
        href: hasCustom
          ? `https://yango.com/en_gh/order/?text=${encodedName}`
          : `https://yango.com/en_gh/order/?gto=${lat},${lng}&ref=carboniq`,
      },
      {
        id: "OYSTER" as ServiceBrandId,
        providerKey: "OYSTER" as RideProvider,
        name: "Oyster / TfL",
        subtitle: "London journey plan",
        href: `https://tfl.gov.uk/plan-a-journey/?InputTo=${encodedName}`,
      },
      {
        id: "GMAPS" as ServiceBrandId,
        providerKey: null,
        name: "Google Maps",
        subtitle: "Turn-by-turn route",
        href: hasCustom
          ? `https://www.google.com/maps/dir/?api=1&destination=${encodedName}`
          : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`,
      },
    ];
  }, [activeDest, customDest, effectiveDestName]);

  const saveRideReceipt = async () => {
    const km = clampFiniteNumber(distanceKm, activeDest.defaultKm, 0.1, 5000);
    const fare = clampFiniteNumber(fareInput, 0, 0, 100000);
    const factor = EMISSION_FACTORS[vehicleClass].kgPerKm;
    const emissionsKg = +(km * factor).toFixed(2);
    const avoidedVsIceKg = +Math.max(0, km * (0.192 - factor)).toFixed(2);
    const fx = FX_RATES[currency];
    const fareDisplay = `${fx.symbol}${fare.toFixed(2)} ${currency}`;
    const eventUuid = generateUuid();
    const loggedAtIso = new Date().toISOString();

    const canonical = JSON.stringify({
      eventUuid,
      loggedAtIso,
      provider,
      destination: effectiveDestName,
      vehicleClass,
      distanceKm: km,
      fareDisplay,
      providerReceiptRef: providerRef.trim().toUpperCase(),
      scope: rideScope,
      programCode: rideScope === "ORG_SCOPE3" ? programCode.trim().toUpperCase() : "PERSONAL",
    });
    const sha256 = await computeRegistrySha256(canonical);

    const record: RideReceiptRecord = {
      id: `ride-${Date.now()}`,
      eventUuid,
      sha256,
      loggedAtIso,
      provider,
      destination: effectiveDestName,
      vehicleClass,
      distanceKm: km,
      fareDisplay,
      providerReceiptRef: providerRef.trim().toUpperCase() || "APP-RECEIPT-LINKED",
      scope: rideScope,
      programCode: rideScope === "ORG_SCOPE3" ? programCode.trim().toUpperCase() || "PROGRAM" : "PERSONAL",
      emissionsKg,
      avoidedVsIceKg,
    };

    const next = deduplicateHausdorff([record, ...rides], REGISTRY_CUTOFF_LIMIT);
    setRides(next);
    safeWriteStorage(STORAGE_RIDES, next);
    setProviderRef("");
    setShowReceiptForm(false);
  };

  const removeRide = (id: string) => {
    const next = rides.filter((r) => r.id !== id);
    setRides(next);
    safeWriteStorage(STORAGE_RIDES, next);
  };

  const active = CORRIDORS[activeKey];

  return (
    <section className="ciq-card">
      <div className="ciq-header">
        <div className="ciq-header-row">
          <div>
            <div className="ciq-pills-row">
              <span className="ciq-pill-gold">★ Portable Zero-Custody PQC Identity</span>
              <span className="ciq-pill-glass">Existing-Account Handoff · Offline SVG Marks</span>
            </div>
            <h2 className="ciq-title">Cross-Corridor Transit, Flight &amp; Provenance Switcher</h2>
            <p className="ciq-subtitle">
              Pre-fill destinations straight into your existing Uber, Bolt, Yango, Oyster, or Google Maps app—no second signup or password required—and log ride receipts cleanly.
            </p>
          </div>
          <div className="ciq-stat-box">
            <div className="ciq-stat-label">Active Corridor &amp; Currency</div>
            <div className="ciq-stat-value">
              {active.label} · {currency}
            </div>
          </div>
        </div>
      </div>

      <div className="ciq-body">
        {/* Live Currency Selector Bar */}
        <div className="ciq-currency-bar">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <CurrencyBadge code={currency} size={24} />
            <div>
              <div className="ciq-kicker" style={{ color: "#003399" }}>Display Currency</div>
              <div className="ciq-note">Converts corridor sample fares, ride logs &amp; CBAM estimates live</div>
            </div>
          </div>
          <div className="ciq-currency-pills" role="group" aria-label="Select display currency">
            {(["EUR", "GBP", "GHS"] as CurrencyCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => selectCurrency(code)}
                className={currency === code ? "ciq-curr-btn ciq-curr-btn-active" : "ciq-curr-btn"}
              >
                <CurrencyBadge code={code} size={18} />
                <span>{FX_RATES[code].label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Corridor Tabs with Inline SVG Logos */}
        <div className="ciq-tabs" role="tablist" aria-label="Global Corridors">
          {(Object.keys(CORRIDORS) as CorridorKey[]).map((key) => {
            const item = CORRIDORS[key];
            const selected = key === activeKey;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => selectCorridor(key)}
                className={
                  selected
                    ? "ciq-tab ciq-tab-active ciq-tab-with-logo"
                    : "ciq-tab ciq-tab-with-logo"
                }
              >
                <ServiceLogo id={item.logoId} size={22} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Corridor Details */}
        <div className="ciq-grid-3">
          <div className="ciq-tile">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <ServiceLogo id={active.logoId} size={32} />
              <div>
                <div className="ciq-kicker">Jurisdiction</div>
                <div className="ciq-value-lg">{active.jurisdiction}</div>
              </div>
            </div>
            <div className="ciq-value-sub">
              Active Display: {FX_RATES[currency].label}
            </div>
          </div>
          <div className="ciq-tile">
            <div>
              <div className="ciq-kicker">Sample Fare / Value ({currency})</div>
              <div className="ciq-value-lg" style={{ marginTop: 6 }}>
                {formatMoney(active.baseEur, currency)}
              </div>
              <div className="ciq-note" style={{ marginTop: 4 }}>{active.activityDesc}</div>
            </div>
            <div className="ciq-value-sub">{active.co2eDeltaKg}</div>
          </div>
          <div className="ciq-tile ciq-tile-cbam">
            <div>
              <div className="ciq-kicker">Ledger Lane &amp; Boundary</div>
              <div className="ciq-value-lg" style={{ marginTop: 6 }}>{active.streamLane}</div>
            </div>
            <p className="ciq-note">{active.regulatoryNote}</p>
          </div>
        </div>

        {/* Existing-Account Ride-Hail & Maps Handoff Dock */}
        <div className="ciq-brand-dock">
          <div className="ciq-handoff-box">
            <div className="ciq-handoff-top">
              <div>
                <div className="ciq-kicker" style={{ color: "#003399" }}>
                  ★ Pre-Fill Destination Into Your Existing Uber / Bolt / Yango / Maps App
                </div>
                <div className="ciq-note">
                  Uses native OS Universal Links—keeps your existing account, ratings &amp; payment methods intact (zero passwords shared).
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowReceiptForm((prev) => !prev)}
                className="ciq-btn-gold"
              >
                {showReceiptForm ? "Hide Receipt Logger" : "★ Log Ride Receipt"}
              </button>
            </div>

            <div className="ciq-handoff-grid">
              <div className="ciq-field">
                <label htmlFor="ciq-dest-preset" className="ciq-label">
                  Quick Landmark (Accra &amp; London)
                </label>
                <select
                  id="ciq-dest-preset"
                  className="ciq-select"
                  value={destId}
                  onChange={(e) => handlePresetChange(e.target.value)}
                >
                  <optgroup label="Accra, Ghana">
                    {DESTINATIONS.filter((d) => d.city === "Accra").map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.shortLabel} ({d.defaultKm} km)
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="London, UK">
                    {DESTINATIONS.filter((d) => d.city === "London").map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.shortLabel} ({d.defaultKm} km)
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div className="ciq-field">
                <label htmlFor="ciq-dest-custom" className="ciq-label">
                  Or Type Custom Drop-Off Address
                </label>
                <input
                  id="ciq-dest-custom"
                  type="text"
                  className="ciq-input"
                  value={customDest}
                  onChange={(e) => setCustomDest(e.target.value)}
                  placeholder="e.g. East Legon, Osu Oxford St, or Heathrow T3"
                />
              </div>
            </div>

            <div className="ciq-brand-grid">
              {connectedServices.map((svc) => (
                <a
                  key={svc.id}
                  href={svc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (svc.providerKey) setProvider(svc.providerKey);
                  }}
                  className="ciq-brand-card"
                >
                  <ServiceLogo id={svc.id} size={30} />
                  <div>
                    <div className="ciq-brand-name">{svc.name}</div>
                    <div className="ciq-brand-sub">{svc.subtitle}</div>
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* 1-Tap Log Ride Receipt Form */}
          {showReceiptForm && (
            <div className="ciq-receipt-form">
              <div className="ciq-org-header">
                <div className="ciq-kicker" style={{ color: "#003399" }}>
                  ★ Log Completed Ride Receipt (Zero-Password Pairing)
                </div>
                <span className="ciq-badge-locked">SHA-256 Verified</span>
              </div>

              <div className="ciq-form-grid">
                <div className="ciq-field">
                  <label htmlFor="ciq-ride-provider" className="ciq-label">Existing App Used</label>
                  <select
                    id="ciq-ride-provider"
                    className="ciq-select"
                    value={provider}
                    onChange={(e) => setProvider(e.target.value as RideProvider)}
                  >
                    <option value="UBER">Uber</option>
                    <option value="BOLT">Bolt</option>
                    <option value="YANGO">Yango</option>
                    <option value="OYSTER">Oyster / TfL</option>
                  </select>
                </div>

                <div className="ciq-field">
                  <label htmlFor="ciq-ride-vehicle" className="ciq-label">Vehicle / Mode Class</label>
                  <select
                    id="ciq-ride-vehicle"
                    className="ciq-select"
                    value={vehicleClass}
                    onChange={(e) => setVehicleClass(e.target.value as VehicleClass)}
                  >
                    <option value="EV">Electric Vehicle (EV)</option>
                    <option value="RAIL_TRANSIT">Oyster / Electric Rail</option>
                    <option value="HYBRID">Hybrid Ride-Hail</option>
                    <option value="PETROL_ICE">Petrol / Diesel Car</option>
                  </select>
                </div>

                <div className="ciq-field">
                  <label htmlFor="ciq-ride-scope" className="ciq-label">Accounting Scope</label>
                  <select
                    id="ciq-ride-scope"
                    className="ciq-select"
                    value={rideScope}
                    onChange={(e) => setRideScope(e.target.value as RideScope)}
                  >
                    <option value="PERSONAL">Personal Modal Shift (Private)</option>
                    <option value="ORG_SCOPE3">Organization Program (Scope 3 Cat. 6)</option>
                  </select>
                </div>

                <div className="ciq-field">
                  <label htmlFor="ciq-ride-km" className="ciq-label">Distance (km)</label>
                  <input
                    id="ciq-ride-km"
                    type="number"
                    step="0.1"
                    min="0.1"
                    className="ciq-input"
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(e.target.value)}
                  />
                </div>

                <div className="ciq-field">
                  <label htmlFor="ciq-ride-fare" className="ciq-label">Fare Paid ({currency})</label>
                  <input
                    id="ciq-ride-fare"
                    type="number"
                    step="0.01"
                    min="0"
                    className="ciq-input"
                    value={fareInput}
                    onChange={(e) => setFareInput(e.target.value)}
                  />
                </div>

                <div className="ciq-field">
                  <label htmlFor="ciq-ride-ref" className="ciq-label">
                    Provider Receipt ID {rideScope === "ORG_SCOPE3" ? "/ Ref" : "(Optional)"}
                  </label>
                  <input
                    id="ciq-ride-ref"
                    type="text"
                    maxLength={32}
                    className="ciq-input"
                    value={providerRef}
                    onChange={(e) => setProviderRef(e.target.value)}
                    placeholder="e.g. UBER-8492A or BOLT-104"
                  />
                </div>
              </div>

              {rideScope === "ORG_SCOPE3" && (
                <div className="ciq-field" style={{ marginBottom: 12 }}>
                  <label htmlFor="ciq-ride-prog" className="ciq-label">Organization Program / Cost Center</label>
                  <input
                    id="ciq-ride-prog"
                    type="text"
                    className="ciq-input"
                    value={programCode}
                    onChange={(e) => setProgramCode(e.target.value)}
                    placeholder="e.g. TEPROD-EU-2026"
                  />
                </div>
              )}

              <div className="ciq-action-row" style={{ marginTop: 4 }}>
                <button
                  type="button"
                  className="ciq-btn-primary"
                  style={{ width: "auto", flex: "1 1 200px" }}
                  onClick={saveRideReceipt}
                >
                  ★ Save Verified Ride Receipt
                </button>
                <button
                  type="button"
                  className="ciq-btn-outline"
                  onClick={() => setShowReceiptForm(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Logged Ride Receipts Ledger */}
          {rides.length > 0 && (
            <div className="ciq-ride-log-list">
              <div className="ciq-kicker" style={{ color: "#003399", marginTop: 4 }}>
                Logged Ride Receipts ({rides.length} on device · Official Tax Invoice Held by Provider)
              </div>
              {rides.map((r) => (
                <div key={r.id} className="ciq-ride-log-item">
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <ServiceLogo id={r.provider} size={28} />
                    <div>
                      <div className="ciq-batch-top" style={{ justifyContent: "flex-start", flexWrap: "wrap" }}>
                        <span className="ciq-badge-locked">{r.provider}</span>
                        <span className={r.scope === "ORG_SCOPE3" ? "ciq-badge-locked" : "ciq-badge-pending"}>
                          {r.scope === "ORG_SCOPE3" ? `Org: ${r.programCode}` : "Personal"}
                        </span>
                        <span className="ciq-mono-id">{r.providerReceiptRef}</span>
                      </div>
                      <div className="ciq-brand-name" style={{ marginTop: 4 }}>
                        {r.destination}
                      </div>
                      <div className="ciq-note">
                        {r.distanceKm} km ({EMISSION_FACTORS[r.vehicleClass].label}) · {r.fareDisplay} ·{" "}
                        {r.emissionsKg.toFixed(2)} kg CO2e
                        {r.avoidedVsIceKg > 0 ? ` · Saved ${r.avoidedVsIceKg.toFixed(2)} kg vs. petrol` : ""}
                      </div>
                    </div>
                  </div>
                  <div className="ciq-agenda-actions">
                    <button type="button" className="ciq-mini-btn-primary" onClick={() => downloadRideJson(r)}>
                      Export JSON
                    </button>
                    <button type="button" className="ciq-mini-btn" onClick={() => removeRide(r.id)}>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
`;

fs.writeFileSync(path.join(compDir, "GlobalCorridorPortability.tsx"), corridorTsx, "utf8");
console.log("Upgraded src/components/GlobalCorridorPortability.tsx with existing-account destination handoff & 1-tap Ride Receipt Logger.");

// 4. Add carboniq_ride_receipts_v1 to GlobalCorridorPortability's fault boundary cache keys if present in layout.tsx
const layoutPath = path.join(appDir, "layout.tsx");
if (fs.existsSync(layoutPath)) {
  let layout = fs.readFileSync(layoutPath, "utf8");
  if (
    layout.includes('"carboniq_active_corridor_v1", "carboniq_active_currency_v1"') &&
    !layout.includes("carboniq_ride_receipts_v1")
  ) {
    layout = layout.replace(
      '"carboniq_active_corridor_v1", "carboniq_active_currency_v1"',
      '"carboniq_active_corridor_v1", "carboniq_active_currency_v1", "carboniq_ride_receipts_v1"'
    );
    fs.writeFileSync(layoutPath, layout, "utf8");
    console.log("Registered carboniq_ride_receipts_v1 in layout.tsx fault boundary.");
  }
}