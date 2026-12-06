"use client";

import React, { useMemo, useState } from "react";

type EcosystemCategory =
  | "all"
  | "sister"
  | "upcycling"
  | "organics"
  | "mobility"
  | "air_energy";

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

// Swap in UpCycle Ghana's direct web/Instagram URL here anytime if you have an official handle
const UPCYCLE_GHANA_URL =
  "https://www.gsma.com/solutions-and-impact/connectivity-for-good/mobile-for-development/impact-report/climate/";

const ECOSYSTEM_PROJECTS: EcosystemProject[] = [
  {
    id: "ecocycle",
    name: "EcoCycle",
    tagline:
      "CarbonIQ's live sister AI waste-classification and circular-recovery app. Photograph plastics, metals, or e-waste, connect with roaming collectors, and lock two-stage hub weighbridge & CBAM scrap provenance.",
    category: "sister",
    relationBadge: "Sister Platform · Live",
    location: "Accra & Ghana · Web + Android APK",
    impactLink: "Inorganic recycling, roaming collectors & CBAM scrap verification",
    url: "https://eco-cycle-app-iota.vercel.app/",
    accent: "#10b981",
    ctaLabel: "Open EcoCycle App",
  },
  {
    id: "upcycle-ghana",
    name: "UpCycle Ghana",
    tagline:
      "Local Ghanaian upcycling initiative transforming textile and material waste into insulation, household goods, and fashion accessories—highlighted alongside Ghana's circular innovators by GSMA and local press.",
    category: "upcycling",
    relationBadge: "External Ecosystem Reference",
    location: "Ghana",
    impactLink: "Textile & material upcycling into value-added local goods",
    url: UPCYCLE_GHANA_URL,
    accent: "#14b8a6",
    ctaLabel: "Read GSMA Profile",
  },
  {
    id: "recycle-up-ghana",
    name: "Recycle Up! Ghana",
    tagline:
      "Empowers young entrepreneurs, women, and students across Ghana to reduce, reuse, and recycle through grassroots circular-economy education and community recovery programs.",
    category: "upcycling",
    relationBadge: "External Ecosystem Reference",
    location: "Accra & Kumasi, Ghana",
    impactLink: "Youth circular entrepreneurship & plastic recovery training",
    url: "https://recycleupghana.org/",
    accent: "#22c55e",
    ctaLabel: "Visit Recycle Up! Ghana",
  },
  {
    id: "trashy-bags-africa",
    name: "Trashy Bags Africa",
    tagline:
      "Pioneering Accra upcycling enterprise that has collected and transformed over 33 million plastic water sachets and waste pieces into durable bags, backpacks, and accessories while employing local artisans.",
    category: "upcycling",
    relationBadge: "External Ecosystem Reference",
    location: "Accra, Ghana",
    impactLink: "33M+ plastic sachets upcycled & artisan job creation",
    url: "https://www.trashybagsafrica.com/",
    accent: "#ec4899",
    ctaLabel: "Visit Trashy Bags Africa",
  },
  {
    id: "mckingtorch-africa",
    name: "Mckingtorch Africa",
    tagline:
      "East Legon social enterprise tackling plastic pollution by converting discarded plastics into footwear, accessories, and urban environmental installations across Ghana.",
    category: "upcycling",
    relationBadge: "External Ecosystem Reference",
    location: "East Legon, Accra",
    impactLink: "Plastic-to-footwear upcycling & urban sustainability",
    url: "https://mckingtorchafrica.org/",
    accent: "#f97316",
    ctaLabel: "Visit Mckingtorch Africa",
  },
  {
    id: "environment360",
    name: "Environment360",
    tagline:
      "Operates the Green Complex in Dodowa—delivering hands-on green-skills bootcamps, circular product prototyping, eco-packaging, and waste-to-wealth entrepreneurship for youth and women.",
    category: "upcycling",
    relationBadge: "External Ecosystem Reference",
    location: "Dodowa & Accra, Ghana",
    impactLink: "Circular economy learning labs & green job skills",
    url: "https://environment360gh.org/",
    accent: "#84cc16",
    ctaLabel: "Visit Environment360",
  },
  {
    id: "the-or-foundation",
    name: "The Or Foundation",
    tagline:
      "Accra-based justice-led circular economy working in solidarity with Kantamanto Market on textile waste collection, beach microplastic/air monitoring, and locally built material transformation machinery.",
    category: "upcycling",
    relationBadge: "External Ecosystem Reference",
    location: "Kantamanto, Accra",
    impactLink: "Textile circularity, coastal cleanup & citizen air/water science",
    url: "https://theor.org/work",
    accent: "#e11d48",
    ctaLabel: "Visit The Or Foundation",
  },
  {
    id: "plastic-punch",
    name: "Plastic Punch",
    tagline:
      "Accra NGO fighting coastal and marine plastic pollution through beach cleanups, turtle-habitat protection, waste audits, and circular alternatives to single-use plastics.",
    category: "upcycling",
    relationBadge: "External Ecosystem Reference",
    location: "Accra & Coastline, Ghana",
    impactLink: "Marine plastic recovery & coastal waste diversion",
    url: "https://www.plasticpunchngo.org/",
    accent: "#0ea5e9",
    ctaLabel: "Visit Plastic Punch",
  },
  {
    id: "coliba",
    name: "Coliba Ghana",
    tagline:
      "Digital plastic-waste recovery platform connecting households, businesses, and women-inclusive waste-picker networks to recycle PET, HDPE, LDPE, and beverage cans.",
    category: "upcycling",
    relationBadge: "External Ecosystem Reference",
    location: "Accra, Ghana",
    impactLink: "Digital plastic recovery & inclusive waste-picker payouts",
    url: "https://www.coliba.com.gh/",
    accent: "#f43f5e",
    ctaLabel: "Visit Coliba Ghana",
  },
  {
    id: "akofresh",
    name: "AkoFresh",
    tagline:
      "Solar-powered cold-storage preservation for smallholder farmers and market traders—cutting post-harvest food spoilage before organic produce rots into landfill methane (CH4).",
    category: "organics",
    relationBadge: "External Ecosystem Reference",
    location: "Kumasi & Ghana",
    impactLink: "Solar cold chain & upstream food-loss / CH4 prevention",
    url: "https://www.akofresh.com/",
    accent: "#f59e0b",
    ctaLabel: "Visit AkoFresh",
  },
  {
    id: "safisana",
    name: "Safisana",
    tagline:
      "Collects organic market waste and public-toilet sludge in Greater Accra and converts both streams inside industrial biodigesters into renewable biogas electricity and organic fertilizer.",
    category: "organics",
    relationBadge: "External Ecosystem Reference",
    location: "Ashaiman / Greater Accra",
    impactLink: "Waste-to-biogas electricity & organic fertilizer loop",
    url: "https://safisana.org/",
    accent: "#eab308",
    ctaLabel: "Visit Safisana",
  },
  {
    id: "jekora-ventures",
    name: "Jekora Ventures",
    tagline:
      "Ghanaian waste-management and environmental-services operator supporting source separation, compostable organic recovery, and municipal solid-waste collection.",
    category: "organics",
    relationBadge: "External Ecosystem Reference",
    location: "Accra & Ghana",
    impactLink: "Source-separated municipal & organic waste logistics",
    url: "https://jekoraventures.com/",
    accent: "#65a30d",
    ctaLabel: "Visit Jekora Ventures",
  },
  {
    id: "smarttransyt",
    name: "SmartTransyt",
    tagline:
      "Zero-emission electric commuter buses (electric trotros) operating in Ghana with cashless mobile-money settlement and USSD onboarding, cutting street-level diesel PM2.5.",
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
      "Swappable Kore2 lithium battery network across Accra and Kumasi delivering fast battery swaps for electric motorcycles and clean off-grid backup energy.",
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
    id: "airqo",
    name: "AirQo",
    tagline:
      "Africa's leading hyperlocal air-quality monitoring network (2026 Earthshot Prize Finalist), running locally built solar-ready PM2.5 monitors and open air-quality APIs across Accra and 16+ African cities.",
    category: "air_energy",
    relationBadge: "External Ecosystem Reference",
    location: "Accra & 16+ African Cities",
    impactLink: "Open hyperlocal PM2.5 telemetry & ML sensor calibration",
    url: "https://airqo.net/",
    accent: "#2563eb",
    ctaLabel: "Visit AirQo",
  },
  {
    id: "toyola-energy",
    name: "Toyola Energy",
    tagline:
      "Ghana-founded clean-cooking manufacturer producing high-efficiency cookstoves that cut household fuel use by 30–60%, lower indoor soot exposure, and abate greenhouse gas emissions.",
    category: "air_energy",
    relationBadge: "External Ecosystem Reference",
    location: "Accra & West Africa",
    impactLink: "Clean cookstoves & indoor PM2.5 / carbon reduction",
    url: "https://toyola.energy/",
    accent: "#ea580c",
    ctaLabel: "Visit Toyola Energy",
  },
  {
    id: "gcic-ashesi",
    name: "Ghana Climate Innovation Centre",
    tagline:
      "Ashesi University's flagship climate-tech incubator supporting Ghanaian ventures across waste management, recycling, solar power, energy efficiency, water purification, and climate-smart agriculture.",
    category: "air_energy",
    relationBadge: "External Ecosystem Reference",
    location: "Airport West, Accra & Berekuso",
    impactLink: "Climate-tech incubation, policy briefs & green venture grants",
    url: "https://ghanacic.ashesi.edu.gh/",
    accent: "#7c3aed",
    ctaLabel: "Visit GCIC",
  },
];

const CATEGORY_TABS: { id: EcosystemCategory; label: string }[] = [
  { id: "all", label: `All Projects (${ECOSYSTEM_PROJECTS.length})` },
  { id: "sister", label: "EcoCycle (Ours)" },
  { id: "upcycling", label: "Upcycling & Plastics" },
  { id: "organics", label: "Organics & Cold Chain" },
  { id: "mobility", label: "EV & Clean Transit" },
  { id: "air_energy", label: "Air, Cooking & Hubs" },
];

export default function EcoCycleEcosystemHub() {
  const [filter, setFilter] = useState<EcosystemCategory>("all");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ECOSYSTEM_PROJECTS.filter((p) => {
      const catMatch = filter === "all" || p.category === filter;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.impactLink.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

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
            <span className="ciq-eco-pill">
              {ECOSYSTEM_PROJECTS.length} Verified Ecosystem Links
            </span>
          </div>
          <h2 id="ciq-eco-hub-heading" className="ciq-eco-title">
            EcoCycle &amp; Ghana Climate-Tech Directory
          </h2>
          <p className="ciq-eco-subtitle">
            Jump straight into <strong>EcoCycle</strong> for AI waste &amp; scrap
            scanning and hub weighbridge verification—or browse third-party
            upcycling, circular-waste, cold-chain, EV, and clean-air initiatives
            including <strong>UpCycle Ghana</strong>, <strong>Recycle Up! Ghana</strong>,{" "}
            <strong>AkoFresh</strong>, <strong>Trashy Bags Africa</strong>,{" "}
            <strong>Safisana</strong>, and <strong>AirQo</strong>.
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

      {/* Category Filter Pills + Live Directory Search */}
      <div className="ciq-eco-toolbar">
        <div
          className="ciq-eco-filter-row"
          role="tablist"
          aria-label="Filter ecosystem projects"
        >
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

        <label className="ciq-eco-search-wrap">
          <span className="sr-only">Filter ecosystem directory</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter projects (e.g. UpCycle, PM2.5, Accra)..."
            className="ciq-eco-search-input"
          />
        </label>
      </div>

      {/* Ecosystem Cards Grid */}
      {visible.length === 0 ? (
        <div className="ciq-eco-empty">
          No projects match &ldquo;{query}&rdquo;.{" "}
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFilter("all");
            }}
            className="ciq-eco-reset-btn"
          >
            Show all {ECOSYSTEM_PROJECTS.length} projects
          </button>
        </div>
      ) : (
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
      )}

      <p className="ciq-eco-footnote">
        <strong>Directory note:</strong> EcoCycle is CarbonIQ&apos;s live companion
        application. All other listed organizations are independent third-party
        circular-economy, climate-tech, and clean-air references shared for
        ecosystem discovery and corridor collaboration.
      </p>
    </section>
  );
}
