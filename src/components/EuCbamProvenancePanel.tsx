"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useLabI18n } from "../lib/i18nLab";

type RegimeMode = "EU_2026" | "UK_2027";
type ScopeFilter = "ALL" | "CBAM" | "LOCAL";

interface ChainBatch {
  batchId: string;
  cnCode: string;
  materialStream: string;
  originCountry: string;
  installationId: string;
  productionRoute: string;
  isCbamMetal: boolean;
  netMassKg: number;
  customsValueGbp: number;
  defaultSeeTco2PerT: number;
  actualDirectSeeTco2PerT: number;
  precursorSeeTco2PerT: number;
  carbonPricePaidEurPerT: number;
  gateVerified: boolean;
  hubWeighbridgeVerified: boolean;
  recordedUtc: string;
}

const FOREIGN_CARBON_SCHEMES = [
  { id: "none", label: "None / Unpriced Origin (€0/t)", eurPerT: 0 },
  { id: "cn_ets", label: "China National ETS — Steel/Alum/Cement (~€11.50/t)", eurPerT: 11.5 },
  { id: "za_tax", label: "South Africa Carbon Tax (~€10.20/t)", eurPerT: 10.2 },
  { id: "jp_gx", label: "Japan GX-ETS Qualifying Rate (~€8.40/t)", eurPerT: 8.4 },
  { id: "in_ccts", label: "India Carbon Credit Trading Scheme — CCTS (~€6.50/t)", eurPerT: 6.5 },
  { id: "tr_ets", label: "Türkiye ETS 2026-27 Pilot (100% free alloc. €0/t)", eurPerT: 0 },
  { id: "tw_fee", label: "Taiwan Carbon Fee (~€8.80/t)", eurPerT: 8.8 },
  { id: "ch_ets", label: "Swiss ETS — CHETS (Linked / Exempt ~€68.00/t)", eurPerT: 68.0 },
];

const CBAM_STORAGE_KEY = "ciq_cbam_workbench_v2";

const CN_PRESETS = [
  {
    cnCode: "7601 20 80",
    label: "Secondary Aluminium Alloy (CN 7601 20 80)",
    isCbamMetal: true,
    route: "Secondary Remelt (Verified Scrap)",
    defaultSee: 10.4,
    actualDirectSee: 0.65,
    precursorSee: 0.15,
  },
  {
    cnCode: "7207 11 14",
    label: "Recycled Steel Billet — EAF (CN 7207 11 14)",
    isCbamMetal: true,
    route: "Electric Arc Furnace (100% Scrap)",
    defaultSee: 2.55,
    actualDirectSee: 0.42,
    precursorSee: 0.12,
  },
  {
    cnCode: "7318 15 95",
    label: "Recycled Steel Fasteners (CN 7318 15 95)",
    isCbamMetal: true,
    route: "Secondary Rolling / Cold Forming",
    defaultSee: 2.78,
    actualDirectSee: 0.68,
    precursorSee: 0.24,
  },
  {
    cnCode: "NON-CBAM",
    label: "Local Packaging & Civic Air Stream (Non-CBAM)",
    isCbamMetal: false,
    route: "Domestic Circularity / Municipal MRV",
    defaultSee: 0,
    actualDirectSee: 0,
    precursorSee: 0,
  },
];

const INITIAL_BATCHES: ChainBatch[] = [
  {
    batchId: "CIQ-ACC-AL-0842",
    cnCode: "7601 20 80",
    materialStream: "Secondary Aluminium Scrap Ingot",
    originCountry: "GH (Tema / Accra)",
    installationId: "GH-TEMA-REMELT-01",
    productionRoute: "Secondary Remelt (Verified Scrap)",
    isCbamMetal: true,
    netMassKg: 14200.5,
    customsValueGbp: 26800,
    defaultSeeTco2PerT: 10.4,
    actualDirectSeeTco2PerT: 0.65,
    precursorSeeTco2PerT: 0.15,
    carbonPricePaidEurPerT: 0,
    gateVerified: true,
    hubWeighbridgeVerified: true,
    recordedUtc: "2026-11-28T09:15:00Z",
  },
  {
    batchId: "CIQ-ACC-ST-0319",
    cnCode: "7207 11 14",
    materialStream: "Recycled Steel Billet (EAF)",
    originCountry: "GH (Accra Industrial)",
    installationId: "GH-ACC-EAF-04",
    productionRoute: "Electric Arc Furnace (100% Scrap)",
    isCbamMetal: true,
    netMassKg: 28500.0,
    customsValueGbp: 24900,
    defaultSeeTco2PerT: 2.55,
    actualDirectSeeTco2PerT: 0.42,
    precursorSeeTco2PerT: 0.12,
    carbonPricePaidEurPerT: 0,
    gateVerified: true,
    hubWeighbridgeVerified: false,
    recordedUtc: "2026-12-02T14:40:00Z",
  },
  {
    batchId: "CIQ-UGL-PKG-0114",
    cnCode: "NON-CBAM",
    materialStream: "Campus Packaging & Air (Non-CBAM)",
    originCountry: "GH (UG Legon)",
    installationId: "GH-UGL-CIVIC-01",
    productionRoute: "Domestic Circularity / Municipal MRV",
    isCbamMetal: false,
    netMassKg: 194.2,
    customsValueGbp: 0,
    defaultSeeTco2PerT: 0,
    actualDirectSeeTco2PerT: 0,
    precursorSeeTco2PerT: 0,
    carbonPricePaidEurPerT: 0,
    gateVerified: true,
    hubWeighbridgeVerified: true,
    recordedUtc: "2026-12-03T11:20:00Z",
  },
];

function downloadBlob(filename: string, content: string, mime: string): void {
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

function deterministicBatchHash(b: ChainBatch): string {
  const payload = `${b.batchId}|${b.cnCode}|${b.netMassKg.toFixed(2)}|${b.installationId}|${b.gateVerified}|${b.hubWeighbridgeVerified}`;
  let h = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    h ^= payload.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `CIQ-FNV-${(h >>> 0).toString(16).padStart(8, "0").toUpperCase()}`;
}

export default function EuCbamProvenancePanel() {
  const { lt, dir } = useLabI18n();
  const [regime, setRegime] = useState<RegimeMode>("EU_2026");
  const [selectedScope, setSelectedScope] = useState<ScopeFilter>("ALL");
  const [euEtsPriceEur, setEuEtsPriceEur] = useState<number>(82.32);
  const [foreignSchemeId, setForeignSchemeId] = useState<string>("none");
  const [ukSteelRateGbp, setUkSteelRateGbp] = useState<number>(9.69);
  const [ukAlumRateGbp, setUkAlumRateGbp] = useState<number>(9.79);
  const [batches, setBatches] = useState<ChainBatch[]>(INITIAL_BATCHES);
  const [showAddForm, setShowAddForm] = useState<boolean>(false);

  // Add-batch form fields
  const [presetIdx, setPresetIdx] = useState<number>(0);
  const [newOrigin, setNewOrigin] = useState<string>("GH (Tema Port)");
  const [newInstId, setNewInstId] = useState<string>("GH-TEMA-HUB-09");
  const [newMassKg, setNewMassKg] = useState<string>("12500");
  const [newValueGbp, setNewValueGbp] = useState<string>("21500");
  const [newActualSee, setNewActualSee] = useState<string>("0.62");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CBAM_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ChainBatch[];
        if (Array.isArray(parsed) && parsed.length > 0) setBatches(parsed);
      }
    } catch {
      // Ignore storage limits
    }
  }, []);

  const persistBatches = (next: ChainBatch[]) => {
    setBatches(next);
    try {
      window.localStorage.setItem(CBAM_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage limits
    }
  };

  const toggleWeighbridge = (batchId: string) => {
    persistBatches(
      batches.map((b) =>
        b.batchId === batchId
          ? { ...b, hubWeighbridgeVerified: !b.hubWeighbridgeVerified }
          : b
      )
    );
  };

  const handleAddBatch = (e: React.FormEvent) => {
    e.preventDefault();
    const preset = CN_PRESETS[presetIdx] || CN_PRESETS[0];
    const kg = Math.max(1, Number(newMassKg) || 1000);
    const gbp = Math.max(0, Number(newValueGbp) || 0);
    const actualSee = Math.max(0, Number(newActualSee) || preset.actualDirectSee);
    const codeTag = preset.cnCode.startsWith("76") ? "AL" : preset.cnCode.startsWith("72") || preset.cnCode.startsWith("73") ? "ST" : "LOC";
    const id = `CIQ-${codeTag}-${String(Math.floor(1000 + Math.random() * 9000))}`;

    const created: ChainBatch = {
      batchId: id,
      cnCode: preset.cnCode,
      materialStream: preset.label,
      originCountry: newOrigin.trim() || "GH",
      installationId: newInstId.trim() || "GH-HUB-NEW",
      productionRoute: preset.route,
      isCbamMetal: preset.isCbamMetal,
      netMassKg: kg,
      customsValueGbp: gbp,
      defaultSeeTco2PerT: preset.defaultSee,
      actualDirectSeeTco2PerT: actualSee,
      precursorSeeTco2PerT: preset.precursorSee,
      carbonPricePaidEurPerT: 0,
      gateVerified: true,
      hubWeighbridgeVerified: false,
      recordedUtc: new Date().toISOString(),
    };
    persistBatches([created, ...batches]);
    setShowAddForm(false);
  };

  const summary = useMemo(() => {
    const cbamBatches = batches.filter((b) => b.isCbamMetal);
    const totalCbamTonnes = cbamBatches.reduce((sum, b) => sum + b.netMassKg / 1000, 0);
    const totalCbamValueGbp = cbamBatches.reduce((sum, b) => sum + b.customsValueGbp, 0);

    let defaultCost = 0;
    let verifiedActualCost = 0;
    let totalDefaultTco2 = 0;
    let totalActualTco2 = 0;

    for (const b of cbamBatches) {
      const tonnes = b.netMassKg / 1000;
      const isLocked = b.gateVerified && b.hubWeighbridgeVerified;
      const defTco2 = tonnes * b.defaultSeeTco2PerT;
      // Unverified batches fall back to punitive default values under EU/UK rules
      const actIntensity = isLocked
        ? b.actualDirectSeeTco2PerT + b.precursorSeeTco2PerT
        : b.defaultSeeTco2PerT;
      const actTco2 = tonnes * actIntensity;

      totalDefaultTco2 += defTco2;
      totalActualTco2 += actTco2;

      const foreignCreditEur = FOREIGN_CARBON_SCHEMES.find((s) => s.id === foreignSchemeId)?.eurPerT || 0;
      if (regime === "EU_2026") {
        const netRate = Math.max(0, euEtsPriceEur - Math.max(b.carbonPricePaidEurPerT, foreignCreditEur));
        defaultCost += defTco2 * netRate;
        verifiedActualCost += actTco2 * netRate;
      } else {
        const ukBase = b.cnCode.startsWith("76") ? ukAlumRateGbp : ukSteelRateGbp;
        const ukNetRate = Math.max(0, ukBase - foreignCreditEur * 0.85);
        defaultCost += defTco2 * ukNetRate;
        verifiedActualCost += actTco2 * ukNetRate;
      }
    }

    return {
      totalCbamTonnes,
      totalCbamValueGbp,
      euThresholdExceeded: totalCbamTonnes > 50,
      ukThresholdExceeded: totalCbamValueGbp >= 50000,
      totalDefaultTco2,
      totalActualTco2,
      defaultCost,
      verifiedActualCost,
      savings: Math.max(0, defaultCost - verifiedActualCost),
      lockedCount: batches.filter((b) => b.gateVerified && b.hubWeighbridgeVerified).length,
    };
  }, [batches, regime, euEtsPriceEur, ukSteelRateGbp, ukAlumRateGbp, foreignSchemeId]);

  const filtered = batches.filter((b) => {
    if (selectedScope === "CBAM") return b.isCbamMetal;
    if (selectedScope === "LOCAL") return !b.isCbamMetal;
    return true;
  });

  const currencySymbol = regime === "EU_2026" ? "€" : "£";

  const exportPreAuditJson = () => {
    const payload = {
      schema: "CarbonIQ.CBAM.PreAudit.v2",
      disclaimer:
        "Structured pre-audit provenance pack for downstream customs declarants and accredited verifiers. Does not replace official EU CBAM Registry or HMRC filings.",
      regime: regime === "EU_2026" ? "EU CBAM Definitive (Reg. EU 2025/2547)" : "UK CBAM (Starts 1 Jan 2027)",
      generatedUtc: new Date().toISOString(),
      thresholds: {
        euAnnualMassTonnes: Number(summary.totalCbamTonnes.toFixed(3)),
        eu50TonneThresholdTriggered: summary.euThresholdExceeded,
        ukAnnualValueGbp: summary.totalCbamValueGbp,
        uk50kGbpThresholdTriggered: summary.ukThresholdExceeded,
      },
      financialComparison: {
        currency: regime === "EU_2026" ? "EUR" : "GBP",
        defaultLiability: Number(summary.defaultCost.toFixed(2)),
        verifiedActualLiability: Number(summary.verifiedActualCost.toFixed(2)),
        estimatedSavingsFromVerifiedScrap: Number(summary.savings.toFixed(2)),
      },
      cbamMetalBatches: batches
        .filter((b) => b.isCbamMetal)
        .map((b) => ({
          ...b,
          twoStageLockStatus:
            b.gateVerified && b.hubWeighbridgeVerified ? "LOCKED_FOR_VERIFIER" : "PENDING_HUB_WEIGHBRIDGE_FALLBACK_TO_DEFAULT",
          provenanceHash: deterministicBatchHash(b),
        })),
      excludedNonCbamLocalStreamsCount: batches.filter((b) => !b.isCbamMetal).length,
    };
    downloadBlob(
      `carboniq-cbam-preaudit-${regime.toLowerCase()}.json`,
      JSON.stringify(payload, null, 2),
      "application/json"
    );
  };

  const exportPreAuditCsv = () => {
    const headers = [
      "batch_id",
      "cn_code",
      "material_stream",
      "is_cbam_scope",
      "origin",
      "installation_id",
      "production_route",
      "net_mass_kg_excl_packaging",
      "customs_value_gbp",
      "default_see_tco2_per_t",
      "actual_direct_see_tco2_per_t",
      "precursor_see_tco2_per_t",
      "two_stage_locked",
      "provenance_hash",
    ];
    const rows = batches.map((b) => [
      b.batchId,
      b.cnCode,
      `"${b.materialStream.replace(/"/g, '""')}"`,
      b.isCbamMetal,
      `"${b.originCountry.replace(/"/g, '""')}"`,
      b.installationId,
      `"${b.productionRoute.replace(/"/g, '""')}"`,
      b.netMassKg.toFixed(2),
      b.customsValueGbp.toFixed(2),
      b.defaultSeeTco2PerT.toFixed(3),
      b.actualDirectSeeTco2PerT.toFixed(3),
      b.precursorSeeTco2PerT.toFixed(3),
      b.gateVerified && b.hubWeighbridgeVerified,
      deterministicBatchHash(b),
    ]);
    downloadBlob(
      `carboniq-cbam-register-${regime.toLowerCase()}.csv`,
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n"),
      "text/csv;charset=utf-8"
    );
  };

  return (
    <section
      dir={dir}
      data-ciq-cbam-workbench="true"
      style={{
        background: "var(--ciq-surface, #ffffff)",
        color: "var(--ciq-ink, #0b1324)",
        borderColor: "var(--ciq-border, #d8e2ee)",
      }}
      className="rounded-2xl border p-5 shadow-sm"
    >
      {/* Header */}
      <div
        style={{ borderColor: "var(--ciq-border, #d8e2ee)" }}
        className="flex flex-wrap items-start justify-between gap-3 border-b pb-4"
      >
        <div style={{ maxWidth: 760 }}>
          <div className="flex flex-wrap items-center gap-2">
            <span
              style={{
                background: "var(--ciq-accent-soft)",
                color: "var(--ciq-accent, #0f766e)",
                borderColor: "var(--ciq-border, #d8e2ee)",
              }}
              className="inline-flex rounded-full border px-3 py-0.5 text-[11px] font-bold"
            >
              {lt.cbamBadge}
            </span>
            <span
              style={{
                background: "rgba(217, 119, 6, 0.14)",
                color: "#b45309",
              }}
              className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-extrabold"
            >
              Pre-Audit Workbench · Demo Telemetry
            </span>
          </div>
          <h2 className="mt-2 text-lg font-extrabold">{lt.cbamTitle}</h2>
          <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-1 text-xs leading-relaxed">
            {lt.cbamSubtitle}
          </p>
          <p style={{ color: "var(--ciq-accent, #0f766e)" }} className="mt-1.5 text-xs font-bold">
            {lt.cbamInstructionNote}
          </p>
        </div>

        {/* Regime Toggle + Two-Stage Counter */}
        <div className="flex flex-col items-end gap-2">
          <div
            style={{ background: "var(--ciq-surface-alt, #f1f5f9)", borderColor: "var(--ciq-border, #d8e2ee)" }}
            className="inline-flex rounded-xl border p-1"
            role="group"
            aria-label="CBAM jurisdiction selector"
          >
            <button
              type="button"
              onClick={() => setRegime("EU_2026")}
              style={{
                background: regime === "EU_2026" ? "var(--ciq-accent, #0f766e)" : "transparent",
                color: regime === "EU_2026" ? "#ffffff" : "var(--ciq-ink, #0b1324)",
              }}
              className="rounded-lg px-3 py-1 text-xs font-extrabold transition"
            >
              EU CBAM (2026 Live)
            </button>
            <button
              type="button"
              onClick={() => setRegime("UK_2027")}
              style={{
                background: regime === "UK_2027" ? "var(--ciq-accent, #0f766e)" : "transparent",
                color: regime === "UK_2027" ? "#ffffff" : "var(--ciq-ink, #0b1324)",
              }}
              className="rounded-lg px-3 py-1 text-xs font-extrabold transition"
            >
              UK CBAM (Jan 2027)
            </button>
          </div>

          <div
            style={{
              background: "var(--ciq-bg, #eef2f7)",
              borderColor: "var(--ciq-border, #d8e2ee)",
              fontVariantNumeric: "tabular-nums",
            }}
            className="rounded-xl border px-3.5 py-1.5 text-end text-xs"
          >
            <span style={{ color: "var(--ciq-muted, #475569)" }}>{lt.cbamLocksActive}: </span>
            <strong style={{ color: "var(--ciq-signal, #15803d)" }}>
              {summary.lockedCount} / {batches.length} {lt.cbamBatchesWord}
            </strong>
          </div>
        </div>
      </div>

      {/* Live Default vs. Verified Actuals Liability & Threshold Strip */}
      <div
        className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        <div
          style={{ background: "var(--ciq-bg, #eef2f7)", borderColor: "var(--ciq-border, #d8e2ee)" }}
          className="rounded-xl border p-3.5"
        >
          <div style={{ color: "var(--ciq-muted, #475569)" }} className="text-[10px] font-bold uppercase">
            {regime === "EU_2026" ? "EU 50-Tonne Mass Threshold" : "UK £50,000 Value Threshold"}
          </div>
          <div className="mt-1 font-mono text-base font-extrabold">
            {regime === "EU_2026"
              ? `${summary.totalCbamTonnes.toFixed(2)} t / 50 t`
              : `£${summary.totalCbamValueGbp.toLocaleString()} / £50,000`}
          </div>
          <div
            style={{
              color:
                (regime === "EU_2026" ? summary.euThresholdExceeded : summary.ukThresholdExceeded)
                  ? "#b91c1c"
                  : "var(--ciq-signal, #15803d)",
            }}
            className="mt-0.5 text-[11px] font-bold"
          >
            {(regime === "EU_2026" ? summary.euThresholdExceeded : summary.ukThresholdExceeded)
              ? "In-Scope — Declaration Required"
              : "Below Threshold (Monitor Rolling Total)"}
          </div>
        </div>

        <div
          style={{ background: "var(--ciq-bg, #eef2f7)", borderColor: "var(--ciq-border, #d8e2ee)" }}
          className="rounded-xl border p-3.5"
        >
          <div style={{ color: "var(--ciq-muted, #475569)" }} className="text-[10px] font-bold uppercase">
            Unverified Default Exposure
          </div>
          <div className="mt-1 font-mono text-base font-extrabold text-red-600">
            {currencySymbol}
            {Math.round(summary.defaultCost).toLocaleString()}
          </div>
          <div style={{ color: "var(--ciq-muted, #475569)" }} className="mt-0.5 font-mono text-[11px]">
            {summary.totalDefaultTco2.toFixed(1)} tCO2e (default factors)
          </div>
        </div>

        <div
          style={{ background: "var(--ciq-bg, #eef2f7)", borderColor: "var(--ciq-border, #d8e2ee)" }}
          className="rounded-xl border p-3.5"
        >
          <div style={{ color: "var(--ciq-muted, #475569)" }} className="text-[10px] font-bold uppercase">
            Two-Stage Verified Actuals
          </div>
          <div className="mt-1 font-mono text-base font-extrabold">
            {currencySymbol}
            {Math.round(summary.verifiedActualCost).toLocaleString()}
          </div>
          <div style={{ color: "var(--ciq-muted, #475569)" }} className="mt-0.5 font-mono text-[11px]">
            {summary.totalActualTco2.toFixed(1)} tCO2e (unlocked batches revert to default)
          </div>
        </div>

        <div
          style={{
            background: "var(--ciq-accent-soft)",
            borderColor: "var(--ciq-signal, #15803d)",
          }}
          className="rounded-xl border p-3.5"
        >
          <div style={{ color: "var(--ciq-signal, #15803d)" }} className="text-[10px] font-bold uppercase">
            Scrap Provenance Savings
          </div>
          <div style={{ color: "var(--ciq-signal, #15803d)" }} className="mt-1 font-mono text-base font-extrabold">
            {currencySymbol}
            {Math.round(summary.savings).toLocaleString()} saved
          </div>
          <div style={{ color: "var(--ciq-muted, #475569)" }} className="mt-0.5 text-[11px]">
            Lock pending batches to unlock full savings
          </div>
        </div>
      </div>

      {/* Rate Controls + Export Actions */}
      <div
        style={{ background: "var(--ciq-bg, #eef2f7)", borderColor: "var(--ciq-border, #d8e2ee)" }}
        className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3"
      >
        {regime === "EU_2026" ? (
          <label className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span>EU ETS Certificate Rate (€/tCO2e):</span>
            <input
              type="range"
              min={45}
              max={130}
              step={1}
              value={euEtsPriceEur}
              onChange={(e) => setEuEtsPriceEur(Number(e.target.value))}
              className="w-32 accent-teal-600"
            />
            <span className="font-mono">€{euEtsPriceEur}/t</span>
            <span style={{ color: "var(--ciq-muted, #475569)" }} className="text-[11px] font-normal">
              (Q3 2026 €82.32/t · Norway/Iceland join 1 Jan 2027 · Decl. 30 Sep 2027)
            </span>
          </label>
        ) : (
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
            <label className="flex items-center gap-1.5">
              <span>UK Steel (£/tCO2e):</span>
              <input
                type="number"
                step="0.01"
                value={ukSteelRateGbp}
                onChange={(e) => setUkSteelRateGbp(Math.max(0, Number(e.target.value) || 0))}
                style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                className="w-20 rounded border px-2 py-1 font-mono text-xs"
              />
            </label>
            <label className="flex items-center gap-1.5">
              <span>UK Aluminium (£/tCO2e):</span>
              <input
                type="number"
                step="0.01"
                value={ukAlumRateGbp}
                onChange={(e) => setUkAlumRateGbp(Math.max(0, Number(e.target.value) || 0))}
                style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                className="w-20 rounded border px-2 py-1 font-mono text-xs"
              />
            </label>
            <span style={{ color: "var(--ciq-muted, #475569)" }} className="text-[11px] font-normal">
              (Starts 1 Jan 2027 · First return 31 May 2028 · HMRC Qualifying Relief)
            </span>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            style={{
              background: "var(--ciq-accent, #0f766e)",
              color: "#ffffff",
            }}
            className="min-h-[34px] rounded-lg px-3 py-1 text-xs font-bold"
          >
            {showAddForm ? "Close Form" : "+ Log New Batch"}
          </button>
          <button
            type="button"
            onClick={exportPreAuditJson}
            style={{
              background: "var(--ciq-surface, #ffffff)",
              color: "var(--ciq-ink, #0b1324)",
              borderColor: "var(--ciq-border, #d8e2ee)",
            }}
            className="min-h-[34px] rounded-lg border px-3 py-1 font-mono text-xs font-bold"
          >
            Export Verifier JSON
          </button>
          <button
            type="button"
            onClick={exportPreAuditCsv}
            style={{
              background: "var(--ciq-surface, #ffffff)",
              color: "var(--ciq-ink, #0b1324)",
              borderColor: "var(--ciq-border, #d8e2ee)",
            }}
            className="min-h-[34px] rounded-lg border px-3 py-1 font-mono text-xs font-bold"
          >
            Export Register CSV
          </button>
        </div>
      </div>

      <div
        style={{ background: "var(--ciq-bg, #eef2f7)", borderColor: "var(--ciq-border, #d8e2ee)" }}
        className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs"
      >
        <label className="flex flex-wrap items-center gap-2 font-bold">
          <span>Qualifying Foreign Carbon Price Deduction (EU IR 2026/2498 Art. 9 &amp; HMRC):</span>
          <select
            value={foreignSchemeId}
            onChange={(e) => setForeignSchemeId(e.target.value)}
            style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
            className="rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold"
          >
            {FOREIGN_CARBON_SCHEMES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <span style={{ color: "var(--ciq-muted, #475569)" }} className="font-mono text-[10.5px]">
          5% materiality threshold · Certified operator report required
        </span>
      </div>

      {/* Add Batch Drawer */}
      {showAddForm && (
        <form
          onSubmit={handleAddBatch}
          style={{ background: "var(--ciq-surface-alt, #f1f5f9)", borderColor: "var(--ciq-border, #d8e2ee)" }}
          className="mt-3.5 grid gap-3 rounded-xl border p-4 sm:grid-cols-3"
        >
          <label className="text-xs font-bold sm:col-span-2">
            <span>8-Digit CN Code &amp; Material Taxonomy</span>
            <select
              value={presetIdx}
              onChange={(e) => {
                const idx = Number(e.target.value);
                setPresetIdx(idx);
                setNewActualSee(String(CN_PRESETS[idx]?.actualDirectSee ?? 0.5));
              }}
              style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
              className="mt-1 w-full rounded-lg border px-2.5 py-2 text-xs font-semibold"
            >
              {CN_PRESETS.map((p, i) => (
                <option key={p.cnCode} value={i}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>

          <label className="text-xs font-bold">
            <span>Net Mass (kg, excl. packaging)</span>
            <input
              type="number"
              min="1"
              step="0.1"
              value={newMassKg}
              onChange={(e) => setNewMassKg(e.target.value)}
              style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
              className="mt-1 w-full rounded-lg border px-2.5 py-2 font-mono text-xs"
            />
          </label>

          <label className="text-xs font-bold">
            <span>Origin / Hub</span>
            <input
              type="text"
              value={newOrigin}
              onChange={(e) => setNewOrigin(e.target.value)}
              style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
              className="mt-1 w-full rounded-lg border px-2.5 py-2 text-xs"
            />
          </label>

          <label className="text-xs font-bold">
            <span>Installation ID</span>
            <input
              type="text"
              value={newInstId}
              onChange={(e) => setNewInstId(e.target.value)}
              style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
              className="mt-1 w-full rounded-lg border px-2.5 py-2 font-mono text-xs"
            />
          </label>

          <label className="text-xs font-bold">
            <span>Direct SEE (tCO2e/t) · Value (£)</span>
            <div className="mt-1 flex gap-2">
              <input
                type="number"
                min="0"
                step="0.01"
                value={newActualSee}
                onChange={(e) => setNewActualSee(e.target.value)}
                aria-label="Direct SEE tCO2e per tonne"
                style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                className="w-1/2 rounded-lg border px-2 py-2 font-mono text-xs"
              />
              <input
                type="number"
                min="0"
                step="100"
                value={newValueGbp}
                onChange={(e) => setNewValueGbp(e.target.value)}
                aria-label="Customs Value GBP"
                style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                className="w-1/2 rounded-lg border px-2 py-2 font-mono text-xs"
              />
            </div>
          </label>

          <div className="flex items-end sm:col-span-3">
            <button
              type="submit"
              style={{ background: "var(--ciq-signal, #15803d)", color: "#ffffff" }}
              className="min-h-[36px] rounded-lg px-4 py-1.5 text-xs font-extrabold"
            >
              Save Gate-Logged Batch (Awaiting Hub Weighbridge Lock)
            </button>
          </div>
        </form>
      )}

      {/* Scope Filters */}
      <div className="mt-4 flex flex-wrap gap-2">
        {(
          [
            { id: "ALL", label: lt.cbamAll },
            { id: "CBAM", label: lt.cbamMetalsOnly },
            { id: "LOCAL", label: lt.cbamLocalOnly },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSelectedScope(tab.id)}
            style={{
              background:
                selectedScope === tab.id
                  ? "var(--ciq-accent, #0f766e)"
                  : "var(--ciq-surface-alt, #f1f5f9)",
              color: selectedScope === tab.id ? "#ffffff" : "var(--ciq-ink, #0b1324)",
              borderColor: "var(--ciq-border, #d8e2ee)",
            }}
            className="min-h-[34px] rounded-xl border px-3.5 py-1.5 text-xs font-bold transition"
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Batch Provenance Cards */}
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {filtered.map((batch) => {
          const isLocked = batch.gateVerified && batch.hubWeighbridgeVerified;
          const tonnes = batch.netMassKg / 1000;
          const actualTotalSee = batch.actualDirectSeeTco2PerT + batch.precursorSeeTco2PerT;
          const hash = deterministicBatchHash(batch);

          return (
            <article
              key={batch.batchId}
              style={{
                background: "var(--ciq-bg, #eef2f7)",
                borderColor: isLocked ? "var(--ciq-signal, #15803d)" : "var(--ciq-border, #d8e2ee)",
              }}
              className="flex flex-col justify-between gap-3 rounded-xl border p-4"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-extrabold">{batch.batchId}</span>
                  <span
                    style={{
                      background: isLocked ? "rgba(21, 128, 61, 0.16)" : "rgba(217, 119, 6, 0.16)",
                      color: isLocked ? "var(--ciq-signal, #15803d)" : "#b45309",
                    }}
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-extrabold"
                  >
                    {isLocked ? lt.cbamLocked : lt.cbamAwaiting}
                  </span>
                </div>

                <h3 className="mt-2 text-sm font-extrabold">{batch.materialStream}</h3>
                <div className="mt-1 flex flex-wrap gap-1.5 font-mono text-[10px]">
                  <span
                    style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                    className="rounded border px-1.5 py-0.5 font-bold"
                  >
                    CN: {batch.cnCode}
                  </span>
                  <span
                    style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                    className="rounded border px-1.5 py-0.5"
                  >
                    {batch.installationId}
                  </span>
                </div>

                <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-1.5 text-[11px]">
                  {batch.isCbamMetal ? lt.cbamScopeMetal : lt.cbamScopeLocal} · {batch.originCountry}
                </p>

                <div className="mt-2.5 font-mono text-sm font-extrabold" style={{ fontVariantNumeric: "tabular-nums" }}>
                  {batch.netMassKg.toLocaleString()} kg ({tonnes.toFixed(2)} t)
                </div>

                {batch.isCbamMetal && (
                  <div
                    style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                    className="mt-2 rounded-lg border p-2 font-mono text-[10px] leading-relaxed"
                  >
                    <div>
                      Default SEE: <strong>{batch.defaultSeeTco2PerT.toFixed(2)}</strong> tCO2e/t
                    </div>
                    <div>
                      Actual (Dir+Pre):{" "}
                      <strong style={{ color: isLocked ? "var(--ciq-signal, #15803d)" : "#b45309" }}>
                        {actualTotalSee.toFixed(2)} tCO2e/t
                      </strong>{" "}
                      {isLocked ? "(verified lock)" : "(reverts to default)"}
                    </div>
                    <div className="opacity-75">Hash: {hash}</div>
                  </div>
                )}

                <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-1.5 text-[11px]">
                  {batch.isCbamMetal ? lt.cbamStatusVerifier : lt.cbamStatusLocal}
                </p>
              </div>

              <button
                type="button"
                onClick={() => toggleWeighbridge(batch.batchId)}
                style={{
                  background: isLocked
                    ? "var(--ciq-surface, #ffffff)"
                    : "var(--ciq-accent, #0f766e)",
                  color: isLocked ? "var(--ciq-ink, #0b1324)" : "#ffffff",
                  borderColor: "var(--ciq-border, #d8e2ee)",
                }}
                className="min-h-[36px] w-full rounded-lg border px-3 py-1.5 text-xs font-bold transition"
              >
                {batch.hubWeighbridgeVerified ? lt.cbamResetBtn : lt.cbamConfirmBtn}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
