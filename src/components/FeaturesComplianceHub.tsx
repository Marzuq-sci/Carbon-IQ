"use client";

import React, { useEffect, useState } from "react";

type HubTab = "FEATURES" | "REGULATIONS" | "SECURITY";

const APP_FEATURES = [
  {
    id: "corridors",
    title: "Cross-Corridor Mobility & Transit Portability",
    category: "EU · UK · Aviation · Ghana",
    summary:
      "One zero-custody cryptographic identity spanning EU corridors, London Oyster/TfL commutes, international flights, and Accra Rail / EV charging.",
    highlights: [
      "Separate currency & emission lanes (EUR, GBP, GHS)",
      "Aviation telemetry isolated from urban transit & CBAM",
      "Energy Commission licensed EV charger discovery",
    ],
  },
  {
    id: "cbam-ledger",
    title: "Two-Stage Verification Ledger (Secondary Metals)",
    category: "EU CBAM & DPP",
    summary:
      "Pairs collector gate logs with independent scrap-hub weighbridge confirmation so recycled iron, steel, and aluminium provenance stays tamper-resistant.",
    highlights: [
      "Dedicated exclusively to CBAM-covered secondary metals",
      "Dual-stage Gate + Hub lock prevents inflated claims",
      "Structured pre-audit exports for accredited verifiers",
    ],
  },
  {
    id: "epa-packaging-air",
    title: "Post-Styrofoam Packaging & Calibrated Air Telemetry",
    category: "Ghana EPA Wedge",
    summary:
      "Tracks 7 post-EPS packaging classes, meal-price shifts, and thermal leakage alongside humidity-corrected ambient PM2.5 baselines.",
    highlights: [
      "Downstream zone audits remove vendor self-reporting bias",
      "48–72h co-location calibration removes coastal humidity drift",
      "Strictly separated from EU CBAM metal streams",
    ],
  },
  {
    id: "offline-pqc",
    title: "Offline-First Static PWA, Android APK & PQC Vault",
    category: "Zero-Custody Security",
    summary:
      "Runs smoothly in Airplane Mode with deterministic event_uuid receipts and hybrid post-quantum encryption for linked payout destinations.",
    highlights: [
      "RSA-2048 OAEP + NIST FIPS 203 ML-KEM-768 + AES-256-GCM",
      "Zero-PIN non-custodial linking for MoMo & bank payouts",
      "Deterministic event_uuid prevents duplicate sync records",
    ],
  },
];

const REGULATORY_ALIGNMENTS = [
  {
    id: "eu-cbam",
    framework: "EU CBAM (Definitive Regime 2026) & UK CBAM (2027)",
    jurisdiction: "European Union & UK",
    featureMapping: "Two-Stage Weighbridge Ledger (Iron, Steel, Aluminium)",
    alignment:
      "Captures timestamped source mass and origin records for recycled scrap metals so exporters and EU importers can document actual lower-carbon inputs instead of punitive default values.",
    boundary:
      "Excludes household plastics, food packs, and commutes, and never replaces EU-accredited third-party verifiers or customs declarants.",
  },
  {
    id: "eu-dpp-gdpr",
    framework: "EU / UK GDPR & Digital Product Passport (DPP)",
    jurisdiction: "EU Single Market & UK",
    featureMapping: "Role-Scoped Lenses & Portable PQC Identity",
    alignment:
      "Enforces need-to-know data minimization: collectors see nearby jobs, hubs see weighbridge batches, and authorities see anonymized zone aggregates with zero personal identifiers.",
    boundary:
      "No raw TfL/Oyster travel histories, household addresses, or private commercial prices are exposed on regulator dashboards.",
  },
  {
    id: "bog-act-987",
    framework: "Bank of Ghana Payment Systems & Services Act (Act 987)",
    jurisdiction: "Ghana",
    featureMapping: "Zero-PIN Encrypted MoMo & Bank Payout Linking",
    alignment:
      "Encrypts payout destinations on-device without custody of funds. Live settlement routes through licensed Ghanaian PSPs or direct on-site cash/MoMo agreement.",
    boundary:
      "Never asks for or stores MoMo PINs or banking credentials, and never operates as an unlicensed stored-value wallet.",
  },
  {
    id: "ghana-epa",
    framework: "Ghana EPA Styrofoam (EPS) Ban & Air Quality Standards",
    jurisdiction: "Ghana",
    featureMapping: "7-Class Packaging Audits & Humidity-Calibrated PM2.5",
    alignment:
      "Monitors post-EPS substitution mixes, surcharge inflation, and reference-calibrated ambient PM2.5 across campus and municipal zones.",
    boundary:
      "Publishes zone-level statistical summaries only; never targets individual vendors or mixes local waste into EU CBAM.",
  },
  {
    id: "nist-pqc-csp",
    framework: "NIST FIPS 203 (ML-KEM-768) & Strict Web/APK Hardening",
    jurisdiction: "Global AppSec Standard",
    featureMapping: "Hybrid PQC Envelope, Hash-Locked CSP & Static APK",
    alignment:
      "Protects payout payloads against Harvest-Now-Decrypt-Later attacks using ML-KEM-768 + RSA-2048 OAEP + AES-256-GCM, SHA-256 CSP script hashes, and zero cleartext HTTP.",
    boundary:
      "Private decryption keys remain isolated offline in an encrypted scrypt + AES-256-GCM vault—never bundled in client code or Git.",
  },
];

const SECURITY_CONTROLS = [
  {
    label: "Post-Quantum Envelope",
    value: "RSA-2048 OAEP + ML-KEM-768 + AES-256-GCM",
    detail: "Ciphertext-bound HKDF-SHA-256 combiner defends against classical and Shor-class attacks.",
  },
  {
    label: "Content Security Policy",
    value: "Strict SHA-256 Hash-Locked CSP",
    detail: "Inline script hashes computed at build time; zero unsafe-eval or cleartext HTTP.",
  },
  {
    label: "Zero-PIN & Zero-Custody",
    value: "No PINs · No Held Funds",
    detail: "Client never requests PINs or banking passwords and never holds user balances.",
  },
  {
    label: "Offline Idempotency",
    value: "Deterministic event_uuid",
    detail: "Offline queues sync cleanly without losing events or double-counting records.",
  },
];

function ModalTabsContent({
  activeTab,
  setActiveTab,
}: {
  activeTab: HubTab;
  setActiveTab: (tab: HubTab) => void;
}) {
  return (
    <div>
      <div className="ciq-tabs" role="tablist" aria-label="Features and Regulatory Alignment Tabs">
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
              className={selected ? "ciq-tab ciq-tab-active" : "ciq-tab"}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "FEATURES" && (
        <div className="ciq-grid-2">
          {APP_FEATURES.map((feat) => (
            <article key={feat.id} className="ciq-tile">
              <div>
                <div className="ciq-batch-top">
                  <span className="ciq-badge-locked">{feat.category}</span>
                </div>
                <h3 className="ciq-batch-title">{feat.title}</h3>
                <p className="ciq-note">{feat.summary}</p>
                <ul className="ciq-list">
                  {feat.highlights.map((item) => (
                    <li key={item}>
                      <span className="ciq-chip-star" aria-hidden="true">★</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeTab === "REGULATIONS" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {REGULATORY_ALIGNMENTS.map((reg) => (
            <article key={reg.id} className="ciq-reg-card">
              <div className="ciq-batch-top" style={{ flexWrap: "wrap" }}>
                <div>
                  <h3 className="ciq-batch-title" style={{ marginTop: 0 }}>{reg.framework}</h3>
                  <div className="ciq-value-sub">Feature: {reg.featureMapping}</div>
                </div>
                <span className="ciq-badge-locked">{reg.jurisdiction}</span>
              </div>
              <div className="ciq-grid-2">
                <div className="ciq-reg-subbox">
                  <div className="ciq-kicker" style={{ color: "#003399" }}>How CarbonIQ Aligns</div>
                  <p className="ciq-note" style={{ marginTop: 4, color: "#0B1B36" }}>{reg.alignment}</p>
                </div>
                <div className="ciq-reg-subbox-alt">
                  <div className="ciq-kicker" style={{ color: "#003399" }}>Honest Scope Boundary</div>
                  <p className="ciq-note" style={{ marginTop: 4, color: "#0B1B36" }}>{reg.boundary}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeTab === "SECURITY" && (
        <div className="ciq-grid-2">
          {SECURITY_CONTROLS.map((ctrl) => (
            <div key={ctrl.label} className="ciq-tile">
              <div>
                <div className="ciq-kicker">{ctrl.label}</div>
                <div className="ciq-mono-id" style={{ marginTop: 6 }}>{ctrl.value}</div>
                <p className="ciq-note" style={{ marginTop: 6 }}>{ctrl.detail}</p>
              </div>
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

  const openWithTab = (tab: HubTab) => {
    setActiveTab(tab);
    setModalOpen(true);
  };

  return (
    <>
      {/* Sleek Compact Compliance Card (Keeps Mobile Home Screen Uncluttered) */}
      <section className="ciq-card">
        <div className="ciq-header">
          <div className="ciq-header-row" style={{ alignItems: "center" }}>
            <div>
              <div className="ciq-pills-row">
                <span className="ciq-pill-gold">★ Platform Capabilities &amp; Regulatory Alignment</span>
              </div>
              <h2 className="ciq-title">App Features &amp; Regulatory Compliance Guide</h2>
              <p className="ciq-subtitle">
                Mapped to EU CBAM, GDPR/DPP, Bank of Ghana Act 987, Ghana EPA, and NIST FIPS 203 ML-KEM-768 with explicit non-overclaiming boundaries.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openWithTab("REGULATIONS")}
              className="ciq-btn-gold"
            >
              Inspect Full Guide ↗
            </button>
          </div>
        </div>

        <div className="ciq-body" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="ciq-chip-row">
            <span className="ciq-chip"><span className="ciq-chip-star">★</span> EU CBAM 2026</span>
            <span className="ciq-chip"><span className="ciq-chip-star">★</span> GDPR &amp; DPP</span>
            <span className="ciq-chip"><span className="ciq-chip-star">★</span> BoG Act 987 Zero-PIN</span>
            <span className="ciq-chip"><span className="ciq-chip-star">★</span> Ghana EPA EPS &amp; PM2.5</span>
            <span className="ciq-chip"><span className="ciq-chip-star">★</span> NIST ML-KEM-768</span>
          </div>

          <div className="ciq-tabs" style={{ marginBottom: 0 }}>
            <button type="button" className="ciq-tab" onClick={() => openWithTab("FEATURES")}>
              View App Features (4)
            </button>
            <button type="button" className="ciq-tab ciq-tab-active" onClick={() => openWithTab("REGULATIONS")}>
              ★ View Regulatory Alignment (5)
            </button>
            <button type="button" className="ciq-tab" onClick={() => openWithTab("SECURITY")}>
              Security &amp; Privacy Proofs
            </button>
          </div>
        </div>
      </section>

      {/* Floating Quick-Access Button */}
      <button
        type="button"
        onClick={() => openWithTab("REGULATIONS")}
        className="ciq-fab"
        aria-label="Open App Features and Regulatory Alignment Window"
      >
        <span style={{ color: "#FFCC00" }} aria-hidden="true">★</span>
        <span>Features &amp; Regulations</span>
      </button>

      {/* Full Tabbed Pop-Out Window */}
      {modalOpen && (
        <div
          className="ciq-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ciq-features-modal-title"
          onClick={() => setModalOpen(false)}
        >
          <div className="ciq-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ciq-header">
              <div className="ciq-header-row" style={{ alignItems: "center" }}>
                <div>
                  <div className="ciq-pills-row" style={{ marginBottom: 6 }}>
                    <span className="ciq-pill-gold">★ CarbonIQ Compliance Window</span>
                  </div>
                  <h2 id="ciq-features-modal-title" className="ciq-title" style={{ fontSize: 17 }}>
                    App Features &amp; Regulatory Alignment
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="ciq-btn-gold"
                  aria-label="Close window"
                >
                  Close ✕
                </button>
              </div>
            </div>
            <div className="ciq-modal-scroll">
              <ModalTabsContent activeTab={activeTab} setActiveTab={setActiveTab} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
