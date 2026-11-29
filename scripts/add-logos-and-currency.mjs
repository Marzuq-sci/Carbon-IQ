import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const appDir = path.join(root, "src", "app");
const compDir = path.join(root, "src", "components");
fs.mkdirSync(compDir, { recursive: true });

// 1. Create offline-safe inline SVG Brand, Transit, Map & Currency Badge library
const badgesTsx = `"use client";

import React from "react";

export type ServiceBrandId =
  | "UBER"
  | "BOLT"
  | "YANGO"
  | "OYSTER"
  | "GMAPS"
  | "FLIGHT"
  | "GHANA_RAIL"
  | "EU_CBAM";

export type CurrencyCode = "EUR" | "GBP" | "GHS";

const EU_STARS = Array.from({ length: 12 }, (_, i) => {
  const angle = ((i * 30 - 90) * Math.PI) / 180;
  return {
    cx: +(16 + 9.6 * Math.cos(angle)).toFixed(2),
    cy: +(16 + 9.6 * Math.sin(angle)).toFixed(2),
  };
});

export function ServiceLogo({ id, size = 28 }: { id: ServiceBrandId; size?: number }) {
  switch (id) {
    case "UBER":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#0B0B0D" />
          <path
            d="M10 10.5v7.2c0 3.2 2.4 5.3 6 5.3s6-2.1 6-5.3v-7.2h-2.9v7.1c0 1.7-1.2 2.8-3.1 2.8s-3.1-1.1-3.1-2.8v-7.1H10z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case "BOLT":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#34D186" />
          <path
            d="M17.8 6.5L9.8 17.6h5.4l-1.3 7.9 8.3-11.2h-5.4l1-7.8z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case "YANGO":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#FC3F1D" />
          <path
            d="M17.4 24.5h-2.8v-7.1L9.6 8.5h3.2l3.2 6.2 3.2-6.2h3.1l-4.9 8.9v7.1z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case "OYSTER":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#0098D4" />
          <circle cx="16" cy="16" r="7.5" fill="none" stroke="#FFFFFF" strokeWidth="2.8" />
          <rect x="5" y="14.2" width="22" height="3.6" rx="1.8" fill="#0019A8" />
          <rect x="6.5" y="15.3" width="19" height="1.4" rx="0.7" fill="#FFFFFF" />
        </svg>
      );

    case "GMAPS":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#FFFFFF" stroke="#C9D8EE" strokeWidth="1.5" />
          <path
            d="M16 6.2c-4.3 0-7.8 3.4-7.8 7.7 0 5.5 6.4 11.4 7.3 12.2a.8.8 0 001 0c.9-.8 7.3-6.7 7.3-12.2 0-4.3-3.5-7.7-7.8-7.7z"
            fill="#EA4335"
          />
          <path d="M16 6.2a7.7 7.7 0 017.8 7.7c0 2.3-1.2 4.8-2.8 7l-5-7V6.2z" fill="#4285F4" />
          <path d="M16 13.9l5 7c-1.8 2.4-3.9 4.4-4.5 5a.8.8 0 01-1 0c-.6-.6-2.4-2.3-4.1-4.5l4.6-7.5z" fill="#34A853" />
          <path d="M16 6.2v7.7l-4.6 7.5c-1.9-2.4-3.2-5-3.2-7.5 0-4.3 3.5-7.7 7.8-7.7z" fill="#FBBC04" />
          <circle cx="16" cy="13.8" r="3.2" fill="#FFFFFF" />
        </svg>
      );

    case "FLIGHT":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#0044B8" />
          <path
            d="M24.2 14.7l-6.1-1-3.8-6.4h-2.1l1.8 6.4-4.8-.6-1.5-2.3H6.2l1.1 3.7-1.1 3.7h1.5l1.5-2.3 4.8-.6-1.8 6.4h2.1l3.8-6.4 6.1-1a1.3 1.3 0 000-2.6z"
            fill="#FFCC00"
          />
        </svg>
      );

    case "GHANA_RAIL":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#001F5C" />
          <rect x="9.5" y="7" width="13" height="14.5" rx="3" fill="#FFFFFF" />
          <rect x="11.5" y="9.5" width="9" height="5" rx="1.2" fill="#003399" />
          <circle cx="12.8" cy="18.2" r="1.3" fill="#FFCC00" />
          <circle cx="19.2" cy="18.2" r="1.3" fill="#FFCC00" />
          <path d="M11 24.5l2.2-3h5.6l2.2 3h-2.2l-1-1.4h-3.6l-1 1.4H11z" fill="#FFCC00" />
        </svg>
      );

    case "EU_CBAM":
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#003399" />
          {EU_STARS.map((s, idx) => (
            <circle key={idx} cx={s.cx} cy={s.cy} r="1.45" fill="#FFCC00" />
          ))}
        </svg>
      );
  }
}

export function CurrencyBadge({ code, size = 22 }: { code: CurrencyCode; size?: number }) {
  const meta: Record<CurrencyCode, { symbol: string; bg: string; fg: string }> = {
    EUR: { symbol: "€", bg: "#003399", fg: "#FFCC00" },
    GBP: { symbol: "£", bg: "#0019A8", fg: "#FFFFFF" },
    GHS: { symbol: "₵", bg: "#0044B8", fg: "#FFCC00" },
  };
  const m = meta[code];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill={m.bg} stroke="#FFCC00" strokeWidth="1.2" />
      <text
        x="12"
        y="16"
        textAnchor="middle"
        fontSize="12.5"
        fontWeight="800"
        fill={m.fg}
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        {m.symbol}
      </text>
    </svg>
  );
}
`;
fs.writeFileSync(path.join(compDir, "ServiceBrandBadges.tsx"), badgesTsx, "utf8");
console.log("Created src/components/ServiceBrandBadges.tsx (Uber, Bolt, Yango, Oyster, Google Maps, Flight, Rail, EU 12-Star, EUR/GBP/GHS).");

// 2. Append Brand Dock & Currency Switcher CSS to src/app/globals.css
const cssPath = path.join(appDir, "globals.css");
let css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, "utf8") : "";
const dockStart = "/* === CIQ_BRAND_DOCK_CSS_START === */";
const dockEnd = "/* === CIQ_BRAND_DOCK_CSS_END === */";
const dockCss = `${dockStart}
.ciq-currency-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 12px;
  background: #F2F6FC;
  border: 1px solid #C9D8EE;
  margin-bottom: 14px;
}

.ciq-currency-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ciq-curr-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid #C9D8EE;
  background: #FFFFFF;
  color: #003399;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.ciq-curr-btn-active {
  background: #003399;
  color: #FFCC00;
  border-color: #FFCC00;
}

.ciq-tab-with-logo {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 13px 6px 8px;
}

.ciq-brand-dock {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid #D6E2F3;
}

.ciq-brand-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
  margin-top: 10px;
}

@media (max-width: 820px) {
  .ciq-brand-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.ciq-brand-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid #C9D8EE;
  background: #FFFFFF;
  color: #0B1B36;
  text-decoration: none;
  min-height: 52px;
  transition: border-color 0.15s ease, background 0.15s ease, transform 0.1s ease;
}

.ciq-brand-card:hover {
  border-color: #003399;
  background: #F2F6FC;
  transform: translateY(-1px);
}

.ciq-brand-name {
  font-size: 13px;
  font-weight: 700;
  color: #0B1B36;
  line-height: 1.2;
}

.ciq-brand-sub {
  font-size: 11px;
  color: #4A5E7A;
  margin-top: 2px;
}
${dockEnd}
`;

if (css.includes(dockStart) && css.includes(dockEnd)) {
  css = css.replace(new RegExp(`${dockStart.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[\\s\\S]*?${dockEnd.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`), dockCss);
} else {
  css = css + "\n\n" + dockCss;
}
fs.writeFileSync(cssPath, css, "utf8");
console.log("Appended Brand Dock & Currency Switcher CSS to src/app/globals.css.");

// 3. Upgrade GlobalCorridorPortability.tsx with inline SVG logos, live EUR/GBP/GHS converter, and Uber/Bolt/Yango/Oyster/Google Maps dock
const corridorTsx = `"use client";

import React, { useEffect, useState } from "react";
import {
  CurrencyBadge,
  CurrencyCode,
  ServiceBrandId,
  ServiceLogo,
} from "@/components/ServiceBrandBadges";

type CorridorKey = "EU_CBAM" | "OYSTER_UK" | "FLIGHT_GLOBAL" | "ACCRA_GH";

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

const STORAGE_CORRIDOR = "carboniq_active_corridor_v1";
const STORAGE_CURRENCY = "carboniq_active_currency_v1";

// Illustrative reference rates for demo display conversion
const FX_RATES: Record<CurrencyCode, { symbol: string; rateFromEur: number; label: string }> = {
  EUR: { symbol: "€", rateFromEur: 1.0, label: "EUR (€)" },
  GBP: { symbol: "£", rateFromEur: 0.85, label: "GBP (£)" },
  GHS: { symbol: "₵", rateFromEur: 16.2, label: "GHS (₵)" },
};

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

const CONNECTED_SERVICES: Array<{
  id: ServiceBrandId;
  name: string;
  subtitle: string;
  href: string;
}> = [
  {
    id: "UBER",
    name: "Uber",
    subtitle: "Accra / London pickup",
    href: "https://m.uber.com/ul/?action=setPickup&pickup=my_location",
  },
  {
    id: "BOLT",
    name: "Bolt",
    subtitle: "Ride-hail launch",
    href: "https://bolt.eu/",
  },
  {
    id: "YANGO",
    name: "Yango",
    subtitle: "Accra ride-hail",
    href: "https://yango.com/",
  },
  {
    id: "OYSTER",
    name: "Oyster / TfL",
    subtitle: "London tap transit",
    href: "https://oyster.tfl.gov.uk/",
  },
  {
    id: "GMAPS",
    name: "Google Maps",
    subtitle: "EV & rail routing",
    href: "https://www.google.com/maps/search/?api=1&query=EV+charging+station+Accra",
  },
];

function formatMoney(eurAmount: number, currency: CurrencyCode): string {
  const fx = FX_RATES[currency];
  const converted = eurAmount * fx.rateFromEur;
  return `${fx.symbol}${converted.toFixed(2)} ${currency}`;
}

export default function GlobalCorridorPortability() {
  const [activeKey, setActiveKey] = useState<CorridorKey>("EU_CBAM");
  const [currency, setCurrency] = useState<CurrencyCode>("EUR");

  useEffect(() => {
    try {
      const savedCorridor = window.localStorage.getItem(STORAGE_CORRIDOR) as CorridorKey | null;
      const savedCurrency = window.localStorage.getItem(STORAGE_CURRENCY) as CurrencyCode | null;
      if (savedCorridor && CORRIDORS[savedCorridor]) setActiveKey(savedCorridor);
      if (savedCurrency && FX_RATES[savedCurrency]) setCurrency(savedCurrency);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const selectCorridor = (key: CorridorKey) => {
    setActiveKey(key);
    try {
      window.localStorage.setItem(STORAGE_CORRIDOR, key);
    } catch {
      // Ignore storage restrictions
    }
  };

  const selectCurrency = (code: CurrencyCode) => {
    setCurrency(code);
    try {
      window.localStorage.setItem(STORAGE_CURRENCY, code);
    } catch {
      // Ignore storage restrictions
    }
  };

  const active = CORRIDORS[activeKey];

  return (
    <section className="ciq-card">
      <div className="ciq-header">
        <div className="ciq-header-row">
          <div>
            <div className="ciq-pills-row">
              <span className="ciq-pill-gold">★ Portable Zero-Custody PQC Identity</span>
              <span className="ciq-pill-glass">Offline SVG Marks · Demo Preview</span>
            </div>
            <h2 className="ciq-title">Cross-Corridor Transit, Flight &amp; Provenance Switcher</h2>
            <p className="ciq-subtitle">
              Switch seamlessly between EU CBAM, London Oyster, international flights, and Accra Rail—with live EUR, GBP &amp; GHS conversion and connected ride-hail/maps launchers.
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
              <div className="ciq-note">Converts corridor sample fares &amp; CBAM estimates live</div>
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

        {/* Connected Mobility, Oyster & Google Maps Logo Dock */}
        <div className="ciq-brand-dock">
          <div className="ciq-kicker" style={{ color: "#003399" }}>
            Connected Mobility, Transit &amp; Navigation Launchers (Offline SVG Marks)
          </div>
          <div className="ciq-brand-grid">
            {CONNECTED_SERVICES.map((svc) => (
              <a
                key={svc.id}
                href={svc.href}
                target="_blank"
                rel="noopener noreferrer"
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
      </div>
    </section>
  );
}
`;
fs.writeFileSync(path.join(compDir, "GlobalCorridorPortability.tsx"), corridorTsx, "utf8");
console.log("Updated src/components/GlobalCorridorPortability.tsx with inline SVG logos, currency bar, and Uber/Bolt/Yango/Oyster/Google Maps dock.");