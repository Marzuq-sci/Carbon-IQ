import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const appDir = path.join(root, "src", "app");
const compDir = path.join(root, "src", "components");
fs.mkdirSync(compDir, { recursive: true });

const componentCode = `"use client";

import React, { useEffect, useState } from "react";

type HubTab = "FEATURES" | "REGULATIONS" | "SECURITY";

interface AppFeatureSpec {
  id: string;
  title: string;
  category: string;
  summary: string;
  highlights: string[];
}

interface RegulationSpec {
  id: string;
  framework: string;
  jurisdiction: string;
  featureMapping: string;
  alignment: string;
  boundary: string;
}

const APP_FEATURES: AppFeatureSpec[] = [
  {
    id: "corridors",
    title: "Cross-Corridor Mobility & Transit Portability",
    category: "UK · Aviation · Ghana · EU",
    summary:
      "One zero-custody cryptographic identity spanning London Oyster/TfL commutes, international flights (LHR <-> ACC / EU), Accra ride-hail & Ghana Rail (GRDA), and EU industrial corridors.",
    highlights: [
      "Separate currency & emission lanes (GBP, EUR, GHS)",
      "Aviation telemetry kept strictly isolated from urban transit & CBAM",
      "Energy Commission licensed EV charging & battery-swap discovery",
    ],
  },
  {
    id: "cbam-ledger",
    title: "Two-Stage Verification Ledger (Secondary Metals)",
    category: "EU CBAM & DPP Readiness",
    summary:
      "Pairs initial collector/gate intake logs with independent scrap-hub weighbridge confirmation so batch mass and origin records stay tamper-resistant.",
    highlights: [
      "Covers secondary iron, steel, and aluminium scrap streams",
      "Dual-stage lock (Gate + Hub Weighbridge) prevents inflated claims",
      "Structured pre-audit exports ready for accredited verifiers",
    ],
  },
  {
    id: "epa-packaging-air",
    title: "Post-Styrofoam Packaging & Calibrated Air Telemetry",
    category: "Ghana Civic & Environmental Wedge",
    summary:
      "Tracks 7 post-EPS packaging classes, meal-price shifts, and thermal leakage alongside humidity-corrected ambient PM2.5 baselines.",
    highlights: [
      "Downstream zone audits remove vendor self-reporting bias",
      "Co-location calibration (48-72h) corrects coastal humidity drift",
      "Strictly separated from EU CBAM metal compliance streams",
    ],
  },
  {
    id: "offline-pqc",
    title: "Offline-First Static PWA, Android APK & PQC Vault",
    category: "Frugal Compute & Zero-Custody",
    summary:
      "Runs smoothly in Airplane Mode with deterministic event_uuid receipts and hybrid post-quantum encryption for linked payout destinations.",
    highlights: [
      "Hybrid RSA-2048 OAEP + NIST FIPS 203 ML-KEM-768 + AES-256-GCM",
      "Zero-PIN non-custodial linking for MoMo & Ghana bank payouts",
      "Deterministic event_uuid prevents double-counting after reconnect",
    ],
  },
];

const REGULATORY_ALIGNMENTS: RegulationSpec[] = [
  {
    id: "eu-cbam",
    framework: "EU CBAM (Definitive Regime 2026) & UK CBAM (2027)",
    jurisdiction: "European Union & United Kingdom",
    featureMapping: "Two-Stage Weighbridge Ledger (Iron, Steel, Aluminium)",
    alignment:
      "Captures timestamped source mass and origin records for recycled scrap metals so exporters and EU importers can document actual lower-carbon inputs instead of falling back on punitive default values.",
    boundary:
      "Does NOT apply to household plastics, food packs, or urban commutes, and never replaces EU-accredited third-party verifiers or customs declarants.",
  },
  {
    id: "eu-dpp-gdpr",
    framework: "EU / UK GDPR & Digital Product Passport (DPP)",
    jurisdiction: "EU Single Market & UK",
    featureMapping: "Role-Scoped Lenses & Portable PQC Identity",
    alignment:
      "Applies need-to-know data minimization by design: collectors see nearby loads, hubs see weighbridge batches, and authorities see anonymized zone aggregates with zero personal identifiers.",
    boundary:
      "No raw TfL/Oyster travel histories, household addresses, or private commercial prices are exposed on regulator views.",
  },
  {
    id: "bog-act-987",
    framework: "Bank of Ghana Payment Systems & Services Act (Act 987)",
    jurisdiction: "Ghana",
    featureMapping: "Zero-PIN Encrypted MoMo & Bank Payout Linking",
    alignment:
      "Encrypts payout destinations on-device without taking custody of funds. Live settlement executes via licensed Ghanaian PSPs (Paystack, Hubtel, MTN MoMo Open API / GhIPSS) or direct on-site cash/MoMo.",
    boundary:
      "Never asks for or stores MoMo PINs or banking credentials, and never operates as an unlicensed stored-value wallet or bank.",
  },
  {
    id: "ghana-epa",
    framework: "Ghana EPA Styrofoam (EPS) Ban & Air Quality Standards",
    jurisdiction: "Ghana",
    featureMapping: "7-Class Packaging Audits & Humidity-Calibrated PM2.5",
    alignment:
      "Monitors post-EPS substitution mixes, surcharge inflation, and reference-calibrated ambient PM2.5 across campus and municipal zones regardless of phased transition timelines.",
    boundary:
      "Publishes zone-level statistical summaries only; never targets individual food vendors or mixes local waste into EU CBAM.",
  },
  {
    id: "nist-pqc-csp",
    framework: "NIST FIPS 203 (ML-KEM-768) & Strict Web/APK Hardening",
    jurisdiction: "Global Cryptographic & AppSec Standard",
    featureMapping: "Hybrid PQC Envelope, Hash-Locked CSP & Static Capacitor APK",
    alignment:
      "Defends linked settlement payloads against Harvest-Now-Decrypt-Later threats using ML-KEM-768 + RSA-2048 OAEP + AES-256-GCM, with SHA-256 script-hash CSP and cleartext HTTP disabled.",
    boundary:
      "Private decryption keys remain isolated offline in an encrypted scrypt + AES-256-GCM vault—never bundled in client code or Git.",
  },
];

const SECURITY_CONTROLS = [
  {
    label: "Post-Quantum Envelope",
    value: "RSA-2048 OAEP + ML-KEM-768 + AES-256-GCM",
    detail: "Ciphertext-bound HKDF-SHA-256 combiner blocks classical and Shor-class attacks.",
  },
  {
    label: "Content Security Policy",
    value: "Strict SHA-256 Hash-Locked CSP",
    detail: "Every inline script hash is computed at build time; zero unsafe-eval or cleartext HTTP.",
  },
  {
    label: "Zero-PIN & Zero-Custody",
    value: "No PINs · No Held Funds",
    detail: "Client never requests PINs or credentials and never holds user balances.",
  },
  {
    label: "Offline Idempotency",
    value: "Deterministic event_uuid",
    detail: "Offline queues sync cleanly without losing records or double-counting events.",
  },
];

function HubContent({
  activeTab,
  setActiveTab,
}: {
  activeTab: HubTab;
  setActiveTab: (tab: HubTab) => void;
}) {
  return (
    <div>
      <div
        role="tablist"
        aria-label="CarbonIQ Features and Regulatory Alignment"
        className="flex flex-wrap gap-2 border-b border-[#C5D5EC] pb-3 dark:border-[#1E3A6E]"
      >
        {(
          [
            { key: "FEATURES", label: "App Features (4)" },
            { key: "REGULATIONS", label: "★ Regulatory Alignment (5)" },
            { key: "SECURITY", label: "Security & Privacy Proofs" },
          ] as const
        ).map((tab) => {
          const selected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.key)}
              className={
                selected
                  ? "min-h-[40px] rounded-md bg-[#003399] px-3.5 py-2 text-xs font-semibold text-[#FFCC00] ring-1 ring-[#FFCC00]"
                  : "min-h-[40px] rounded-md border border-[#C5D5EC] bg-[#F2F6FC] px-3.5 py-2 text-xs font-medium text-[#003399] hover:bg-[#E6EEF9] dark:border-[#24437A] dark:bg-[#10203E] dark:text-[#DCE7FA] dark:hover:bg-[#172C54]"
              }
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "FEATURES" && (
        <div className="mt-4 grid gap-3.5 md:grid-cols-2">
          {APP_FEATURES.map((feat) => (
            <article
              key={feat.id}
              className="rounded-lg border border-[#C5D5EC] bg-[#F2F6FC] p-4 dark:border-[#24437A] dark:bg-[#0F1F3D]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#003399] dark:text-white">
                  {feat.title}
                </h3>
                <span className="rounded-full bg-[#003399] px-2.5 py-0.5 text-[11px] font-semibold text-[#FFCC00]">
                  {feat.category}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#475A78] dark:text-[#C5D5EC]">
                {feat.summary}
              </p>
              <ul className="mt-3 space-y-1.5 text-xs text-[#0B1B36] dark:text-[#EAF1FB]">
                {feat.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-0.5 text-[#0044B8] dark:text-[#FFCC00]" aria-hidden="true">
                      ★
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}

      {activeTab === "REGULATIONS" && (
        <div className="mt-4 space-y-3">
          {REGULATORY_ALIGNMENTS.map((reg) => (
            <article
              key={reg.id}
              className="rounded-lg border border-[#C5D5EC] bg-[#F2F6FC] p-4 dark:border-[#24437A] dark:bg-[#0F1F3D]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-[#003399] dark:text-white">
                    {reg.framework}
                  </h3>
                  <p className="text-xs font-medium text-[#0044B8] dark:text-[#FFCC00]">
                    Feature: {reg.featureMapping}
                  </p>
                </div>
                <span className="rounded-md border border-[#C5D5EC] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#003399] dark:border-[#274A8A] dark:bg-[#091326] dark:text-[#DCE7FA]">
                  {reg.jurisdiction}
                </span>
              </div>
              <div className="mt-3 grid gap-2.5 md:grid-cols-2">
                <div className="rounded-md border border-[#C5D5EC] bg-white p-3 dark:border-[#1E3A6E] dark:bg-[#091326]">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-[#003399] dark:text-[#FFCC00]">
                    How CarbonIQ Aligns
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#0B1B36] dark:text-[#DCE7FA]">
                    {reg.alignment}
                  </p>
                </div>
                <div className="rounded-md border border-[#B8CBE8] bg-[#E6EEF9] p-3 dark:border-[#274A8A] dark:bg-[#13264B]">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-[#003399] dark:text-[#FFCC00]">
                    Honest Scope Boundary
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#0B1B36] dark:text-[#EAF1FB]">
                    {reg.boundary}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeTab === "SECURITY" && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 ciq-tabular">
          {SECURITY_CONTROLS.map((ctrl) => (
            <div
              key={ctrl.label}
              className="rounded-lg border border-[#C5D5EC] bg-[#F2F6FC] p-4 dark:border-[#24437A] dark:bg-[#0F1F3D]"
            >
              <div className="text-xs font-medium text-[#475A78] dark:text-[#9EB6D4]">
                {ctrl.label}
              </div>
              <div className="mt-1 font-mono text-xs font-semibold text-[#003399] dark:text-[#FFCC00]">
                {ctrl.value}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#0B1B36] dark:text-[#DCE7FA]">
                {ctrl.detail}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function FeaturesComplianceHub() {
  const [activeTab, setActiveTab] = useState<HubTab>("REGULATIONS");
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  return (
    <>
      {/* Embedded Tabbed Section */}
      <section className="overflow-hidden rounded-xl border border-[#C5D5EC] bg-white text-[#0B1B36] dark:border-[#1E3A6E] dark:bg-[#091326] dark:text-[#EAF1FB]">
        <div className="ciq-eu-banner p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="ciq-eu-pill">★ Platform Capabilities &amp; Regulatory Alignment</span>
              <h2 className="mt-2.5 text-lg font-semibold text-white">
                App Features &amp; Regulatory Compliance Guide
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-[#DCE7FA]">
                Inspect every CarbonIQ capability alongside the exact EU, UK, Ghanaian, and cryptographic
                standards it aligns with—and the strict boundaries it refuses to overclaim.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="min-h-[44px] rounded-lg border border-[#FFCC00] bg-[#001F5C] px-4 py-2 text-xs font-semibold text-[#FFCC00] hover:bg-[#0044B8] hover:text-white"
            >
              Open Full Window ↗
            </button>
          </div>
        </div>

        <div className="p-5">
          <HubContent activeTab={activeTab} setActiveTab={setActiveTab} />
        </div>
      </section>

      {/* Floating Quick-Access Button */}
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className="fixed bottom-5 right-5 z-40 flex min-h-[44px] items-center gap-2 rounded-full border-2 border-[#FFCC00] bg-[#003399] px-4 py-2.5 text-xs font-semibold text-white shadow-lg hover:bg-[#0044B8]"
        aria-label="Open App Features and Regulatory Alignment Window"
      >
        <span className="text-[#FFCC00]" aria-hidden="true">★</span>
        <span>Features &amp; Regulations</span>
      </button>

      {/* Pop-Out Modal Window */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#091326]/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ciq-features-modal-title"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="max-h-[88vh] w-full max-w-4xl overflow-hidden rounded-xl border border-[#FFCC00]/60 bg-white text-[#0B1B36] shadow-2xl dark:bg-[#091326] dark:text-[#EAF1FB]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ciq-eu-banner flex items-center justify-between gap-3 px-5 py-4">
              <div>
                <span className="ciq-eu-pill">★ CarbonIQ Architecture &amp; Compliance Window</span>
                <h2 id="ciq-features-modal-title" className="mt-1.5 text-base font-semibold text-white">
                  App Features &amp; Regulatory Alignment
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close Features and Regulations window"
                className="min-h-[40px] min-w-[40px] rounded-md border border-[#FFCC00]/70 bg-[#001F5C] px-3 py-1.5 text-xs font-semibold text-[#FFCC00] hover:bg-[#0044B8] hover:text-white"
              >
                Close ✕
              </button>
            </div>
            <div className="max-h-[calc(88vh-92px)] overflow-y-auto p-5">
              <HubContent activeTab={activeTab} setActiveTab={setActiveTab} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
`;

fs.writeFileSync(path.join(compDir, "FeaturesComplianceHub.tsx"), componentCode, "utf8");
console.log("Created src/components/FeaturesComplianceHub.tsx");

// Wire into src/app/layout.tsx cleanly (idempotent)
const layoutPath = path.join(appDir, "layout.tsx");
if (fs.existsSync(layoutPath)) {
  let layout = fs.readFileSync(layoutPath, "utf8");

  if (!layout.includes("FeaturesComplianceHub")) {
    const importLines = [...layout.matchAll(/^import .*;?\r?\n/gm)];
    const importStmt = 'import FeaturesComplianceHub from "@/components/FeaturesComplianceHub";\n';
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
        "<FeaturesComplianceHub />\n          <GlobalCorridorPortability />"
      );
    } else if (layout.includes("{children}")) {
      layout = layout.replace(
        "{children}",
        `{children}\n        <div className="mx-auto max-w-6xl px-4 pb-8 pt-2">\n          <FeaturesComplianceHub />\n        </div>`
      );
    }

    fs.writeFileSync(layoutPath, layout, "utf8");
    console.log("Mounted FeaturesComplianceHub in src/app/layout.tsx");
  } else {
    console.log("FeaturesComplianceHub already mounted in src/app/layout.tsx");
  }
}