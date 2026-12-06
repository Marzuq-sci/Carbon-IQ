"use client";

import React, { useState } from "react";
import type { FluentWorkspaceTabId } from "./CarbonIQFluentCommandPalette";

interface SublinkItem {
  label: string;
  hint: string;
  tab?: FluentWorkspaceTabId;
  anchor?: string;
  href?: string;
}

interface ViewGuide {
  summary: string;
  links: SublinkItem[];
}

const VIEW_GUIDES: Record<FluentWorkspaceTabId, ViewGuide> = {
  home: {
    summary:
      "CarbonIQ connects daily clean-air commuting, circular waste recovery, EU/UK carbon border compliance, and climate optimization in one offline-ready workspace.",
    links: [
      { label: "See 3D Earth Globe", hint: "Explore Accra & global corridors", tab: "map" },
      { label: "Scan Waste in EcoCycle ↗", hint: "Open our live AI waste & scrap app", href: "https://eco-cycle-app-iota.vercel.app/scan" },
      { label: "EU CBAM Explained ↗", hint: "Official European Commission verification guide", href: "https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism/cbam-verification_en" },
      { label: "Standalone Research Lab ↗", hint: "Monte Carlo, PT-MCMC & QUBO portal", href: "https://marzuq-sci.github.io/CarbonIQ-Research/" },
    ],
  },
  map: {
    summary:
      "Visualize urban PM2.5 exposure corridors, electric transit bypasses, and international export links on an interactive 3D WGS84 globe.",
    links: [
      { label: "Why PM2.5 Matters (WHO) ↗", hint: "Official WHO Global Air Quality Guidelines", href: "https://www.who.int/publications/i/item/9789240034228" },
      { label: "AirQo Africa Sensors ↗", hint: "Open hyperlocal PM2.5 network in Accra", href: "https://airqo.net/" },
      { label: "Compare 4-Model Weather", hint: "Check coastal humidity & wind drift", tab: "weather" },
      { label: "Open EcoCycle App ↗", hint: "Jump to waste pickup & scrap hub mapping", href: "https://eco-cycle-app-iota.vercel.app/" },
    ],
  },
  csv: {
    summary:
      "Upload or test fleet, energy, and scrap CSV logs 100% locally in your browser to audit CO2e totals without sending private data to third-party servers.",
    links: [
      { label: "Open CBAM Ledger", hint: "Map audited totals to EU/UK border rules", tab: "corridors" },
      { label: "EU CBAM Verification ↗", hint: "Accredited verifier methodology & timeline", href: "https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism/cbam-verification_en" },
      { label: "Sample Benchmark CSVs ↗", hint: "Download starter_small/medium/large datasets", href: "https://github.com/Marzuq-sci/carboniq-ecocycle-benchmarks" },
    ],
  },
  lab: {
    summary:
      "Run offline Monte Carlo sensor calibration, 8-qubit Greater Accra routing QUBO, and 30-qubit VPP peak-shaving benchmarks—or export to Python/QPU tools.",
    links: [
      { label: "CarbonIQ-Research App ↗", hint: "Dedicated standalone scientific workbench", href: "https://marzuq-sci.github.io/CarbonIQ-Research/" },
      { label: "Run on Colab T4 GPU ↗", hint: "1-click notebook for heavy ensembles", href: "https://colab.research.google.com/github/Marzuq-sci/carboniq-ecocycle-benchmarks/blob/main/notebooks/CarbonIQ_Explorer.ipynb" },
      { label: "Jump to Research APIs ↓", hint: "PyMC, NumPyro, FQkit, Qiskit, Open-Meteo", anchor: "ciq-research-ecosystem-hub" },
      { label: "WHO PM2.5 Reference ↗", hint: "Health baseline behind GAMA bypass math", href: "https://www.who.int/publications/i/item/9789240034228" },
    ],
  },
  weather: {
    summary:
      "Cross-check ECMWF, GFS, and ICON weather forecasts alongside Accra coastal relative humidity (75–90% RH) that skews low-cost optical air sensors.",
    links: [
      { label: "Open-Meteo ERA5 API ↗", hint: "Open meteorological & reanalysis models", href: "https://open-meteo.com/" },
      { label: "Copernicus CAMS ↗", hint: "EU global CO2, CH4 & dust aerosol forecasts", href: "https://atmosphere.copernicus.eu/" },
      { label: "Calibrate Drift in Lab", hint: "Test BME280 vs. raw PMS5003 in Monte Carlo", tab: "lab" },
    ],
  },
  corridors: {
    summary:
      "Track cross-border secondary metals and clean transit under EU CBAM, UK CBAM, and Ghana EPA rules—keeping operational provenance clear for verifiers.",
    links: [
      { label: "Official EU CBAM Registry ↗", hint: "European Commission declarant & O3CI portal", href: "https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism/cbam-registry_en" },
      { label: "Regulation (EU) 2023/956 ↗", hint: "Primary EUR-Lex CBAM statutory text", href: "https://eur-lex.europa.eu/eli/reg/2023/956/oj" },
      { label: "EU ESPR / DPP (2024/1781) ↗", hint: "Digital Product Passport legal framework", href: "https://eur-lex.europa.eu/eli/reg/2024/1781/oj" },
      { label: "EcoCycle Hub Weighbridge ↗", hint: "Two-stage scrap provenance dashboard", href: "https://eco-cycle-app-iota.vercel.app/dashboard" },
    ],
  },
  mission: {
    summary:
      "See how hyperlocal air monitoring, clean electric trotros, and circular waste recovery deliver measurable progress on UN Sustainable Development Goals.",
    links: [
      { label: "UN 17 SDGs (Goals 11–13) ↗", hint: "Sustainable Cities, Circularity & Climate Action", href: "https://sdgs.un.org/goals" },
      { label: "Ghana Climate Directory", hint: "EcoCycle, UpCycle Ghana, AkoFresh & 15+ peers", tab: "home" },
      { label: "CarbonIQ-Research ↗", hint: "Open-science methodology & MIT code", href: "https://marzuq-sci.github.io/CarbonIQ-Research/" },
    ],
  },
};

const ROLE_CARDS: {
  id: string;
  audience: string;
  accent: string;
  plainPitch: string;
  sublinks: SublinkItem[];
}[] = [
  {
    id: "civic",
    audience: "Citizens, Commuters & Waste Collectors",
    accent: "#10b981",
    plainPitch:
      "Find cleaner low-PM2.5 routes, connect to electric trotros (SmartTransyt), and turn sorted plastics, metals, or food scraps into verified value.",
    sublinks: [
      { label: "3D Earth & Accra Map →", hint: "Open interactive map", tab: "map" },
      { label: "Scan Recyclables (EcoCycle) ↗", hint: "AI waste scanner", href: "https://eco-cycle-app-iota.vercel.app/scan" },
      { label: "18 Ghana Green Partners ↓", hint: "AkoFresh, UpCycle Ghana, Kofa, Coliba", anchor: "ciq-ecosystem-hub" },
      { label: "WHO Clean-Air Guide ↗", hint: "Why PM2.5 exposure matters", href: "https://www.who.int/publications/i/item/9789240034228" },
    ],
  },
  {
    id: "cbam",
    audience: "Exporters, Scrap Hubs & Regulators",
    accent: "#f97316",
    plainPitch:
      "Prepare offline-first emissions CSV audits and secondary aluminium/steel provenance logs aligned with EU CBAM (2023/956) and Digital Product Passports.",
    sublinks: [
      { label: "CSV Audit Studio →", hint: "Run client-side CO2e checks", tab: "csv" },
      { label: "CBAM & Corridors Ledger →", hint: "Inspect EU / UK / Ghana lanes", tab: "corridors" },
      { label: "EU CBAM Registry Portal ↗", hint: "Official EC guidance for non-EU operators", href: "https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism/cbam-registry_en" },
      { label: "EU CBAM Law (EUR-Lex) ↗", hint: "Regulation (EU) 2023/956", href: "https://eur-lex.europa.eu/eli/reg/2023/956/oj" },
    ],
  },
  {
    id: "science",
    audience: "Climate Scientists & Optimization Researchers",
    accent: "#a855f7",
    plainPitch:
      "Stress-test coastal PM2.5 sensor drift with Antithetic Monte Carlo, solve 8–30 qubit QUBO/VNA benchmarks offline, and export to OpenQASM, FQkit, or Colab.",
    sublinks: [
      { label: "Open Research Lab →", hint: "QUBO, Monte Carlo & SLCP tools", tab: "lab" },
      { label: "CarbonIQ-Research Portal ↗", hint: "Standalone scientific subdomain", href: "https://marzuq-sci.github.io/CarbonIQ-Research/" },
      { label: "4-Model Weather Engine →", hint: "ECMWF, GFS & ICON comparison", tab: "weather" },
      { label: "UN SDGs Alignment →", hint: "Goals 11, 12 & 13 policy context", tab: "mission" },
    ],
  },
];

interface CarbonIQGuidedSublinksProps {
  activeTab: string;
  onSelect: (tab: FluentWorkspaceTabId) => void;
}

export default function CarbonIQGuidedSublinks({
  activeTab,
  onSelect,
}: CarbonIQGuidedSublinksProps) {
  const [expandedHomeGuide, setExpandedHomeGuide] = useState(true);

  const key = (activeTab in VIEW_GUIDES ? activeTab : "home") as FluentWorkspaceTabId;
  const guide = VIEW_GUIDES[key];

  const handleInternal = (item: SublinkItem) => {
    if (item.tab) {
      onSelect(item.tab);
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", `#view=${item.tab}`);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }
    if (item.anchor && typeof document !== "undefined") {
      const target = document.getElementById(item.anchor);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section className="ciq-sublinks-wrap" aria-label="Guided orientation and contextual sublinks">
      {/* Slim Per-View Context Ribbon (Every Tab) */}
      <div className="ciq-sublinks-ribbon">
        <div className="ciq-sublinks-summary">
          <span className="ciq-sublinks-kicker">What this view does</span>
          <p className="ciq-sublinks-text">{guide.summary}</p>
        </div>

        <div className="ciq-sublinks-chips" role="navigation" aria-label="Helpful sublinks for this view">
          {guide.links.map((item) =>
            item.href ? (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                title={item.hint}
                className="ciq-sublink-chip"
              >
                {item.label}
              </a>
            ) : (
              <button
                key={item.label}
                type="button"
                title={item.hint}
                onClick={() => handleInternal(item)}
                className="ciq-sublink-chip"
              >
                {item.label}
              </button>
            )
          )}
          {key === "home" && (
            <button
              type="button"
              onClick={() => setExpandedHomeGuide((v) => !v)}
              className="ciq-sublink-toggle"
              aria-expanded={expandedHomeGuide}
            >
              {expandedHomeGuide ? "Hide Quick Guide ▴" : "New Here? Show Guide ▾"}
            </button>
          )}
        </div>
      </div>

      {/* Plain-English 3-Audience Orientation Cards (Home Tab Only) */}
      {key === "home" && expandedHomeGuide && (
        <div className="ciq-role-guide-grid">
          {ROLE_CARDS.map((card) => (
            <article
              key={card.id}
              className="ciq-role-guide-card"
              style={{ borderTopColor: card.accent }}
            >
              <h3 className="ciq-role-guide-title">{card.audience}</h3>
              <p className="ciq-role-guide-pitch">{card.plainPitch}</p>
              <ul className="ciq-role-sublink-list">
                {card.sublinks.map((link) => (
                  <li key={link.label}>
                    {link.href ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={link.hint}
                        className="ciq-role-sublink"
                      >
                        <span>{link.label}</span>
                        <span className="ciq-role-sublink-hint">{link.hint}</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        title={link.hint}
                        onClick={() => handleInternal(link)}
                        className="ciq-role-sublink"
                      >
                        <span>{link.label}</span>
                        <span className="ciq-role-sublink-hint">{link.hint}</span>
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
