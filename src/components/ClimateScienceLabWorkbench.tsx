"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useI18n } from "../lib/i18n";

function downloadText(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function ClimateScienceLabWorkbench() {
  const { dir } = useI18n();
  const [isAdmin, setIsAdmin] = useState(false);

  // Module A: Global Warming Mitigation & Radiative Forcing State
  const [co2KtYr, setCo2KtYr] = useState<number>(45);
  const [ch4TonYr, setCh4TonYr] = useState<number>(620);
  const [bcTonYr, setBcTonYr] = useState<number>(18);
  const [noxTonYr, setNoxTonYr] = useState<number>(140);
  const [ambientCo2Ppm, setAmbientCo2Ppm] = useState<number>(426);
  const [ecsDegC, setEcsDegC] = useState<number>(3.0);

  // Module B: Coastal Hygroscopic PM2.5 Optical Calibration State
  const [rawPm25, setRawPm25] = useState<number>(68);
  const [rhPct, setRhPct] = useState<number>(84);
  const [kappaRh, setKappaRh] = useState<number>(0.24);
  const [tempC, setTempC] = useState<number>(29);

  useEffect(() => {
    const sync = () => {
      setIsAdmin(typeof window !== "undefined" && window.location.hash.toLowerCase() === "#admin");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  // IPCC AR6 / SLCP Climate Metrics
  const forcing = useMemo(() => {
    const gwp20Co2Kt = co2KtYr;
    const gwp100Co2Kt = co2KtYr;
    const gwp20Ch4Kt = (ch4TonYr * 82.5) / 1000;
    const gwp100Ch4Kt = (ch4TonYr * 29.8) / 1000;
    const gwp20BcKt = (bcTonYr * 3200) / 1000;
    const gwp100BcKt = (bcTonYr * 900) / 1000;

    const totalGwp20Kt = gwp20Co2Kt + gwp20Ch4Kt + gwp20BcKt;
    const totalGwp100Kt = gwp100Co2Kt + gwp100Ch4Kt + gwp100BcKt;
    const slcpShare20Pct = totalGwp20Kt > 0 ? ((gwp20Ch4Kt + gwp20BcKt) / totalGwp20Kt) * 100 : 0;

    // Myhre CO2 radiative forcing vs pre-industrial 278 ppm
    const deltaFCo2 = 5.35 * Math.log(Math.max(278, ambientCo2Ppm) / 278);
    // Equilibrium warming commitment for current CO2 forcing (3.7 W/m2 per doubling)
    const eqWarmingC = (deltaFCo2 / 3.7) * ecsDegC;

    return {
      totalGwp20Kt,
      totalGwp100Kt,
      gwp20Ch4Kt,
      gwp20BcKt,
      slcpShare20Pct,
      deltaFCo2,
      eqWarmingC,
    };
  }, [co2KtYr, ch4TonYr, bcTonYr, ambientCo2Ppm, ecsDegC]);

  // Coastal Hygroscopic Growth Factor f(RH) = 1 + kappa * (RH / (1 - RH))
  const cal = useMemo(() => {
    const aw = Math.min(0.95, Math.max(0.1, rhPct / 100));
    const growthFactor = rhPct >= 60 ? 1 + kappaRh * (aw / (1 - aw)) : 1.0;
    const tempCorrection = 1 + 0.002 * (tempC - 25);
    const calibratedPm25 = rawPm25 / (growthFactor * tempCorrection);
    const biasPct = rawPm25 > 0 ? ((rawPm25 - calibratedPm25) / rawPm25) * 100 : 0;
    return { growthFactor, calibratedPm25, biasPct };
  }, [rawPm25, rhPct, kappaRh, tempC]);

  if (isAdmin) return null;

  const exportClimateJson = () => {
    const payload = {
      schema: "CarbonIQ.ClimateScienceLab.v1",
      exportedUtc: new Date().toISOString(),
      inputs: {
        co2KtYr,
        ch4TonYr,
        bcTonYr,
        noxTonYr,
        ambientCo2Ppm,
        ecsDegC,
        opticalSensor: { rawPm25, rhPct, kappaRh, tempC },
      },
      outputs: {
        totalGwp20KtCo2e: Number(forcing.totalGwp20Kt.toFixed(3)),
        totalGwp100KtCo2e: Number(forcing.totalGwp100Kt.toFixed(3)),
        slcpShare20yrPct: Number(forcing.slcpShare20Pct.toFixed(2)),
        co2RadiativeForcingWm2: Number(forcing.deltaFCo2.toFixed(4)),
        co2EquilibriumCommitmentC: Number(forcing.eqWarmingC.toFixed(3)),
        hygroscopicGrowthFactor: Number(cal.growthFactor.toFixed(3)),
        calibratedPm25Ugm3: Number(cal.calibratedPm25.toFixed(2)),
        opticalBiasRemovedPct: Number(cal.biasPct.toFixed(2)),
      },
    };
    downloadText("carboniq-climate-science-scenario.json", JSON.stringify(payload, null, 2), "application/json");
  };

  const exportColocationPy = () => {
    const py = `"""CarbonIQ Climate Science Lab - Hygroscopic PM2.5 Co-Location & GWP20/100 Script."""
import math
import numpy as np

# 1. IPCC AR6 / SLCP Radiative Forcing & GWP20 vs GWP100 Summary
co2_kt, ch4_t, bc_t = ${co2KtYr}, ${ch4TonYr}, ${bcTonYr}
gwp20_kt = co2_kt + (ch4_t * 82.5 + bc_t * 3200.0) / 1000.0
gwp100_kt = co2_kt + (ch4_t * 29.8 + bc_t * 900.0) / 1000.0
delta_f_co2 = 5.35 * math.log(${ambientCo2Ppm} / 278.0)
print(f"GWP20: {gwp20_kt:.2f} ktCO2e | GWP100: {gwp100_kt:.2f} ktCO2e | dF_CO2: {delta_f_co2:.3f} W/m2")

# 2. Coastal Optical PM2.5 Hygroscopic Drift Correction: PM_cal = PM_raw / (1 + k * RH/(1-RH))
def correct_pm25(pm_raw: float, rh_pct: float, kappa: float = ${kappaRh}) -> float:
    aw = min(0.95, max(0.10, rh_pct / 100.0))
    f_rh = 1.0 + kappa * (aw / (1.0 - aw)) if rh_pct >= 60.0 else 1.0
    return pm_raw / f_rh

print(f"Raw PM2.5={${rawPm25}} ug/m3 at RH={${rhPct}}% -> Calibrated={correct_pm25(${rawPm25}, ${rhPct}):.2f} ug/m3")
`;
    downloadText("carboniq_climate_physics_calibration.py", py, "text/x-python");
  };

  return (
    <section
      dir={dir}
      data-ciq-climate-lab="true"
      aria-label="Climate Science Lab: Radiative Forcing, SLCPs & Atmospheric Calibration"
      style={{ maxWidth: 1180, margin: "12px auto 14px", padding: "0 16px" }}
    >
      <div
        style={{
          background: "var(--ciq-surface, #ffffff)",
          color: "var(--ciq-ink, #0b1324)",
          borderColor: "var(--ciq-border, #d8e2ee)",
          borderInlineStart: "4px solid var(--ciq-signal, #15803d)",
        }}
        className="rounded-2xl border p-5 shadow-sm"
      >
        {/* Header */}
        <div
          style={{ borderColor: "var(--ciq-border, #d8e2ee)" }}
          className="flex flex-wrap items-start justify-between gap-3 border-b pb-4"
        >
          <div style={{ maxWidth: 780 }}>
            <span
              style={{
                background: "var(--ciq-accent-soft)",
                color: "var(--ciq-accent, #0f766e)",
                borderColor: "var(--ciq-border, #d8e2ee)",
              }}
              className="inline-flex rounded-full border px-3 py-0.5 text-[11px] font-bold"
            >
              Climate Science Lab · Atmospheric Physics · GHG + SLCP Radiative Forcing
            </span>
            <h2 className="mt-2 text-lg font-extrabold">
              Global Warming Mitigation Physics, SLCP Forcing &amp; Sensor Calibration Workbench
            </h2>
            <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-1 text-xs leading-relaxed">
              Built specifically for climate scientists tackling near-term and multi-century warming: compare
              GWP20 vs. GWP100 mitigation portfolios (CO2, CH4, Black Carbon, NOx), evaluate Myhre radiative
              forcing, and correct coastal hygroscopic drift on optical PM2.5 monitors.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportClimateJson}
              style={{ background: "var(--ciq-accent, #0f766e)", color: "#ffffff" }}
              className="min-h-[34px] rounded-lg px-3 py-1.5 font-mono text-xs font-bold"
            >
              Export Scenario .json
            </button>
            <button
              type="button"
              onClick={exportColocationPy}
              style={{
                background: "var(--ciq-surface-alt, #f1f5f9)",
                color: "var(--ciq-ink, #0b1324)",
                borderColor: "var(--ciq-border, #d8e2ee)",
              }}
              className="min-h-[34px] rounded-lg border px-3 py-1.5 font-mono text-xs font-bold"
            >
              Export Calibration .py
            </button>
          </div>
        </div>

        {/* Two Scientific Instruments Side-by-Side */}
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {/* Instrument 1: Radiative Forcing & GWP20 vs GWP100 SLCP Abatement */}
          <div
            style={{ background: "var(--ciq-bg, #eef2f7)", borderColor: "var(--ciq-border, #d8e2ee)" }}
            className="rounded-xl border p-4"
          >
            <div style={{ color: "var(--ciq-signal, #15803d)" }} className="text-[11px] font-extrabold uppercase">
              1. Global Warming Portfolio: Long-Lived GHGs vs. Near-Term SLCPs
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs" style={{ fontVariantNumeric: "tabular-nums" }}>
              <label className="block font-bold">
                <span>CO2 Abated: {co2KtYr} kt/yr</span>
                <input
                  type="range"
                  min={0}
                  max={250}
                  step={5}
                  value={co2KtYr}
                  onChange={(e) => setCo2KtYr(Number(e.target.value))}
                  className="mt-1 w-full accent-teal-600"
                />
              </label>

              <label className="block font-bold">
                <span>Landfill CH4 Diverted: {ch4TonYr} t/yr</span>
                <input
                  type="range"
                  min={0}
                  max={2500}
                  step={20}
                  value={ch4TonYr}
                  onChange={(e) => setCh4TonYr(Number(e.target.value))}
                  className="mt-1 w-full accent-teal-600"
                />
              </label>

              <label className="block font-bold">
                <span>Black Carbon (BC) Cut: {bcTonYr} t/yr</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={bcTonYr}
                  onChange={(e) => setBcTonYr(Number(e.target.value))}
                  className="mt-1 w-full accent-amber-600"
                />
              </label>

              <label className="block font-bold">
                <span>NOx Smog Precursor Cut: {noxTonYr} t/yr</span>
                <input
                  type="range"
                  min={0}
                  max={600}
                  step={10}
                  value={noxTonYr}
                  onChange={(e) => setNoxTonYr(Number(e.target.value))}
                  className="mt-1 w-full accent-blue-600"
                />
              </label>

              <label className="block font-bold">
                <span>Ambient CO2: {ambientCo2Ppm} ppm</span>
                <input
                  type="range"
                  min={280}
                  max={560}
                  step={2}
                  value={ambientCo2Ppm}
                  onChange={(e) => setAmbientCo2Ppm(Number(e.target.value))}
                  className="mt-1 w-full accent-red-600"
                />
              </label>

              <label className="block font-bold">
                <span>Climate Sensitivity (ECS): {ecsDegC.toFixed(1)} °C</span>
                <input
                  type="range"
                  min={2.0}
                  max={4.5}
                  step={0.1}
                  value={ecsDegC}
                  onChange={(e) => setEcsDegC(Number(e.target.value))}
                  className="mt-1 w-full accent-red-600"
                />
              </label>
            </div>

            <div className="mt-3.5 grid grid-cols-3 gap-2 font-mono text-xs" style={{ fontVariantNumeric: "tabular-nums" }}>
              <div style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-signal, #15803d)" }} className="rounded-lg border p-2.5">
                <div className="text-[10px] opacity-75">20-Yr Impact (GWP20)</div>
                <div style={{ color: "var(--ciq-signal, #15803d)" }} className="mt-0.5 text-sm font-extrabold">
                  {forcing.totalGwp20Kt.toFixed(1)} kt
                </div>
                <div className="text-[10px] opacity-75">SLCP share: {forcing.slcpShare20Pct.toFixed(0)}%</div>
              </div>

              <div style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }} className="rounded-lg border p-2.5">
                <div className="text-[10px] opacity-75">100-Yr Impact (GWP100)</div>
                <div className="mt-0.5 text-sm font-extrabold">{forcing.totalGwp100Kt.toFixed(1)} kt</div>
                <div className="text-[10px] opacity-75">CO2e avoided/yr</div>
              </div>

              <div style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }} className="rounded-lg border p-2.5">
                <div className="text-[10px] opacity-75">Myhre ΔF (CO2)</div>
                <div className="mt-0.5 text-sm font-extrabold">+{forcing.deltaFCo2.toFixed(2)} W/m²</div>
                <div className="text-[10px] opacity-75">Eq: +{forcing.eqWarmingC.toFixed(2)} °C</div>
              </div>
            </div>

            <div
              style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
              className="mt-2.5 rounded-lg border p-2.5 font-mono text-[10px] leading-relaxed opacity-90"
            >
              <div>• Soot (Shortwave Absorber): CnHm + O2 → αCO2 + βCO + γC(BC) + H2O</div>
              <div>• Ozone Smog Photolysis: NO2 + hν (λ &lt; 420 nm) → NO + O(³P); O(³P) + O2 + M → O3 + M</div>
              <div>• Anaerobic Methanogenesis: C6H12O6 → 3CO2 + 3CH4 (GWP20 ≈ 82.5; diverted aerobically via BSF)</div>
            </div>
          </div>

          {/* Instrument 2: Coastal Hygroscopic PM2.5 Calibration Simulator */}
          <div
            style={{ background: "var(--ciq-bg, #eef2f7)", borderColor: "var(--ciq-border, #d8e2ee)" }}
            className="flex flex-col justify-between rounded-xl border p-4"
          >
            <div>
              <div style={{ color: "var(--ciq-accent, #0f766e)" }} className="text-[11px] font-extrabold uppercase">
                2. Coastal Aerosol Physics: Optical PM2.5 Hygroscopic Drift Calibration
              </div>
              <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-1 text-xs leading-relaxed">
                In humid coastal cities (75%–90% RH), hygroscopic aerosol water uptake swells fine soot and biases
                low-cost laser counters (PMS5003) upward. Simulate co-location correction with BME280/SHT31 RH/T data:
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs" style={{ fontVariantNumeric: "tabular-nums" }}>
                <label className="block font-bold">
                  <span>Raw Optical PM2.5: {rawPm25} µg/m³</span>
                  <input
                    type="range"
                    min={5}
                    max={180}
                    step={1}
                    value={rawPm25}
                    onChange={(e) => setRawPm25(Number(e.target.value))}
                    className="mt-1 w-full accent-teal-600"
                  />
                </label>

                <label className="block font-bold">
                  <span>Coastal Relative Humidity: {rhPct}%</span>
                  <input
                    type="range"
                    min={30}
                    max={95}
                    step={1}
                    value={rhPct}
                    onChange={(e) => setRhPct(Number(e.target.value))}
                    className="mt-1 w-full accent-blue-600"
                  />
                </label>

                <label className="block font-bold">
                  <span>Hygroscopic κ Parameter: {kappaRh.toFixed(2)}</span>
                  <input
                    type="range"
                    min={0.05}
                    max={0.55}
                    step={0.01}
                    value={kappaRh}
                    onChange={(e) => setKappaRh(Number(e.target.value))}
                    className="mt-1 w-full accent-amber-600"
                  />
                </label>

                <label className="block font-bold">
                  <span>Ambient Temperature: {tempC} °C</span>
                  <input
                    type="range"
                    min={10}
                    max={45}
                    step={1}
                    value={tempC}
                    onChange={(e) => setTempC(Number(e.target.value))}
                    className="mt-1 w-full accent-amber-600"
                  />
                </label>
              </div>
            </div>

            <div>
              <div className="mt-3.5 grid grid-cols-3 gap-2 font-mono text-xs" style={{ fontVariantNumeric: "tabular-nums" }}>
                <div style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-accent, #0f766e)" }} className="rounded-lg border p-2.5">
                  <div className="text-[10px] opacity-75">Calibrated PM2.5</div>
                  <div style={{ color: "var(--ciq-accent, #0f766e)" }} className="mt-0.5 text-sm font-extrabold">
                    {cal.calibratedPm25.toFixed(1)} µg/m³
                  </div>
                  <div className="text-[10px] opacity-75">vs {rawPm25} raw</div>
                </div>

                <div style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }} className="rounded-lg border p-2.5">
                  <div className="text-[10px] opacity-75">Growth Factor f(RH)</div>
                  <div className="mt-0.5 text-sm font-extrabold">{cal.growthFactor.toFixed(2)}×</div>
                  <div className="text-[10px] opacity-75">Köhler swelling</div>
                </div>

                <div style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }} className="rounded-lg border p-2.5">
                  <div className="text-[10px] opacity-75">Bias Removed</div>
                  <div className="mt-0.5 text-sm font-extrabold">−{cal.biasPct.toFixed(1)}%</div>
                  <div className="text-[10px] opacity-75">{rhPct >= 75 ? "High RH Alert" : "Low Drift"}</div>
                </div>
              </div>

              <div
                style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                className="mt-2.5 rounded-lg border p-2.5 font-mono text-[10px] leading-relaxed opacity-90"
              >
                <div>f(RH) = 1 + κ · (RH/100) / (1 − RH/100) for RH ≥ 60% · Fit κ via 48–72h EPA / Physics Dept co-location.</div>
                <div>Dynamic SLCP Edge Cost: W_ij = α·d_ij + β·ι_ij·(φ_BC·E_PM2.5 + φ_NOx·E_NOx)</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
