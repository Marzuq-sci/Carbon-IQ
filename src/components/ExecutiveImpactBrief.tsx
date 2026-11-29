"use client";

import React, { useEffect, useMemo, useState } from "react";

type BriefRegion = "SCHENGEN" | "EU_SINGLE_MARKET" | "UK" | "GHANA";

interface RegionFinanceConfig {
  id: BriefRegion;
  label: string;
  currency: string;
  symbol: string;
  fxFromEur: number;
  fuelCostPerLitreEur: number;
  carbonBenchmarkEurPerT: number;
  regulatoryContext: string;
}

const REGION_KEY = "ciq_onboarding_region_v2";
const BRIEF_STATE_KEY = "ciq_exec_brief_inputs_v1";

const REGION_FINANCE: Record<BriefRegion, RegionFinanceConfig> = {
  SCHENGEN: {
    id: "SCHENGEN",
    label: "Schengen Zone",
    currency: "EUR",
    symbol: "EUR ",
    fxFromEur: 1.0,
    fuelCostPerLitreEur: 1.78,
    carbonBenchmarkEurPerT: 88,
    regulatoryContext: "GDPR Data-Minimized Mobility · EU DPP · EU CBAM (2026)",
  },
  EU_SINGLE_MARKET: {
    id: "EU_SINGLE_MARKET",
    label: "EU Single Market (CBAM 2026)",
    currency: "EUR",
    symbol: "EUR ",
    fxFromEur: 1.0,
    fuelCostPerLitreEur: 1.72,
    carbonBenchmarkEurPerT: 92,
    regulatoryContext: "EU CBAM Definitive Regime (Iron, Steel, Aluminium) · Accredited Verifier Pre-Audit",
  },
  UK: {
    id: "UK",
    label: "United Kingdom (Oyster & UK CBAM 2027)",
    currency: "GBP",
    symbol: "GBP ",
    fxFromEur: 0.85,
    fuelCostPerLitreEur: 1.68,
    carbonBenchmarkEurPerT: 84,
    regulatoryContext: "UK GDPR · UK CBAM (2027) Secondary Metal Readiness · TfL Modal Shift",
  },
  GHANA: {
    id: "GHANA",
    label: "Ghana & Greater Accra",
    currency: "GHS",
    symbol: "GHS ",
    fxFromEur: 16.5,
    fuelCostPerLitreEur: 1.05,
    carbonBenchmarkEurPerT: 86,
    regulatoryContext: "Bank of Ghana Act 987 (Zero-PIN) · Ghana EPA Packaging & Calibrated PM2.5",
  },
};

function safeRead(key: string): string | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWrite(key: string, val: string): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(key, val);
  } catch {
    // Ignore restricted WebView storage
  }
}

export default function ExecutiveImpactBrief() {
  const [region, setRegion] = useState<BriefRegion>("EU_SINGLE_MARKET");
  const [fleetVehicles, setFleetVehicles] = useState<number>(25);
  const [dailyKmPerVehicle, setDailyKmPerVehicle] = useState<number>(65);
  const [monthlyScrapTonnes, setMonthlyScrapTonnes] = useState<number>(180);
  const [twoStagePassPct, setTwoStagePassPct] = useState<number>(92);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    const savedRegion = safeRead(REGION_KEY);
    if (
      savedRegion === "SCHENGEN" ||
      savedRegion === "EU_SINGLE_MARKET" ||
      savedRegion === "UK" ||
      savedRegion === "GHANA"
    ) {
      setRegion(savedRegion);
    }

    const savedInputs = safeRead(BRIEF_STATE_KEY);
    if (savedInputs) {
      try {
        const parsed = JSON.parse(savedInputs);
        if (typeof parsed.fleetVehicles === "number") setFleetVehicles(parsed.fleetVehicles);
        if (typeof parsed.dailyKmPerVehicle === "number") setDailyKmPerVehicle(parsed.dailyKmPerVehicle);
        if (typeof parsed.monthlyScrapTonnes === "number") setMonthlyScrapTonnes(parsed.monthlyScrapTonnes);
        if (typeof parsed.twoStagePassPct === "number") setTwoStagePassPct(parsed.twoStagePassPct);
      } catch {
        // Ignore invalid local cache
      }
    }

    const onRegionEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ region?: BriefRegion }>;
      const next = custom?.detail?.region;
      if (
        next === "SCHENGEN" ||
        next === "EU_SINGLE_MARKET" ||
        next === "UK" ||
        next === "GHANA"
      ) {
        setRegion(next);
      }
    };
    window.addEventListener("ciq-region-change", onRegionEvent);
    return () => window.removeEventListener("ciq-region-change", onRegionEvent);
  }, []);

  useEffect(() => {
    safeWrite(
      BRIEF_STATE_KEY,
      JSON.stringify({
        fleetVehicles,
        dailyKmPerVehicle,
        monthlyScrapTonnes,
        twoStagePassPct,
      })
    );
  }, [fleetVehicles, dailyKmPerVehicle, monthlyScrapTonnes, twoStagePassPct]);

  const cfg = REGION_FINANCE[region];

  const metrics = useMemo(() => {
    const activeDaysPerYear = 260;
    const annualFleetKm = fleetVehicles * dailyKmPerVehicle * activeDaysPerYear;
    // Conservative 14% fuel/idling reduction from green corridor bypass + stop-and-go avoidance
    const avoidedLitres = annualFleetKm * 0.115 * 0.14;
    const fleetCo2AvoidedTonnes = (avoidedLitres * 2.31) / 1000;
    const annualFuelSavingsLocal = avoidedLitres * cfg.fuelCostPerLitreEur * cfg.fxFromEur;

    // Secondary scrap metal provenance stream (strictly isolated from urban transit / local waste)
    const verifiedAnnualMetalTonnes = monthlyScrapTonnes * 12 * (twoStagePassPct / 100);
    // Illustrative 1.45 tCO2e/t lower embedded emissions vs primary default values
    const metalCo2AvoidedTonnes = verifiedAnnualMetalTonnes * 1.45;
    const cbamExposureDeltaEur = metalCo2AvoidedTonnes * cfg.carbonBenchmarkEurPerT;
    const cbamExposureDeltaLocal = cbamExposureDeltaEur * cfg.fxFromEur;

    const totalCo2Avoided = fleetCo2AvoidedTonnes + metalCo2AvoidedTonnes;
    const combinedAnnualValueLocal = annualFuelSavingsLocal + cbamExposureDeltaLocal;

    return {
      annualFleetKm,
      avoidedLitres,
      fleetCo2AvoidedTonnes,
      annualFuelSavingsLocal,
      verifiedAnnualMetalTonnes,
      metalCo2AvoidedTonnes,
      cbamExposureDeltaLocal,
      totalCo2Avoided,
      combinedAnnualValueLocal,
    };
  }, [fleetVehicles, dailyKmPerVehicle, monthlyScrapTonnes, twoStagePassPct, cfg]);

  const buildMarkdownBrief = () => {
    const now = new Date().toISOString();
    return [
      `# CarbonIQ Executive Impact & Pre-Audit Brief`,
      `- Generated (UTC): ${now}`,
      `- Active Jurisdiction: ${cfg.label} (${cfg.currency})`,
      `- Regulatory Context: ${cfg.regulatoryContext}`,
      ``,
      `## Operational Inputs`,
      `- Fleet Size: ${fleetVehicles} vehicles (${dailyKmPerVehicle} km/day, 260 active days/yr)`,
      `- Monthly Secondary Metal Volume (CBAM Scope Only): ${monthlyScrapTonnes} tonnes/mo`,
      `- Two-Stage Gate + Hub Weighbridge Pass Rate: ${twoStagePassPct}%`,
      ``,
      `## Annual Modeled Outputs (Planning Estimate)`,
      `- Fleet Idling & Routing CO2e Avoided: ${metrics.fleetCo2AvoidedTonnes.toFixed(1)} tCO2e/yr`,
      `- Avoided Fuel Spend: ${cfg.symbol}${Math.round(metrics.annualFuelSavingsLocal).toLocaleString()}/yr`,
      `- Verified Secondary Metal Provenance Volume: ${Math.round(metrics.verifiedAnnualMetalTonnes).toLocaleString()} t/yr`,
      `- Secondary Metal Embedded CO2e Delta: ${metrics.metalCo2AvoidedTonnes.toFixed(1)} tCO2e/yr`,
      `- Illustrative CBAM Default-Value Exposure Delta: ${cfg.symbol}${Math.round(metrics.cbamExposureDeltaLocal).toLocaleString()}/yr`,
      `- Combined Annual Economic Value Signal: ${cfg.symbol}${Math.round(metrics.combinedAnnualValueLocal).toLocaleString()}/yr`,
      ``,
      `## Method & Scope Boundary`,
      `This brief provides structured pre-audit planning estimates and keeps urban transit strictly separate from EU/UK CBAM secondary metal streams. Formal CBAM declarations require accredited third-party verifiers and authorized customs declarants.`,
    ].join("\n");
  };

  const handleCopyBrief = () => {
    const md = buildMarkdownBrief();
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(md).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2400);
  };

  const handleDownloadJson = () => {
    if (typeof window === "undefined") return;
    const payload = {
      generatedAtUtc: new Date().toISOString(),
      jurisdiction: cfg.label,
      currency: cfg.currency,
      regulatoryContext: cfg.regulatoryContext,
      inputs: {
        fleetVehicles,
        dailyKmPerVehicle,
        monthlyScrapTonnes,
        twoStagePassPct,
      },
      annualOutputs: {
        fleetCo2AvoidedTonnes: +metrics.fleetCo2AvoidedTonnes.toFixed(2),
        annualFuelSavingsLocal: Math.round(metrics.annualFuelSavingsLocal),
        verifiedAnnualMetalTonnes: Math.round(metrics.verifiedAnnualMetalTonnes),
        metalCo2AvoidedTonnes: +metrics.metalCo2AvoidedTonnes.toFixed(2),
        cbamExposureDeltaLocal: Math.round(metrics.cbamExposureDeltaLocal),
        totalCo2AvoidedTonnes: +metrics.totalCo2Avoided.toFixed(2),
        combinedAnnualValueLocal: Math.round(metrics.combinedAnnualValueLocal),
      },
      boundaryNote:
        "Planning and pre-audit evidence only; does not replace accredited EU/UK CBAM verifiers or statutory declarations.",
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `carboniq_executive_brief_${region.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="ciq-executive-brief"
      className="ciq-surface-shell overflow-hidden rounded-2xl border border-[#C5D5EC] bg-white text-[#0B1B36] shadow-sm dark:border-[#1E3A6E] dark:bg-[#091326] dark:text-[#EAF1FB]"
    >
      <div className="ciq-eu-banner px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="ciq-eu-pill">
              ★ Decision &amp; Pitch Booster · Offline Executive Brief Generator
            </span>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-white">
              Executive ROI, Fuel Savings &amp; CBAM Exposure Calculator
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#DCE7FA]">
              Translate CarbonIQ routing and two-stage weighbridge provenance into concrete boardroom
              numbers across Schengen, EU, UK, and Ghana—and export a ready-to-share brief in one
              click.
            </p>
          </div>
          <div className="rounded-xl border border-[#FFCC00]/55 bg-[#001A4D]/90 px-4 py-2.5 text-right ciq-tabular">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#FFCC00]">
              Combined Annual Value
            </div>
            <div className="mt-0.5 text-lg font-extrabold text-white">
              {cfg.symbol}
              {Math.round(metrics.combinedAnnualValueLocal).toLocaleString()}
            </div>
            <div className="text-[11px] text-[#DCE7FA]">
              {metrics.totalCo2Avoided.toFixed(1)} tCO2e/yr modeled
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#C5D5EC] bg-[#F6F9FE] p-3.5 dark:border-[#24437A] dark:bg-[#0F1F3D]">
            <label htmlFor="ciq-brief-region" className="ciq-label block text-xs font-bold">
              Active Market / Currency
            </label>
            <select
              id="ciq-brief-region"
              className="ciq-select mt-1.5 w-full"
              value={region}
              onChange={(e) => setRegion(e.target.value as BriefRegion)}
            >
              <option value="SCHENGEN">Schengen Zone (EUR)</option>
              <option value="EU_SINGLE_MARKET">EU Single Market (EUR)</option>
              <option value="UK">United Kingdom (GBP)</option>
              <option value="GHANA">Ghana &amp; Accra (GHS)</option>
            </select>
          </div>

          <div className="rounded-xl border border-[#C5D5EC] bg-[#F6F9FE] p-3.5 dark:border-[#24437A] dark:bg-[#0F1F3D]">
            <label htmlFor="ciq-brief-fleet" className="ciq-label block text-xs font-bold">
              Fleet Vehicles: <span className="ciq-tabular">{fleetVehicles}</span> ({dailyKmPerVehicle} km/day)
            </label>
            <input
              id="ciq-brief-fleet"
              type="range"
              min={5}
              max={250}
              step={5}
              value={fleetVehicles}
              onChange={(e) => setFleetVehicles(Number(e.target.value))}
              className="mt-2.5 w-full accent-[#003399]"
            />
            <input
              aria-label="Daily km per vehicle"
              type="range"
              min={20}
              max={180}
              step={5}
              value={dailyKmPerVehicle}
              onChange={(e) => setDailyKmPerVehicle(Number(e.target.value))}
              className="mt-1.5 w-full accent-[#0044B8]"
            />
          </div>

          <div className="rounded-xl border border-[#C5D5EC] bg-[#F6F9FE] p-3.5 dark:border-[#24437A] dark:bg-[#0F1F3D]">
            <label htmlFor="ciq-brief-scrap" className="ciq-label block text-xs font-bold">
              Secondary Metals (CBAM): <span className="ciq-tabular">{monthlyScrapTonnes} t/mo</span>
            </label>
            <input
              id="ciq-brief-scrap"
              type="range"
              min={0}
              max={1000}
              step={10}
              value={monthlyScrapTonnes}
              onChange={(e) => setMonthlyScrapTonnes(Number(e.target.value))}
              className="mt-3 w-full accent-[#003399]"
            />
            <div className="mt-1 text-[11px] text-[#475A78] dark:text-[#9EB6D4]">
              Iron, steel &amp; aluminium batches only
            </div>
          </div>

          <div className="rounded-xl border border-[#C5D5EC] bg-[#F6F9FE] p-3.5 dark:border-[#24437A] dark:bg-[#0F1F3D]">
            <label htmlFor="ciq-brief-pass" className="ciq-label block text-xs font-bold">
              Two-Stage Weighbridge Pass: <span className="ciq-tabular">{twoStagePassPct}%</span>
            </label>
            <input
              id="ciq-brief-pass"
              type="range"
              min={65}
              max={99}
              step={1}
              value={twoStagePassPct}
              onChange={(e) => setTwoStagePassPct(Number(e.target.value))}
              className="mt-3 w-full accent-[#003399]"
            />
            <div className="mt-1 text-[11px] text-[#475A78] dark:text-[#9EB6D4]">
              Gate + Hub anti-fraud lock rate
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4 ciq-tabular">
          <div className="rounded-xl border border-[#C5D5EC] bg-[#F6F9FE] p-4 dark:border-[#24437A] dark:bg-[#0F1F3D]">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#475A78] dark:text-[#9EB6D4]">
              Avoided Fuel Spend
            </div>
            <div className="mt-1 text-lg font-extrabold text-[#003399] dark:text-[#FFCC00]">
              {cfg.symbol}
              {Math.round(metrics.annualFuelSavingsLocal).toLocaleString()}
            </div>
            <div className="mt-0.5 text-xs text-[#475A78] dark:text-[#C5D5EC]">
              {Math.round(metrics.avoidedLitres).toLocaleString()} L/yr saved from lower idling
            </div>
          </div>

          <div className="rounded-xl border border-[#C5D5EC] bg-[#F6F9FE] p-4 dark:border-[#24437A] dark:bg-[#0F1F3D]">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#475A78] dark:text-[#9EB6D4]">
              Fleet Emissions Cut
            </div>
            <div className="mt-1 text-lg font-extrabold text-[#0B1B36] dark:text-white">
              {metrics.fleetCo2AvoidedTonnes.toFixed(1)} tCO2e
            </div>
            <div className="mt-0.5 text-xs text-[#475A78] dark:text-[#C5D5EC]">
              Urban mobility stream (Non-CBAM)
            </div>
          </div>

          <div className="rounded-xl border border-[#C5D5EC] bg-[#F6F9FE] p-4 dark:border-[#24437A] dark:bg-[#0F1F3D]">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#475A78] dark:text-[#9EB6D4]">
              CBAM Exposure Delta
            </div>
            <div className="mt-1 text-lg font-extrabold text-[#003399] dark:text-[#FFCC00]">
              {cfg.symbol}
              {Math.round(metrics.cbamExposureDeltaLocal).toLocaleString()}
            </div>
            <div className="mt-0.5 text-xs text-[#475A78] dark:text-[#C5D5EC]">
              {Math.round(metrics.verifiedAnnualMetalTonnes).toLocaleString()} t/yr locked metals
            </div>
          </div>

          <div className="rounded-xl border border-[#C5D5EC] bg-[#F6F9FE] p-4 dark:border-[#24437A] dark:bg-[#0F1F3D]">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#475A78] dark:text-[#9EB6D4]">
              Metal Embedded CO2e Delta
            </div>
            <div className="mt-1 text-lg font-extrabold text-[#0B1B36] dark:text-white">
              {metrics.metalCo2AvoidedTonnes.toFixed(1)} tCO2e
            </div>
            <div className="mt-0.5 text-xs text-[#475A78] dark:text-[#C5D5EC]">
              Pre-audit evidence for accredited verifiers
            </div>
          </div>
        </div>

        <div className="ciq-dual-notice mt-4">
          <strong>Regulatory Context ({cfg.label}):</strong> {cfg.regulatoryContext}. Urban fleet
          savings and EU/UK CBAM secondary metal streams stay strictly separated; figures are
          planning models and do not replace accredited verifiers or formal customs declarations.
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <button type="button" className="ciq-btn-primary" onClick={handleCopyBrief}>
            <span>{copied ? "Copied Executive Brief (Markdown) ✓" : "Copy Executive Brief (Markdown)"}</span>
          </button>
          <button type="button" className="ciq-btn-outline" onClick={handleDownloadJson}>
            <span>Download Brief Data (.json)</span>
          </button>
          <button
            type="button"
            className="ciq-btn-outline"
            onClick={() => {
              if (typeof window !== "undefined") window.print();
            }}
          >
            <span>Print / Save PDF Brief</span>
          </button>
        </div>
      </div>
    </section>
  );
}