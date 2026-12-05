"use client";

import React, { useEffect, useState } from "react";
import { useI18n } from "../lib/i18n";

export type HomeNavTarget = "map" | "csv" | "weather" | "lab" | "corridors" | "mission";
type AudienceRole = "CLIMATE_RESEARCHER" | "POLICYMAKER";

const ROLE_KEY = "ciq_audience_role_v4";
const AUDIENCE_EVENT = "ciq:audience-change";
const NAV_EVENT = "ciq:navigate-tab";
const OPEN_ONBOARDING_EVENT = "ciq:open-onboarding";

interface InstrumentCard {
  num: string;
  tab: HomeNavTarget;
  title: string;
  spec: string;
  description: string;
  audience: "BOTH" | AudienceRole;
}

const INSTRUMENTS: InstrumentCard[] = [
  {
    num: "01",
    tab: "map",
    title: "3D Earth Globe & Precision Map",
    spec: "Z22 · 8-Dec WGS84",
    description:
      "Inspect global air quality, 8-qubit clean-air corridors, and exact 8-decimal coordinates across 3D globe and flat Web Mercator projections.",
    audience: "BOTH",
  },
  {
    num: "02",
    tab: "lab",
    title: "Climate Science Lab",
    spec: "GWP20/100 · QUBO · MCMC",
    description:
      "Model CO2 radiative forcing vs. near-term SLCPs (CH4, black carbon, NOx), coastal RH sensor calibration, and custom mitigation QUBO benchmarks.",
    audience: "CLIMATE_RESEARCHER",
  },
  {
    num: "03",
    tab: "csv",
    title: "CSV-to-Results Audit Studio",
    spec: "5-Step · GHS 15-35",
    description:
      "Upload fleet, microgrid, or metal-batch CSV files to compute 500-draw P10/P50/P90 uncertainty bands and export audit-ready CSV, JSON, and Markdown.",
    audience: "BOTH",
  },
  {
    num: "04",
    tab: "corridors",
    title: "EU 2026 / UK 2027 CBAM Workbench",
    spec: "EU 50t · UK £50k",
    description:
      "Track dual-regime thresholds, calculate default vs. verified secondary-scrap savings, and test two-stage Gate + Hub weighbridge locks.",
    audience: "POLICYMAKER",
  },
  {
    num: "05",
    tab: "weather",
    title: "4-Model Weather Super-Ensemble",
    spec: "IFS · AIFS · GFS · ICON",
    description:
      "Compare independent physics and AI atmospheric models side-by-side to quantify forecast agreement, storm CAPE, and midday solar VPP windows.",
    audience: "BOTH",
  },
  {
    num: "06",
    tab: "mission",
    title: "UN SDG & Science-Policy Bridge",
    spec: "SDGs 13 · 11 · 7 · 12 · 3 · 17",
    description:
      "Map empirical GHG/SLCP research outputs directly to national transition roadmaps, 35by35 electrification, and Global Stocktake policy levers.",
    audience: "POLICYMAKER",
  },
];

const ROLE_WORKFLOWS: Record<
  AudienceRole,
  Array<{ step: string; title: string; summary: string; target: HomeNavTarget; cta: string }>
> = {
  CLIMATE_RESEARCHER: [
    {
      step: "STEP 01",
      title: "Simulate GHG vs. SLCP Forcing & RH Drift",
      summary:
        "Adjust CO2, CH4, black carbon, and coastal humidity parameters, then export your scenario JSON or Python calibration script.",
      target: "lab",
      cta: "Open Climate Lab",
    },
    {
      step: "STEP 02",
      title: "Run Exact QUBO & 500-Draw Monte Carlo",
      summary:
        "Upload your own QUBO matrix (exact n <= 12) or any CSV dataset to quantify P10/P50/P90 intervals and export OpenQASM 3.0 or LaTeX.",
      target: "csv",
      cta: "Open CSV Studio",
    },
    {
      step: "STEP 03",
      title: "Pinpoint Ground Coordinates & 4-Model Ensemble",
      summary:
        "Lock 8-decimal WGS84 coordinates for field monitors and verify live ECMWF IFS, AIFS AI, GFS, and ICON agreement.",
      target: "map",
      cta: "Open 3D Earth",
    },
  ],
  POLICYMAKER: [
    {
      step: "STEP 01",
      title: "Assess EU 2026 & UK 2027 CBAM Exposure",
      summary:
        "Test EU 50-tonne mass and UK £50k value thresholds, compare default vs. verified scrap costs, and export pre-audit verifier registers.",
      target: "corridors",
      cta: "Open CBAM Workbench",
    },
    {
      step: "STEP 02",
      title: "Audit Regional CSV Inventories",
      summary:
        "Upload municipal fleet, utility, or industrial CSV data to produce auditable baseline vs. mitigation reports with deterministic hashes.",
      target: "csv",
      cta: "Open CSV Studio",
    },
    {
      step: "STEP 03",
      title: "Align Air-Quality & SDG Policy Levers",
      summary:
        "Review anonymized corridor telemetry and map verified reductions directly to UN SDGs 13, 11, 7, 12, 3, and 17.",
      target: "mission",
      cta: "Open Mission & SDGs",
    },
  ],
};

function navigateTo(tab: HomeNavTarget) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent<HomeNavTarget>(NAV_EVENT, { detail: tab }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function openOnboarding(initialTab?: "role" | "playbooks" | "checklist" | "rules") {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(OPEN_ONBOARDING_EVENT, { detail: { tab: initialTab || "playbooks" } })
    );
  }
}

export default function CarbonIQHomePage() {
  const { dir } = useI18n();
  const [role, setRole] = useState<AudienceRole>("CLIMATE_RESEARCHER");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(ROLE_KEY);
      if (saved === "CLIMATE_RESEARCHER" || saved === "POLICYMAKER") {
        setRole(saved);
      }
    } catch {
      // Ignore storage limits
    }
    const onAudience = (e: Event) => {
      const custom = e as CustomEvent<AudienceRole>;
      if (custom.detail === "CLIMATE_RESEARCHER" || custom.detail === "POLICYMAKER") {
        setRole(custom.detail);
      }
    };
    window.addEventListener(AUDIENCE_EVENT, onAudience);
    return () => window.removeEventListener(AUDIENCE_EVENT, onAudience);
  }, []);

  const switchRole = (next: AudienceRole) => {
    setRole(next);
    try {
      window.localStorage.setItem(ROLE_KEY, next);
    } catch {
      // Ignore storage limits
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent<AudienceRole>(AUDIENCE_EVENT, { detail: next }));
    }
  };

  const workflows = ROLE_WORKFLOWS[role];

  return (
    <div
      dir={dir}
      data-ciq-home-page="true"
      style={{ maxWidth: 1220, margin: "0 auto", padding: "12px 16px 28px" }}
    >
      {/* 1. Clean Observatory Hero */}
      <section
        style={{
          background: "var(--ciq-surface, #ffffff)",
          borderColor: "var(--ciq-border, #dfe2e6)",
          borderRadius: 10,
          borderWidth: 1,
          borderStyle: "solid",
          padding: "28px 28px 24px",
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div style={{ maxWidth: 720 }}>
            <div
              className="font-mono text-[11px] font-semibold uppercase tracking-widest"
              style={{ color: "var(--ciq-accent, #0f4c3a)" }}
            >
              CarbonIQ · Climate Science &amp; Policy Observatory
            </div>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight sm:text-3xl">
              Evidence-grade climate modeling, CSV inventory audits, and border-carbon compliance.
            </h1>
            <p
              className="mt-2.5 text-sm leading-relaxed"
              style={{ color: "var(--ciq-muted, #555c68)" }}
            >
              A focused, offline-ready workspace built strictly for climate researchers tackling global warming
              and policymakers designing national mitigation roadmaps, clean-air zones, and EU 2026 / UK 2027 CBAM
              frameworks.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => openOnboarding("playbooks")}
                style={{
                  background: "var(--ciq-btn-primary, #0f4c3a)",
                  color: "#ffffff",
                  borderRadius: 7,
                  padding: "9px 16px",
                }}
                className="min-h-[38px] text-xs font-semibold"
              >
                Guided Onboarding &amp; Workflows
              </button>
              <button
                type="button"
                onClick={() => navigateTo("csv")}
                style={{
                  background: "var(--ciq-surface, #ffffff)",
                  color: "var(--ciq-ink, #111418)",
                  border: "1px solid var(--ciq-border-strong, #c7ccd4)",
                  borderRadius: 7,
                  padding: "9px 16px",
                }}
                className="min-h-[38px] text-xs font-semibold"
              >
                Upload CSV Dataset →
              </button>
              <button
                type="button"
                onClick={() => navigateTo("lab")}
                style={{
                  background: "var(--ciq-surface-alt, #f0f1ee)",
                  color: "var(--ciq-ink, #111418)",
                  border: "1px solid var(--ciq-border, #dfe2e6)",
                  borderRadius: 7,
                  padding: "9px 14px",
                }}
                className="min-h-[38px] text-xs font-semibold"
              >
                Open Climate Lab
              </button>
            </div>
          </div>

          {/* Dedicated 2-Role Lens Switcher */}
          <div
            style={{
              background: "var(--ciq-surface-alt, #f0f1ee)",
              border: "1px solid var(--ciq-border, #dfe2e6)",
              borderRadius: 8,
              padding: 14,
              minWidth: 270,
              maxWidth: 340,
            }}
          >
            <div
              className="font-mono text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: "var(--ciq-muted, #555c68)" }}
            >
              Active Workspace Lens
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5" role="group" aria-label="Workspace role selector">
              <button
                type="button"
                aria-pressed={role === "CLIMATE_RESEARCHER"}
                onClick={() => switchRole("CLIMATE_RESEARCHER")}
                style={{
                  background:
                    role === "CLIMATE_RESEARCHER"
                      ? "var(--ciq-surface, #ffffff)"
                      : "transparent",
                  color: "var(--ciq-ink, #111418)",
                  border:
                    role === "CLIMATE_RESEARCHER"
                      ? "1px solid var(--ciq-accent, #0f4c3a)"
                      : "1px solid transparent",
                  borderRadius: 6,
                  padding: "7px 10px",
                }}
                className="text-xs font-semibold"
              >
                Climate Researcher
              </button>
              <button
                type="button"
                aria-pressed={role === "POLICYMAKER"}
                onClick={() => switchRole("POLICYMAKER")}
                style={{
                  background:
                    role === "POLICYMAKER" ? "var(--ciq-surface, #ffffff)" : "transparent",
                  color: "var(--ciq-ink, #111418)",
                  border:
                    role === "POLICYMAKER"
                      ? "1px solid var(--ciq-accent, #0f4c3a)"
                      : "1px solid transparent",
                  borderRadius: 6,
                  padding: "7px 10px",
                }}
                className="text-xs font-semibold"
              >
                Policymaker
              </button>
            </div>
            <p
              className="mt-2.5 text-[11px] leading-relaxed"
              style={{ color: "var(--ciq-muted, #555c68)" }}
            >
              {role === "CLIMATE_RESEARCHER"
                ? "Highlights radiative forcing, SLCP calibration, exact QUBO benchmarks, and 500-draw Monte Carlo runs."
                : "Highlights EU 2026 / UK 2027 CBAM thresholds, verified scrap savings, regional CSV audits, and UN SDG levers."}
            </p>
          </div>
        </div>

        {/* Compact Telemetry & Trust Metadata Strip */}
        <div
          style={{
            borderTop: "1px solid var(--ciq-border, #dfe2e6)",
            marginTop: 22,
            paddingTop: 14,
          }}
          className="grid gap-3 font-mono text-[11px] sm:grid-cols-4"
        >
          <div>
            <span style={{ color: "var(--ciq-muted, #555c68)" }}>PRECISION: </span>
            <strong>WGS84 8-Dec (Z22)</strong>
          </div>
          <div>
            <span style={{ color: "var(--ciq-muted, #555c68)" }}>OPTIMIZATION: </span>
            <strong>Exact 2^n (n≤12) + MCMC</strong>
          </div>
          <div>
            <span style={{ color: "var(--ciq-muted, #555c68)" }}>SECURITY: </span>
            <strong>Zero-Custody · Hash CSP</strong>
          </div>
          <div>
            <span style={{ color: "var(--ciq-muted, #555c68)" }}>LOCALIZATION: </span>
            <strong>12 Languages + RTL</strong>
          </div>
        </div>
      </section>

      {/* 2. Role-Tailored Quick-Start Workflows (For New & Returning Users) */}
      <section className="mt-6">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <div
              className="font-mono text-[10.5px] font-semibold uppercase tracking-wider"
              style={{ color: "var(--ciq-muted, #555c68)" }}
            >
              Recommended Workflow · {role === "CLIMATE_RESEARCHER" ? "Climate Researcher" : "Policymaker & Regulator"}
            </div>
            <h2 className="mt-0.5 text-base font-bold">Start or Resume a Guided Sequence</h2>
          </div>
          <button
            type="button"
            onClick={() => openOnboarding("checklist")}
            style={{ color: "var(--ciq-accent, #0f4c3a)" }}
            className="text-xs font-semibold underline"
          >
            Open Interactive Checklist &amp; Guide →
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {workflows.map((wf) => (
            <div
              key={wf.step}
              style={{
                background: "var(--ciq-surface, #ffffff)",
                border: "1px solid var(--ciq-border, #dfe2e6)",
                borderRadius: 10,
                padding: 18,
              }}
              className="flex flex-col justify-between gap-4"
            >
              <div>
                <div
                  className="font-mono text-[10px] font-semibold tracking-wider"
                  style={{ color: "var(--ciq-accent, #0f4c3a)" }}
                >
                  {wf.step}
                </div>
                <h3 className="mt-1 text-sm font-bold">{wf.title}</h3>
                <p
                  className="mt-1.5 text-xs leading-relaxed"
                  style={{ color: "var(--ciq-muted, #555c68)" }}
                >
                  {wf.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateTo(wf.target)}
                style={{
                  background: "var(--ciq-surface-alt, #f0f1ee)",
                  color: "var(--ciq-ink, #111418)",
                  border: "1px solid var(--ciq-border, #dfe2e6)",
                  borderRadius: 6,
                  padding: "7px 12px",
                }}
                className="w-fit text-xs font-semibold"
              >
                {wf.cta} →
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Full Instrument Directory (Clean 2x3 Grid) */}
      <section className="mt-7">
        <div className="mb-3">
          <div
            className="font-mono text-[10.5px] font-semibold uppercase tracking-wider"
            style={{ color: "var(--ciq-muted, #555c68)" }}
          >
            Workspace Modules
          </div>
          <h2 className="mt-0.5 text-base font-bold">Direct Access to Observatory Instruments</h2>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {INSTRUMENTS.map((inst) => {
            const emphasized = inst.audience === role;
            return (
              <button
                key={inst.num}
                type="button"
                onClick={() => navigateTo(inst.tab)}
                style={{
                  background: "var(--ciq-surface, #ffffff)",
                  border: emphasized
                    ? "1px solid var(--ciq-accent, #0f4c3a)"
                    : "1px solid var(--ciq-border, #dfe2e6)",
                  borderRadius: 10,
                  padding: 18,
                  textAlign: "start",
                }}
                className="flex flex-col justify-between gap-3 transition hover:opacity-95"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono text-[11px] font-semibold"
                      style={{ color: "var(--ciq-muted, #555c68)" }}
                    >
                      {inst.num}
                    </span>
                    <span
                      style={{
                        background: emphasized
                          ? "var(--ciq-accent-soft)"
                          : "var(--ciq-surface-alt, #f0f1ee)",
                        color: emphasized
                          ? "var(--ciq-accent, #0f4c3a)"
                          : "var(--ciq-muted, #555c68)",
                        border: "1px solid var(--ciq-border, #dfe2e6)",
                        borderRadius: 4,
                        padding: "2px 7px",
                      }}
                      className="font-mono text-[10px] font-semibold"
                    >
                      {inst.spec}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold">{inst.title}</h3>
                  <p
                    className="mt-1.5 text-xs leading-relaxed"
                    style={{ color: "var(--ciq-muted, #555c68)" }}
                  >
                    {inst.description}
                  </p>
                </div>
                <span
                  className="text-xs font-semibold"
                  style={{ color: "var(--ciq-accent, #0f4c3a)" }}
                >
                  Open Module →
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Ongoing Onboarding & Scope Boundaries Bar */}
      <section
        style={{
          background: "var(--ciq-surface, #ffffff)",
          border: "1px solid var(--ciq-border, #dfe2e6)",
          borderRadius: 10,
          padding: 18,
          marginTop: 24,
        }}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div style={{ maxWidth: 740 }}>
          <div
            className="font-mono text-[10px] font-semibold uppercase tracking-wider"
            style={{ color: "var(--ciq-muted, #555c68)" }}
          >
            Always-Available Onboarding · New &amp; Returning Users
          </div>
          <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--ciq-muted, #555c68)" }}>
            Reopen the interactive onboarding hub anytime from the top bar to switch languages, change between
            Climate Researcher and Policymaker playbooks, reset your sprint checklist, or review zero-custody and
            pre-audit compliance boundaries.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openOnboarding("role")}
            style={{
              background: "var(--ciq-surface-alt, #f0f1ee)",
              border: "1px solid var(--ciq-border, #dfe2e6)",
              borderRadius: 6,
              padding: "7px 12px",
            }}
            className="text-xs font-semibold"
          >
            Role &amp; Language Setup
          </button>
          <button
            type="button"
            onClick={() => openOnboarding("rules")}
            style={{
              background: "var(--ciq-surface-alt, #f0f1ee)",
              border: "1px solid var(--ciq-border, #dfe2e6)",
              borderRadius: 6,
              padding: "7px 12px",
            }}
            className="text-xs font-semibold"
          >
            Methodology &amp; Scope Rules
          </button>
        </div>
      </section>
    </div>
  );
}
