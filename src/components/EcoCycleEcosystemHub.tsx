"use client";

import React, { useState } from "react";

type EcosystemCategory = "all" | "sister" | "food" | "mobility" | "recycling";

interface EcosystemProject {
  id: string;
  name: string;
  tagline: string;
  category: Exclude<EcosystemCategory, "all">;
  relationBadge: "Sister Platform · Live" | "External Ecosystem Reference";
  location: string;
  impactLink: string;
  url: string;
  accent: string;
  ctaLabel: string;
}

const ECOSYSTEM_PROJECTS: EcosystemProject[] = [
  {
    id: "ecocycle",
    name: "EcoCycle",
    tagline:
      "CarbonIQ's sister AI waste-classification and circular-recovery app. Photograph plastics, metals, or e-waste, connect with roaming collectors, and lock two-stage hub weighbridge & CBAM scrap provenance.",
    category: "sister",
    relationBadge: "Sister Platform · Live",
    location: "Accra & Ghana · Web + Android APK",
    impactLink: "Inorganic recycling, roaming collectors & CBAM scrap verification",
    url: "https://eco-cycle-app-iota.vercel.app/",
    accent: "#10b981",
    ctaLabel: "Open EcoCycle App",
  },
  {
    id: "akofresh",
    name: "AkoFresh",
    tagline:
      "Solar-powered cold-storage preservation for smallholder farmers and market traders—cutting post-harvest food spoilage before organic produce rots into landfill methane (CH4).",
    category: "food",
    relationBadge: "External Ecosystem Reference",
    location: "Kumasi & Ghana",
    impactLink: "Green cold chain & upstream food-loss / CH4 prevention",
    url: "https://www.akofresh.com/",
    accent: "#f59e0b",
    ctaLabel: "Visit AkoFresh",
  },
  {
    id: "smarttransyt",
    name: "SmartTransyt",
    tagline:
      "Zero-emission electric commuter buses (electric trotros) operating in Ghana with cashless mobile-money settlement and USSD onboarding (*447*558#), cutting street-level diesel PM2.5.",
    category: "mobility",
    relationBadge: "External Ecosystem Reference",
    location: "Greater Accra, Ghana",
    impactLink: "Zero-tailpipe PM2.5 transit & clean commuter corridors",
    url: "https://www.smarttransit.io/",
    accent: "#38bdf8",
    ctaLabel: "Visit SmartTransyt",
  },
  {
    id: "kofa",
    name: "Kofa Swap & Go",
    tagline:
      "Swappable Kore2 lithium battery network (33 stations in Accra, 6 in Kumasi) delivering 2-minute battery swaps for electric motorcycles and clean off-grid backup energy.",
    category: "mobility",
    relationBadge: "External Ecosystem Reference",
    location: "Accra · Kumasi · Nairobi",
    impactLink: "Battery-as-a-Service EV mobility & VPP grid support",
    url: "https://www.kofa.co/",
    accent: "#a855f7",
    ctaLabel: "Visit Kofa",
  },
  {
    id: "solartaxi",
    name: "ST Mobility (SolarTaxi)",
    tagline:
      "Ghanaian electric vehicle assembly, fleet leasing, and service ecosystem spanning electric cars, delivery bikes, and urban buses with transparent local GHS pricing.",
    category: "mobility",
    relationBadge: "External Ecosystem Reference",
    location: "Accra · Kumasi · Takoradi · Tamale",
    impactLink: "Local EV fleet electrification & CO2 displacement",
    url: "https://solartaxi.co/",
    accent: "#06b6d4",
    ctaLabel: "Visit ST Mobility",
  },
  {
    id: "coliba",
    name: "Coliba Ghana",
    tagline:
      "Digital plastic-waste recovery platform connecting households, businesses, and women-inclusive waste-picker networks to recycle PET, HDPE, LDPE, and aluminium cans.",
    category: "recycling",
    relationBadge: "External Ecosystem Reference",
    location: "Accra, Ghana",
    impactLink: "Circular plastic recovery & inclusive waste-picker payouts",
    url: "https://www.coliba.com.gh/",
    accent: "#f43f5e",
    ctaLabel: "Visit Coliba Ghana",
  },
];

const CATEGORY_TABS: { id: EcosystemCategory; label: string }[] = [
  { id: "all", label: "All Projects (6)" },
  { id: "sister", label: "EcoCycle (Ours)" },
  { id: "food", label: "Cold Chain & Food" },
  { id: "mobility", label: "EV & Clean Transit" },
  { id: "recycling", label: "Circular Recycling" },
];

export default function EcoCycleEcosystemHub() {
  const [filter, setFilter] = useState<EcosystemCategory>("all");

  const visible = ECOSYSTEM_PROJECTS.filter((p) =>
    filter === "all" ? true : p.category === filter
  );

  return (
    <section
      id="ciq-ecosystem-hub"
      className="ciq-eco-hub"
      aria-labelledby="ciq-eco-hub-heading"
    >
      {/* Featured Direct EcoCycle Companion Banner */}
      <div className="ciq-eco-spotlight">
        <div className="ciq-eco-spotlight-copy">
          <div className="ciq-eco-pill-row">
            <span className="ciq-eco-pill ciq-eco-pill-live">
              Sister Platform · Live Web &amp; APK
            </span>
            <span className="ciq-eco-pill">Shared MRV &amp; CBAM Vision</span>
          </div>
          <h2 id="ciq-eco-hub-heading" className="ciq-eco-title">
            EcoCycle &amp; Connected Climate-Tech Ecosystem
          </h2>
          <p className="ciq-eco-subtitle">
            Jump straight into <strong>EcoCycle</strong> for AI waste &amp; scrap
            scanning, roaming collector dispatch, and hub weighbridge verification—or
            explore aligned Ghanaian green infrastructure initiatives across solar cold
            chains (<strong>AkoFresh</strong>), electric transit, battery swapping,
            and circular recycling.
          </p>
        </div>

        <div className="ciq-eco-spotlight-actions">
          <a
            href="https://eco-cycle-app-iota.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="ciq-eco-cta-primary"
          >
            <span>Launch EcoCycle App</span>
            <span aria-hidden="true">↗</span>
          </a>
          <div className="ciq-eco-quick-links">
            <a
              href="https://eco-cycle-app-iota.vercel.app/scan"
              target="_blank"
              rel="noopener noreferrer"
              className="ciq-eco-cta-secondary"
            >
              AI Scanner (/scan) ↗
            </a>
            <a
              href="https://eco-cycle-app-iota.vercel.app/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="ciq-eco-cta-secondary"
            >
              Hub Dashboard ↗
            </a>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="ciq-eco-filter-row" role="tablist" aria-label="Filter ecosystem projects">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={filter === tab.id}
            data-active={filter === tab.id ? "true" : "false"}
            onClick={() => setFilter(tab.id)}
            className="ciq-eco-filter-btn"
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Ecosystem Cards Grid */}
      <div className="ciq-eco-grid">
        {visible.map((project) => (
          <article
            key={project.id}
            className="ciq-eco-card"
            style={{ borderTopColor: project.accent }}
          >
            <div className="ciq-eco-card-head">
              <h3 className="ciq-eco-card-title">{project.name}</h3>
              <span
                className={
                  project.category === "sister"
                    ? "ciq-eco-badge ciq-eco-badge-sister"
                    : "ciq-eco-badge"
                }
              >
                {project.relationBadge}
              </span>
            </div>

            <div className="ciq-eco-card-meta">{project.location}</div>
            <p className="ciq-eco-card-desc">{project.tagline}</p>

            <div className="ciq-eco-card-foot">
              <span className="ciq-eco-impact">{project.impactLink}</span>
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ciq-eco-link-btn"
              >
                {project.ctaLabel} ↗
              </a>
            </div>
          </article>
        ))}
      </div>

      <p className="ciq-eco-footnote">
        <strong>Directory note:</strong> EcoCycle is CarbonIQ&apos;s live companion
        application. AkoFresh, SmartTransyt, Kofa, ST Mobility (SolarTaxi), and Coliba
        Ghana are independent external organizations listed here as aligned
        climate-infrastructure references and potential corridor collaborators.
      </p>
    </section>
  );
}
