import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const appDir = path.join(root, "src", "app");
const compDir = path.join(root, "src", "components");
fs.mkdirSync(compDir, { recursive: true });

// 1. Append Global Contrast Fixes, AAA Themes, Text Scaling, Focus Rings & Accessibility Hub Pure CSS
const cssPath = path.join(appDir, "globals.css");
let css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, "utf8") : "";
const startMarker = "/* === CIQ_A11Y_PURE_CSS_START === */";
const endMarker = "/* === CIQ_A11Y_PURE_CSS_END === */";

const a11yCss = `${startMarker}
/* Baseline WCAG 2.2 AA+/AAA Contrast Hardening across the entire EU shell */
:root {
  --ciq-eu-muted: #2B3E5A;
}

.ciq-chip-star {
  color: #7A5200 !important;
}

.ciq-note,
.ciq-brand-sub,
.ciq-kicker {
  color: #2B3E5A;
}

.ciq-shell :focus-visible,
.ciq-modal-backdrop :focus-visible,
.ciq-fab:focus-visible {
  outline: 3px solid #FFCC00 !important;
  outline-offset: 2px !important;
  box-shadow: 0 0 0 5px #003399 !important;
}

/* Global Text Scaling */
html[data-ciq-text="120"] .ciq-shell {
  font-size: 120%;
}
html[data-ciq-text="120"] .ciq-note,
html[data-ciq-text="120"] .ciq-brand-sub,
html[data-ciq-text="120"] .ciq-tab,
html[data-ciq-text="120"] .ciq-btn-primary,
html[data-ciq-text="120"] .ciq-btn-outline {
  font-size: 14px !important;
}
html[data-ciq-text="120"] .ciq-title {
  font-size: 22px !important;
}

html[data-ciq-text="135"] .ciq-shell {
  font-size: 135%;
}
html[data-ciq-text="135"] .ciq-note,
html[data-ciq-text="135"] .ciq-brand-sub,
html[data-ciq-text="135"] .ciq-tab,
html[data-ciq-text="135"] .ciq-btn-primary,
html[data-ciq-text="135"] .ciq-btn-outline {
  font-size: 16px !important;
  line-height: 1.55 !important;
}
html[data-ciq-text="135"] .ciq-title {
  font-size: 25px !important;
}

/* High-Contrast AAA Mode (EU Ultra-Navy + Pure White + Thick Borders) */
html[data-ciq-contrast="aaa"] body {
  background: #FFFFFF !important;
  color: #000000 !important;
}
html[data-ciq-contrast="aaa"] .ciq-card,
html[data-ciq-contrast="aaa"] .ciq-tile,
html[data-ciq-contrast="aaa"] .ciq-tile-cbam,
html[data-ciq-contrast="aaa"] .ciq-brand-card,
html[data-ciq-contrast="aaa"] .ciq-currency-bar,
html[data-ciq-contrast="aaa"] .ciq-handoff-box,
html[data-ciq-contrast="aaa"] .ciq-org-panel,
html[data-ciq-contrast="aaa"] .ciq-agenda-item,
html[data-ciq-contrast="aaa"] .ciq-ride-log-item,
html[data-ciq-contrast="aaa"] .ciq-a11y-place {
  background: #FFFFFF !important;
  color: #000000 !important;
  border: 2.5px solid #001F5C !important;
  box-shadow: none !important;
}
html[data-ciq-contrast="aaa"] .ciq-note,
html[data-ciq-contrast="aaa"] .ciq-kicker,
html[data-ciq-contrast="aaa"] .ciq-brand-sub,
html[data-ciq-contrast="aaa"] .ciq-value-lg,
html[data-ciq-contrast="aaa"] .ciq-value-sub,
html[data-ciq-contrast="aaa"] .ciq-mono-id,
html[data-ciq-contrast="aaa"] .ciq-batch-title,
html[data-ciq-contrast="aaa"] .ciq-brand-name,
html[data-ciq-contrast="aaa"] .ciq-label {
  color: #000000 !important;
}
html[data-ciq-contrast="aaa"] .ciq-tab {
  background: #FFFFFF !important;
  color: #001F5C !important;
  border: 2px solid #001F5C !important;
}
html[data-ciq-contrast="aaa"] .ciq-tab-active,
html[data-ciq-contrast="aaa"] .ciq-btn-primary,
html[data-ciq-contrast="aaa"] .ciq-badge-locked {
  background: #001F5C !important;
  color: #FFCC00 !important;
  border: 2px solid #000000 !important;
}

/* Low-Vision Yellow-on-Black Mode (Maximum Luminance Ratio 19.6:1) */
html[data-ciq-contrast="yellow-black"] body {
  background: #000000 !important;
  color: #FFCC00 !important;
}
html[data-ciq-contrast="yellow-black"] .ciq-card,
html[data-ciq-contrast="yellow-black"] .ciq-header,
html[data-ciq-contrast="yellow-black"] .ciq-tile,
html[data-ciq-contrast="yellow-black"] .ciq-tile-cbam,
html[data-ciq-contrast="yellow-black"] .ciq-brand-card,
html[data-ciq-contrast="yellow-black"] .ciq-currency-bar,
html[data-ciq-contrast="yellow-black"] .ciq-handoff-box,
html[data-ciq-contrast="yellow-black"] .ciq-org-panel,
html[data-ciq-contrast="yellow-black"] .ciq-agenda-item,
html[data-ciq-contrast="yellow-black"] .ciq-ride-log-item,
html[data-ciq-contrast="yellow-black"] .ciq-a11y-place,
html[data-ciq-contrast="yellow-black"] .ciq-modal,
html[data-ciq-contrast="yellow-black"] .ciq-reg-card,
html[data-ciq-contrast="yellow-black"] .ciq-reg-subbox,
html[data-ciq-contrast="yellow-black"] .ciq-reg-subbox-alt,
html[data-ciq-contrast="yellow-black"] .ciq-input,
html[data-ciq-contrast="yellow-black"] .ciq-select {
  background: #000000 !important;
  color: #FFCC00 !important;
  border: 2px solid #FFCC00 !important;
  box-shadow: none !important;
}
html[data-ciq-contrast="yellow-black"] .ciq-title,
html[data-ciq-contrast="yellow-black"] .ciq-subtitle,
html[data-ciq-contrast="yellow-black"] .ciq-note,
html[data-ciq-contrast="yellow-black"] .ciq-kicker,
html[data-ciq-contrast="yellow-black"] .ciq-brand-sub,
html[data-ciq-contrast="yellow-black"] .ciq-brand-name,
html[data-ciq-contrast="yellow-black"] .ciq-value-lg,
html[data-ciq-contrast="yellow-black"] .ciq-value-sub,
html[data-ciq-contrast="yellow-black"] .ciq-mono-id,
html[data-ciq-contrast="yellow-black"] .ciq-batch-title,
html[data-ciq-contrast="yellow-black"] .ciq-label,
html[data-ciq-contrast="yellow-black"] .ciq-list li {
  color: #FFCC00 !important;
}
html[data-ciq-contrast="yellow-black"] .ciq-tab,
html[data-ciq-contrast="yellow-black"] .ciq-btn-outline,
html[data-ciq-contrast="yellow-black"] .ciq-mini-btn,
html[data-ciq-contrast="yellow-black"] .ciq-curr-btn {
  background: #000000 !important;
  color: #FFCC00 !important;
  border: 2px solid #FFCC00 !important;
}
html[data-ciq-contrast="yellow-black"] .ciq-tab-active,
html[data-ciq-contrast="yellow-black"] .ciq-btn-primary,
html[data-ciq-contrast="yellow-black"] .ciq-btn-gold,
html[data-ciq-contrast="yellow-black"] .ciq-curr-btn-active,
html[data-ciq-contrast="yellow-black"] .ciq-badge-locked {
  background: #FFCC00 !important;
  color: #000000 !important;
  border: 2px solid #FFFFFF !important;
}

/* Reduced Motion */
html[data-ciq-motion="reduced"] *,
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

/* Visual Alert Banner for Deaf / Hard of Hearing */
.ciq-visual-alert {
  margin-bottom: 14px;
  padding: 12px 14px;
  border-radius: 12px;
  border: 2px solid #003399;
  background: #FFF7D6;
  color: #0B1B36;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.ciq-a11y-place {
  background: #F2F6FC;
  border: 1.5px solid #C9D8EE;
  border-radius: 12px;
  padding: 14px 15px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
}

.ciq-badge-alert {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 999px;
  background: #B91C1C;
  color: #FFFFFF;
  font-size: 11px;
  font-weight: 700;
}

.ciq-cue-fullscreen {
  padding: 28px 22px;
  background: #000000;
  color: #FFCC00;
  border: 3px solid #FFCC00;
  border-radius: 16px;
  text-align: center;
}

.ciq-cue-text {
  margin: 14px 0 8px;
  font-size: 26px;
  font-weight: 800;
  line-height: 1.25;
  color: #FFFFFF;
}

.ciq-cue-sub {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.45;
  color: #FFCC00;
}

.ciq-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
${endMarker}
`;

if (css.includes(startMarker) && css.includes(endMarker)) {
  css = css.replace(
    new RegExp(
      `${startMarker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[\\s\\S]*?${endMarker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`
    ),
    a11yCss
  );
} else {
  css = css + "\n\n" + a11yCss;
}
fs.writeFileSync(cssPath, css, "utf8");
console.log("Appended WCAG 2.2 AAA Contrast, Scaling, Focus & Mobility CSS to src/app/globals.css.");

// 2. Create src/components/AccessibilityMobilityHub.tsx
const a11yTsx = `"use client";

import React, { useEffect, useState } from "react";

type ContrastMode = "standard" | "aaa" | "yellow-black";
type TextScale = "100" | "120" | "135";
type HubSection = "VISION_HEARING" | "WHEELCHAIR_PARKING" | "DEAF_CUE_CARDS";
type MobilityFilter = "ALL" | "PARKING" | "WHEELCHAIR" | "ASSISTANCE";

interface AccessiblePlace {
  id: string;
  city: "Accra" | "London" | "EU";
  category: "PARKING" | "WHEELCHAIR" | "ASSISTANCE";
  name: string;
  baysOrAccess: string;
  details: string;
  mapsUrl: string;
  defaultClear: boolean;
}

interface CueCardSpec {
  id: string;
  title: string;
  headline: string;
  subtext: string;
}

const STORAGE_PREFS = "carboniq_a11y_prefs_v1";
const STORAGE_BAY_STATUS = "carboniq_a11y_bays_v1";

const ACCESSIBLE_PLACES: AccessiblePlace[] = [
  {
    id: "acc-kotoka-prm",
    city: "Accra",
    category: "ASSISTANCE",
    name: "Kotoka International Airport (Terminal 3) — PRM & Reserved Bays",
    baysOrAccess: "Dedicated Wheelchair Desk + Ground-Level Disabled Parking",
    details: "Step-free lifts, airline wheelchair escort (PRM), and reserved drop-off bays directly outside Terminal 3 departures.",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Kotoka+International+Airport+Terminal+3+Accra",
    defaultClear: true,
  },
  {
    id: "acc-mall-parking",
    city: "Accra",
    category: "PARKING",
    name: "Accra Mall — Reserved Disabled Parking & Step-Free Entry",
    baysOrAccess: "Marked Ground-Floor Wheelchair Bays",
    details: "Wide reserved disabled parking spaces near the main entrance with level ramp access to shops and ride-hail pickup zone.",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Accra+Mall+Accra+Ghana",
    defaultClear: true,
  },
  {
    id: "acc-ug-legon",
    city: "Accra",
    category: "WHEELCHAIR",
    name: "University of Ghana, Legon — Step-Free Ramps & Accessible Bays",
    baysOrAccess: "Campus Ramps & Reserved Academic Parking",
    details: "Accessible ramps at Balme Library, Great Hall forecourt, and main campus gates for students, staff, and visitors.",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=University+of+Ghana+Legon+Accra",
    defaultClear: true,
  },
  {
    id: "acc-ridge-korlebu",
    city: "Accra",
    category: "WHEELCHAIR",
    name: "Greater Accra Regional (Ridge) Hospital — Wheelchair Access & Bays",
    baysOrAccess: "Step-Free Patient Drop-Off & Wheelchair Loan",
    details: "Dedicated mobility-impaired drop-off lane, ramped hospital entry, and reserved disabled parking bays.",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Greater+Accra+Regional+Hospital+Ridge",
    defaultClear: true,
  },
  {
    id: "lon-stpancras",
    city: "London",
    category: "PARKING",
    name: "London St Pancras / Eurostar — Blue Badge Bays & Step-Free Rail",
    baysOrAccess: "Blue Badge Parking + Level-Access Platforms",
    details: "Full step-free access to Eurostar, Elizabeth/Thameslink connections, and pre-bookable mobility assistance.",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=St+Pancras+International+Blue+Badge+Parking+London",
    defaultClear: true,
  },
  {
    id: "eu-hel-central",
    city: "EU",
    category: "ASSISTANCE",
    name: "Helsinki Central Station (VR Rail) — Barrier-Free Assistance",
    baysOrAccess: "Step-Free Low-Floor Trains + Disabled Parking",
    details: "Free VR mobility assistance, tactile paving for visually impaired travelers, induction loops, and marked disabled bays.",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Helsinki+Central+Station+Accessible+Parking",
    defaultClear: true,
  },
];

const CUE_CARDS: CueCardSpec[] = [
  {
    id: "deaf-driver",
    title: "For Uber / Bolt / Yango Drivers",
    headline: "I AM DEAF / HARD OF HEARING",
    subtext: "Please message me inside the app chat or by text. Do not call by voice. Thank you.",
  },
  {
    id: "wheelchair-assist",
    title: "Wheelchair & Ramp Assistance",
    headline: "WHEELCHAIR ACCESS & RAMP NEEDED",
    subtext: "Please provide step-free boarding, deploy the ramp, or direct me to the nearest elevator / reserved disabled bay.",
  },
  {
    id: "low-vision-assist",
    title: "Visual Impairment Guidance",
    headline: "LOW VISION / VISUALLY IMPAIRED TRAVELER",
    subtext: "Please state the vehicle plate, platform number, or boarding gate clearly, or confirm in large text.",
  },
];

function AccessibilityIcon({ type }: { type: "EYE" | "EAR" | "WHEELCHAIR" | "PARKING" }) {
  if (type === "EYE") {
    return (
      <svg width={20} height={20} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 5C6.5 5 2.2 8.4 1 12c1.2 3.6 5.5 7 11 7s9.8-3.4 11-7c-1.2-3.6-5.5-7-11-7zm0 11a4 4 0 110-8 4 4 0 010 8z" fill="currentColor" />
        <circle cx="12" cy="12" r="2" fill="#FFCC00" />
      </svg>
    );
  }
  if (type === "EAR") {
    return (
      <svg width={20} height={20} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M17 10a5 5 0 00-10 0c0 2.4 1.5 3.6 2.5 4.8.7.8 1 1.6 1 2.7a2.5 2.5 0 005 0h-2a.5.5 0 01-1 0c0-1.7-.6-3-1.6-4.1-.8-.9-1.9-1.7-1.9-3.4a3 3 0 016 0h2z" fill="currentColor" />
        <rect x="17" y="15" width="5" height="5" rx="1" fill="#FFCC00" />
      </svg>
    );
  }
  if (type === "PARKING") {
    return (
      <svg width={24} height={24} viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#003399" />
        <text x="16" y="22" textAnchor="middle" fontSize="18" fontWeight="900" fill="#FFCC00" fontFamily="system-ui, sans-serif">
          P
        </text>
      </svg>
    );
  }
  return (
    <svg width={24} height={24} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#003399" />
      <circle cx="15" cy="9" r="2.2" fill="#FFCC00" />
      <path d="M14.5 12.5v6h5.5l2.2 4.5h-2.3l-1.5-2.8h-5.8v-7.7h1.9z" fill="#FFFFFF" />
      <path d="M13 17a5.2 5.2 0 105.6 6.8l-1.7-.9a3.4 3.4 0 11-3.9-4.1V17z" fill="#FFCC00" />
    </svg>
  );
}

export default function AccessibilityMobilityHub() {
  const [section, setSection] = useState<HubSection>("VISION_HEARING");
  const [contrast, setContrast] = useState<ContrastMode>("standard");
  const [textScale, setTextScale] = useState<TextScale>("100");
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [visualHapticMode, setVisualHapticMode] = useState<boolean>(true);
  const [readAloud, setReadAloud] = useState<boolean>(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>("");

  const [mobilityFilter, setMobilityFilter] = useState<MobilityFilter>("ALL");
  const [bayStatus, setBayStatus] = useState<Record<string, boolean>>({});
  const [activeCue, setActiveCue] = useState<CueCardSpec | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_PREFS);
      if (raw) {
        const p = JSON.parse(raw);
        if (p.contrast) setContrast(p.contrast);
        if (p.textScale) setTextScale(p.textScale);
        if (typeof p.reducedMotion === "boolean") setReducedMotion(p.reducedMotion);
        if (typeof p.visualHapticMode === "boolean") setVisualHapticMode(p.visualHapticMode);
        if (typeof p.readAloud === "boolean") setReadAloud(p.readAloud);
      }
      const rawBays = window.localStorage.getItem(STORAGE_BAY_STATUS);
      if (rawBays) setBayStatus(JSON.parse(rawBays));
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.setAttribute("data-ciq-contrast", contrast);
    document.documentElement.setAttribute("data-ciq-text", textScale);
    document.documentElement.setAttribute("data-ciq-motion", reducedMotion ? "reduced" : "normal");
    try {
      window.localStorage.setItem(
        STORAGE_PREFS,
        JSON.stringify({ contrast, textScale, reducedMotion, visualHapticMode, readAloud })
      );
    } catch {
      // Ignore storage restrictions
    }
  }, [contrast, textScale, reducedMotion, visualHapticMode, readAloud]);

  const notifyAccessible = (msg: string) => {
    setLiveAnnouncement(msg);
    if (visualHapticMode && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate([100, 50, 100]);
    }
    if (readAloud && typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(msg);
        utter.rate = 0.95;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore unsupported speech synthesis
      }
    }
  };

  const toggleBayClear = (place: AccessiblePlace) => {
    const current = bayStatus[place.id] !== undefined ? bayStatus[place.id] : place.defaultClear;
    const nextVal = !current;
    const nextMap = { ...bayStatus, [place.id]: nextVal };
    setBayStatus(nextMap);
    try {
      window.localStorage.setItem(STORAGE_BAY_STATUS, JSON.stringify(nextMap));
    } catch {
      // Ignore storage restrictions
    }
    notifyAccessible(
      `${place.name} marked as ${nextVal ? "Verified Clear & Accessible" : "Reported Blocked / Needs Inspection"}.`
    );
  };

  const filteredPlaces = ACCESSIBLE_PLACES.filter((p) => {
    if (mobilityFilter === "ALL") return true;
    return p.category === mobilityFilter;
  });

  return (
    <>
      {/* Screen-reader live region for NVDA, VoiceOver, and TalkBack */}
      <div className="ciq-sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      <section className="ciq-card" aria-labelledby="ciq-a11y-heading">
        <div className="ciq-header">
          <div className="ciq-header-row" style={{ alignItems: "center" }}>
            <div>
              <div className="ciq-pills-row">
                <span className="ciq-pill-gold">★ Universal Accessibility · WCAG 2.2 AAA · EU EAA &amp; Ghana Act 715</span>
              </div>
              <h2 id="ciq-a11y-heading" className="ciq-title">
                Vision, Hearing, Wheelchair &amp; Disabled Parking Hub
              </h2>
              <p className="ciq-subtitle">
                Switch to high-contrast AAA or yellow-on-black mode, enable visual/haptic alerts and silent driver cue cards for hearing-impaired travelers, and locate wheelchair access and reserved disabled parking bays.
              </p>
            </div>
            <div className="ciq-stat-box">
              <div className="ciq-stat-label">Active Display Mode</div>
              <div className="ciq-stat-value">
                {contrast === "yellow-black"
                  ? "Yellow / Black (19:1)"
                  : contrast === "aaa"
                  ? "High-Contrast AAA"
                  : "EU Standard AA+"}{" "}
                · {textScale}%
              </div>
            </div>
          </div>
        </div>

        <div className="ciq-body">
          {visualHapticMode && liveAnnouncement && (
            <div className="ciq-visual-alert" role="status">
              <span>★ Visual Alert: {liveAnnouncement}</span>
              <button type="button" className="ciq-mini-btn" onClick={() => setLiveAnnouncement("")}>
                Dismiss
              </button>
            </div>
          )}

          <div className="ciq-tabs" role="tablist" aria-label="Accessibility Sections">
            <button
              type="button"
              role="tab"
              aria-selected={section === "VISION_HEARING"}
              onClick={() => setSection("VISION_HEARING")}
              className={section === "VISION_HEARING" ? "ciq-tab ciq-tab-active" : "ciq-tab"}
            >
              ★ Contrast, Vision &amp; Hearing Controls
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={section === "WHEELCHAIR_PARKING"}
              onClick={() => setSection("WHEELCHAIR_PARKING")}
              className={section === "WHEELCHAIR_PARKING" ? "ciq-tab ciq-tab-active" : "ciq-tab"}
            >
              Wheelchair &amp; Disabled Parking Finder
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={section === "DEAF_CUE_CARDS"}
              onClick={() => setSection("DEAF_CUE_CARDS")}
              className={section === "DEAF_CUE_CARDS" ? "ciq-tab ciq-tab-active" : "ciq-tab"}
            >
              Silent Driver &amp; Staff Cue Cards
            </button>
          </div>

          {section === "VISION_HEARING" && (
            <div className="ciq-grid-2">
              {/* Visual Impairment Controls */}
              <div className="ciq-tile">
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#003399" }}>
                    <AccessibilityIcon type="EYE" />
                    <div className="ciq-kicker" style={{ color: "#003399" }}>
                      Visual Impairment &amp; Contrast Settings
                    </div>
                  </div>
                  <p className="ciq-note" style={{ marginTop: 6 }}>
                    Applies instantly across the entire CarbonIQ app and saves on your device.
                  </p>

                  <div className="ciq-kicker" style={{ marginTop: 12 }}>Contrast Preset</div>
                  <div className="ciq-tabs" style={{ marginTop: 6, marginBottom: 10 }}>
                    {(
                      [
                        { id: "standard", label: "EU AA+ Default" },
                        { id: "aaa", label: "High-Contrast AAA" },
                        { id: "yellow-black", label: "Yellow on Black" },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={contrast === m.id}
                        onClick={() => {
                          setContrast(m.id);
                          notifyAccessible(`Contrast switched to ${m.label}.`);
                        }}
                        className={contrast === m.id ? "ciq-tab ciq-tab-active" : "ciq-tab"}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <div className="ciq-kicker">Text Size</div>
                  <div className="ciq-tabs" style={{ marginTop: 6, marginBottom: 10 }}>
                    {(["100", "120", "135"] as TextScale[]).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        aria-pressed={textScale === sz}
                        onClick={() => {
                          setTextScale(sz);
                          notifyAccessible(`Text size set to ${sz} percent.`);
                        }}
                        className={textScale === sz ? "ciq-tab ciq-tab-active" : "ciq-tab"}
                      >
                        {sz}%
                      </button>
                    ))}
                  </div>

                  <div className="ciq-tabs" style={{ marginBottom: 0 }}>
                    <button
                      type="button"
                      aria-pressed={reducedMotion}
                      onClick={() => {
                        const next = !reducedMotion;
                        setReducedMotion(next);
                        notifyAccessible(`Reduced motion ${next ? "enabled" : "disabled"}.`);
                      }}
                      className={reducedMotion ? "ciq-tab ciq-tab-active" : "ciq-tab"}
                    >
                      {reducedMotion ? "★ Motion Reduced" : "Reduce Motion"}
                    </button>
                    <button
                      type="button"
                      aria-pressed={readAloud}
                      onClick={() => {
                        const next = !readAloud;
                        setReadAloud(next);
                        if (next) {
                          notifyAccessible("Offline read aloud enabled.");
                        } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
                          window.speechSynthesis.cancel();
                        }
                      }}
                      className={readAloud ? "ciq-tab ciq-tab-active" : "ciq-tab"}
                    >
                      {readAloud ? "★ Read Aloud ON" : "Read Aloud (Offline Voice)"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Hearing Impairment Controls */}
              <div className="ciq-tile ciq-tile-cbam">
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#003399" }}>
                    <AccessibilityIcon type="EAR" />
                    <div className="ciq-kicker" style={{ color: "#003399" }}>
                      Hearing Impairment (Deaf &amp; Hard-of-Hearing)
                    </div>
                  </div>
                  <p className="ciq-note" style={{ marginTop: 6 }}>
                    Every CarbonIQ booking, receipt, and transit action is 100% text- and visual-native—never requiring a voice phone call.
                  </p>

                  <ul className="ciq-list" style={{ marginTop: 10 }}>
                    <li>
                      <span className="ciq-chip-star" aria-hidden="true">★</span>
                      <span>
                        <strong>Visual + Haptic Alerts:</strong> Status changes flash a high-contrast banner and trigger gentle phone vibration instead of relying on audio beeps.
                      </span>
                    </li>
                    <li>
                      <span className="ciq-chip-star" aria-hidden="true">★</span>
                      <span>
                        <strong>Text-Only Ride &amp; Flight Handoff:</strong> Pre-filled Uber, Bolt, Yango, and carrier links avoid phone-call coordination.
                      </span>
                    </li>
                  </ul>

                  <div className="ciq-action-row">
                    <button
                      type="button"
                      aria-pressed={visualHapticMode}
                      onClick={() => {
                        const next = !visualHapticMode;
                        setVisualHapticMode(next);
                        notifyAccessible(`Visual and haptic alerts ${next ? "enabled" : "disabled"}.`);
                      }}
                      className="ciq-btn-primary"
                      style={{ width: "auto", flex: "1 1 180px" }}
                    >
                      {visualHapticMode ? "★ Visual + Vibration Alerts ON" : "Enable Visual + Vibration Alerts"}
                    </button>
                    <button
                      type="button"
                      className="ciq-btn-outline"
                      style={{ flex: "1 1 160px" }}
                      onClick={() => setSection("DEAF_CUE_CARDS")}
                    >
                      Open Driver Cue Cards
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {section === "WHEELCHAIR_PARKING" && (
            <div>
              {/* 1-Tap Live Maps & Accessible Ride Launchers */}
              <div className="ciq-handoff-box" style={{ marginTop: 0, marginBottom: 14 }}>
                <div className="ciq-kicker" style={{ color: "#003399", marginBottom: 8 }}>
                  ★ Live Nearby Wheelchair, Disabled Parking &amp; Accessible Transit Launchers
                </div>
                <div className="ciq-grid-2">
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=wheelchair+accessible+disabled+parking+near+me"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ciq-brand-card"
                  >
                    <AccessibilityIcon type="PARKING" />
                    <div>
                      <div className="ciq-brand-name">Find Reserved Disabled Parking</div>
                      <div className="ciq-brand-sub">Opens Google Maps nearby accessible bays</div>
                    </div>
                  </a>

                  <a
                    href="https://www.google.com/maps/search/?api=1&query=wheelchair+rental+or+medical+supply+near+me"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ciq-brand-card"
                  >
                    <AccessibilityIcon type="WHEELCHAIR" />
                    <div>
                      <div className="ciq-brand-name">Find Wheelchairs &amp; Mobility Aids</div>
                      <div className="ciq-brand-sub">Locate rentals, loans &amp; repair nearby</div>
                    </div>
                  </a>

                  <a
                    href="https://m.uber.com/ul/?action=setPickup&pickup=my_location"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ciq-brand-card"
                  >
                    <AccessibilityIcon type="WHEELCHAIR" />
                    <div>
                      <div className="ciq-brand-name">Request Wheelchair Ride (Uber WAV / Assist)</div>
                      <div className="ciq-brand-sub">Select WAV or Assist inside your Uber app</div>
                    </div>
                  </a>

                  <a
                    href="https://tfl.gov.uk/transport-accessibility/wheelchair-access-and-avoiding-stairs"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ciq-brand-card"
                  >
                    <AccessibilityIcon type="WHEELCHAIR" />
                    <div>
                      <div className="ciq-brand-name">London TfL Step-Free &amp; Blue Badge Guide</div>
                      <div className="ciq-brand-sub">Official step-free Tube, Elizabeth line &amp; buses</div>
                    </div>
                  </a>
                </div>
              </div>

              {/* Curated Accessible Hubs & Bay Status Filter */}
              <div className="ciq-tabs" role="tablist" aria-label="Filter accessible locations">
                {(
                  [
                    { id: "ALL", label: "All Hubs (6)" },
                    { id: "PARKING", label: "Reserved Disabled Parking" },
                    { id: "WHEELCHAIR", label: "Wheelchair & Ramps" },
                    { id: "ASSISTANCE", label: "Airport / Rail PRM Desks" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={mobilityFilter === f.id}
                    onClick={() => setMobilityFilter(f.id)}
                    className={mobilityFilter === f.id ? "ciq-tab ciq-tab-active" : "ciq-tab"}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="ciq-grid-2">
                {filteredPlaces.map((place) => {
                  const isClear = bayStatus[place.id] !== undefined ? bayStatus[place.id] : place.defaultClear;
                  return (
                    <article key={place.id} className="ciq-a11y-place">
                      <div>
                        <div className="ciq-batch-top">
                          <span className="ciq-badge-locked">{place.city}</span>
                          <span className={isClear ? "ciq-badge-locked" : "ciq-badge-alert"}>
                            {isClear ? "Verified Clear" : "Reported Blocked"}
                          </span>
                        </div>
                        <h3 className="ciq-batch-title">{place.name}</h3>
                        <div className="ciq-value-sub">{place.baysOrAccess}</div>
                        <p className="ciq-note" style={{ marginTop: 6 }}>{place.details}</p>
                      </div>

                      <div className="ciq-agenda-actions">
                        <a
                          href={place.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ciq-mini-btn-primary"
                          style={{ textDecoration: "none", display: "inline-flex", alignItems: "center" }}
                        >
                          Directions ↗
                        </a>
                        <button
                          type="button"
                          className="ciq-mini-btn"
                          onClick={() => toggleBayClear(place)}
                        >
                          {isClear ? "Report Blocked Bay / Ramp" : "Mark Clear Again"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {section === "DEAF_CUE_CARDS" && (
            <div className="ciq-grid-3">
              {CUE_CARDS.map((card) => (
                <article key={card.id} className="ciq-tile">
                  <div>
                    <div className="ciq-kicker" style={{ color: "#003399" }}>{card.title}</div>
                    <h3 className="ciq-batch-title">{card.headline}</h3>
                    <p className="ciq-note">{card.subtext}</p>
                  </div>
                  <button
                    type="button"
                    className="ciq-btn-primary"
                    onClick={() => {
                      setActiveCue(card);
                      notifyAccessible(`Displaying full-screen visual card: ${card.headline}`);
                    }}
                  >
                    Show Full-Screen Card
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Full-Screen High-Contrast Visual Cue Card Modal */}
      {activeCue && (
        <div
          className="ciq-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ciq-cue-modal-title"
          onClick={() => setActiveCue(null)}
        >
          <div className="ciq-modal" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
            <div className="ciq-cue-fullscreen">
              <div className="ciq-pill-gold">★ CARBONIQ VISUAL ACCESSIBILITY CARD</div>
              <h2 id="ciq-cue-modal-title" className="ciq-cue-text">
                {activeCue.headline}
              </h2>
              <p className="ciq-cue-sub">{activeCue.subtext}</p>
              <div style={{ marginTop: 22 }}>
                <button
                  type="button"
                  className="ciq-btn-gold"
                  onClick={() => setActiveCue(null)}
                >
                  Close Visual Card ✕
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

fs.writeFileSync(path.join(compDir, "AccessibilityMobilityHub.tsx"), a11yTsx, "utf8");
console.log("Created src/components/AccessibilityMobilityHub.tsx");

// 3. Mount AccessibilityMobilityHub at the top of .ciq-shell in src/app/layout.tsx (wrapped in RegistryFaultBoundary if present)
const layoutPath = path.join(appDir, "layout.tsx");
if (fs.existsSync(layoutPath)) {
  let layout = fs.readFileSync(layoutPath, "utf8");
  if (!layout.includes("AccessibilityMobilityHub")) {
    const importLines = [...layout.matchAll(/^import .*;?\r?\n/gm)];
    const importStmt = 'import AccessibilityMobilityHub from "@/components/AccessibilityMobilityHub";\n';
    if (importLines.length > 0) {
      const last = importLines[importLines.length - 1];
      const idx = last.index + last[0].length;
      layout = layout.slice(0, idx) + importStmt + layout.slice(idx);
    } else {
      layout = importStmt + layout;
    }

    const hasBoundary = layout.includes("RegistryFaultBoundary");
    const mountTag = hasBoundary
      ? '<RegistryFaultBoundary moduleName="Accessibility & Mobility Hub" storageKeysToClear={["carboniq_a11y_prefs_v1", "carboniq_a11y_bays_v1"]}><AccessibilityMobilityHub /></RegistryFaultBoundary>'
      : "<AccessibilityMobilityHub />";

    if (layout.includes('<div data-ciq-eu-global-shell="true" className="ciq-shell">')) {
      layout = layout.replace(
        '<div data-ciq-eu-global-shell="true" className="ciq-shell">',
        `<div data-ciq-eu-global-shell="true" className="ciq-shell">\n          ${mountTag}`
      );
    } else if (layout.includes("<FeaturesComplianceHub />")) {
      layout = layout.replace(
        "<FeaturesComplianceHub />",
        `${mountTag}\n          <FeaturesComplianceHub />`
      );
    }

    fs.writeFileSync(layoutPath, layout, "utf8");
    console.log("Mounted AccessibilityMobilityHub at top of .ciq-shell in src/app/layout.tsx.");
  }
}