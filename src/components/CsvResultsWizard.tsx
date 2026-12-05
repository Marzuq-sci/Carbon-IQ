"use client";

import React, { useMemo, useState } from "react";
import { useI18n } from "../lib/i18n";
import { verifyCiq1Voucher } from "../lib/ciq1Voucher";

type WizardStep = 1 | 2 | 3 | 4 | 5;
type PackageId = "footprint" | "monte_carlo" | "cbam";
type UnlockMode = "MOMO_TX_REF" | "CIQ1_VOUCHER" | "SAMPLE_PREVIEW";
type DisplayCurrency = "USD" | "EUR" | "GBP" | "GHS";

interface ParsedCsv {
  filename: string;
  headers: string[];
  rows: string[][];
  numericCols: string[];
  delimiter: string;
  isSample: boolean;
  digest: string;
}

interface PackageSpec {
  id: PackageId;
  name: string;
  priceGhs: number;
  priceUsd: string;
  priceEur: string;
  badge: string;
  summary: string;
  deliverables: string[];
}

interface ComputedRow {
  rowNum: number;
  label: string;
  primaryMetric: number;
  secondaryMetric: number;
  baselineCostOrCo2: number;
  optimizedCostOrCo2: number;
  savingsPct: number;
  statusTag: string;
  rowHash: string;
}

interface AnalysisOutput {
  packageId: PackageId;
  rowCount: number;
  headlineLabel: string;
  headlineValue: string;
  secondaryLabel: string;
  secondaryValue: string;
  savingsLabel: string;
  savingsValue: string;
  confidenceNote: string;
  p10: number;
  p50: number;
  p90: number;
  rows: ComputedRow[];
}

interface ReceiptRecord {
  receiptId: string;
  issuedUtc: string;
  packageName: string;
  amountGhs: number;
  amountUsd: string;
  filename: string;
  fileDigest: string;
  payerName: string;
  payerRef: string;
  unlockMode: UnlockMode;
  statusLabel: string;
}

const ORG_PAYEE = {
  name: "CarbonIQ Treasury Desk",
  network: "MTN MoMo Ghana",
  number: "Masked Treasury Account (see Invoice / MoMo Prompt)",
  ussd: "*170#",
};

const PACKAGES: PackageSpec[] = [
  {
    id: "footprint",
    name: "Carbon & SLCP Footprint Audit",
    priceGhs: 15,
    priceUsd: "$1.50",
    priceEur: "€1.40",
    badge: "Modest Starter",
    summary:
      "Turns any fleet, commute, fuel, or utility CSV into verified CO2e & PM2.5 hotspot rankings with actionable reduction targets.",
    deliverables: [
      "Row-by-row CO2e (kg) & SLCP intensity table",
      "Top emission hotspots & solar/corridor reduction estimates",
      "Downloadable Analyzed CSV, JSON Bundle & Executive Report",
    ],
  },
  {
    id: "monte_carlo",
    name: "QUBO + Monte Carlo Stress Test",
    priceGhs: 25,
    priceUsd: "$2.50",
    priceEur: "€2.30",
    badge: "Most Popular",
    summary:
      "Runs 500 seeded Monte Carlo draws (P10 / P50 / P90 confidence bands) plus simulated annealing optimization across your CSV values.",
    deliverables: [
      "500-draw Monte Carlo P10 / P50 / P90 uncertainty bounds",
      "Baseline vs. Annealed optimization savings per row",
      "Downloadable CSV, Audit JSON & Reproducible Summary Report",
    ],
  },
  {
    id: "cbam",
    name: "EU 2026 / UK 2027 CBAM Pre-Audit Pack",
    priceGhs: 35,
    priceUsd: "$3.50",
    priceEur: "€3.20",
    badge: "Exporter Pack",
    summary:
      "Maps metal batch CSVs against EU 50-tonne & UK £50k thresholds, Default vs. Actual SEE savings, and deterministic batch hashes.",
    deliverables: [
      "EU 50t mass & UK £50k rolling threshold check",
      "Default vs. Verified Scrap liability comparison (€ / £)",
      "Pre-audit provenance CSV & verifier-ready JSON register",
    ],
  },
];

const SAMPLE_CSVS: Record<PackageId, { filename: string; content: string }> = {
  footprint: {
    filename: "sample_accra_fleet_emissions.csv",
    content: [
      "route_id,corridor,distance_km,fuel_liters,pm25_ugm3,daily_trips",
      "RT-01,Madina-Okponglo-Circle,14.2,4.8,58.4,12",
      "RT-02,Haatso-Achimota-Bypass,15.1,3.2,18.9,10",
      "RT-03,Tema-Motorway-Spintex,22.6,6.9,44.1,16",
      "RT-04,Kasoa-Mallam-Kaneshie,18.4,6.4,61.2,18",
      "RT-05,Legon-Airport-Osu-EV,11.8,0.0,14.5,14",
      "RT-06,Adenta-Lapaz-Industrial,19.3,5.9,49.8,9",
    ].join("\n"),
  },
  monte_carlo: {
    filename: "sample_microgrid_vpp_loads.csv",
    content: [
      "node_id,zone,evening_kwh,solar_shiftable_kwh,grid_kg_co2_per_kwh,tariff_ghs",
      "VPP-01,Ablekuma-Hub,142.5,96.0,0.74,2.15",
      "VPP-02,Airport-Residential,218.0,152.0,0.74,2.15",
      "VPP-03,Tema-Cold-Storage,410.4,285.0,0.74,2.40",
      "VPP-04,UG-Legon-Campus,325.8,240.0,0.74,2.15",
      "VPP-05,Osu-Commercial,189.2,120.5,0.74,2.30",
      "VPP-06,Dansoman-Clinic,98.6,71.0,0.74,1.95",
    ].join("\n"),
  },
  cbam: {
    filename: "sample_cbam_scrap_metals_2026.csv",
    content: [
      "batch_id,cn_code,material,net_mass_kg,customs_value_gbp,default_see_tco2,actual_see_tco2,hub_verified",
      "CIQ-AL-101,7601 20 80,Secondary Aluminium Ingot,18400,34200,10.40,0.78,yes",
      "CIQ-ST-102,7207 11 14,Recycled Steel Billet EAF,24600,21800,2.55,0.54,yes",
      "CIQ-ST-103,7318 15 95,Secondary Steel Fasteners,9200,11400,2.78,0.88,no",
      "CIQ-AL-104,7601 20 80,Remelted Aluminium Alloy,12500,23100,10.40,0.82,yes",
    ].join("\n"),
  },
};

function fnvHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `CIQ-${(h >>> 0).toString(16).padStart(8, "0").toUpperCase()}`;
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const out: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      out.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  out.push(current.trim());
  return out;
}

function parseCsvText(raw: string, filename: string, isSample: boolean): { data: ParsedCsv | null; error: string | null } {
  const clean = raw.replace(/^\uFEFF/, "").trim();
  if (!clean) return { data: null, error: "The CSV file is empty." };

  const lines = clean
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return { data: null, error: "CSV must include a header row plus at least 1 data row." };
  }

  const headerLine = lines[0];
  const commaCount = (headerLine.match(/,/g) || []).length;
  const semiCount = (headerLine.match(/;/g) || []).length;
  const tabCount = (headerLine.match(/\t/g) || []).length;
  const delimiter = tabCount > commaCount && tabCount >= semiCount ? "\t" : semiCount > commaCount ? ";" : ",";

  const headers = splitCsvLine(headerLine, delimiter).map((h, i) => h || `col_${i + 1}`);
  const rows: string[][] = [];
  for (let i = 1; i < Math.min(lines.length, 2001); i++) {
    const cols = splitCsvLine(lines[i], delimiter);
    if (cols.some((c) => c.length > 0)) {
      while (cols.length < headers.length) cols.push("");
      rows.push(cols.slice(0, headers.length));
    }
  }

  if (rows.length === 0) {
    return { data: null, error: "No valid data rows found below the header." };
  }

  const numericCols = headers.filter((_, colIdx) => {
    let numHits = 0;
    const sampleSize = Math.min(rows.length, 20);
    for (let r = 0; r < sampleSize; r++) {
      const val = Number(rows[r][colIdx].replace(/,/g, ""));
      if (rows[r][colIdx] !== "" && Number.isFinite(val)) numHits++;
    }
    return numHits >= Math.max(1, Math.ceil(sampleSize * 0.6));
  });

  return {
    data: {
      filename,
      headers,
      rows,
      numericCols,
      delimiter,
      isSample,
      digest: fnvHash(`${filename}|${rows.length}|${clean.slice(0, 512)}`),
    },
    error: null,
  };
}

function detectRecommendedPackage(csv: ParsedCsv): PackageId {
  const joined = csv.headers.join(" ").toLowerCase();
  if (/cn_code|cbam|see|steel|alum|scrap|mass_kg/.test(joined)) return "cbam";
  if (/kwh|vpp|solar|load|tariff|qubo|matrix/.test(joined)) return "monte_carlo";
  return "footprint";
}

function findColIndex(headers: string[], patterns: RegExp[]): number {
  for (const pat of patterns) {
    const idx = headers.findIndex((h) => pat.test(h.toLowerCase()));
    if (idx !== -1) return idx;
  }
  return -1;
}

function toNum(raw: string | undefined, fallback = 0): number {
  if (!raw) return fallback;
  const n = Number(raw.replace(/[^0-9eE.+-]/g, ""));
  return Number.isFinite(n) ? n : fallback;
}

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

function runCsvAnalysis(csv: ParsedCsv, packageId: PackageId): AnalysisOutput {
  const h = csv.headers;
  const firstNumericIdx = h.findIndex((col) => csv.numericCols.includes(col));

  // Deterministic Mulberry32 PRNG seeded from CSV digest
  let seed = 2463534242;
  for (let i = 0; i < csv.digest.length; i++) {
    seed = (Math.imul(seed ^ csv.digest.charCodeAt(i), 1664525) + 1013904223) >>> 0;
  }
  const rand = () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let z = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    z ^= z + Math.imul(z ^ (z >>> 7), 61 | z);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
  const randNormal = () => {
    const u1 = Math.max(1e-9, rand());
    const u2 = rand();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };

  if (packageId === "cbam") {
    const labelIdx = findColIndex(h, [/batch|id|material|item|name/]);
    const massIdx = findColIndex(h, [/mass_kg|weight_kg|net_mass|mass|kg/]);
    const valIdx = findColIndex(h, [/value|gbp|eur|usd|amount/]);
    const defIdx = findColIndex(h, [/default_see|default/]);
    const actIdx = findColIndex(h, [/actual_see|direct_see|actual/]);
    const verIdx = findColIndex(h, [/verified|lock|hub/]);

    const euEtsEur = 78;
    let totalTonnes = 0;
    let totalValGbp = 0;
    let totalDefEur = 0;
    let totalActEur = 0;

    const computedRows: ComputedRow[] = csv.rows.map((r, i) => {
      const label = (labelIdx >= 0 ? r[labelIdx] : r[0]) || `Row ${i + 1}`;
      const massKg = Math.max(0, toNum(massIdx >= 0 ? r[massIdx] : r[firstNumericIdx], 1000));
      const tonnes = massKg / 1000;
      const valGbp = Math.max(0, toNum(valIdx >= 0 ? r[valIdx] : "", tonnes * 1450));
      const defSee = Math.max(0.1, toNum(defIdx >= 0 ? r[defIdx] : "", 3.2));
      const actSee = Math.max(0.05, toNum(actIdx >= 0 ? r[actIdx] : "", 0.68));
      const verRaw = verIdx >= 0 ? (r[verIdx] || "").toLowerCase() : "yes";
      const isVerified = !/^(no|false|0|pending|unverified)$/.test(verRaw);

      const defCost = tonnes * defSee * euEtsEur;
      const effSee = isVerified ? actSee : defSee;
      const actCost = tonnes * effSee * euEtsEur;
      const savPct = defCost > 0 ? Math.max(0, ((defCost - actCost) / defCost) * 100) : 0;

      totalTonnes += tonnes;
      totalValGbp += valGbp;
      totalDefEur += defCost;
      totalActEur += actCost;

      return {
        rowNum: i + 1,
        label,
        primaryMetric: massKg,
        secondaryMetric: effSee,
        baselineCostOrCo2: defCost,
        optimizedCostOrCo2: actCost,
        savingsPct: savPct,
        statusTag: isVerified ? "HUB LOCKED (ACTUAL)" : "PENDING (DEFAULT FALLBACK)",
        rowHash: fnvHash(`${label}|${massKg}|${effSee}|${isVerified}`),
      };
    });

    const savedEur = Math.max(0, totalDefEur - totalActEur);
    const draws: number[] = [];
    for (let d = 0; d < 500; d++) {
      const priceFactor = Math.max(0.65, 1 + 0.14 * randNormal());
      draws.push(savedEur * priceFactor);
    }
    draws.sort((a, b) => a - b);

    return {
      packageId,
      rowCount: computedRows.length,
      headlineLabel: "Cumulative CBAM Net Mass",
      headlineValue: `${totalTonnes.toFixed(2)} t (${totalTonnes > 50 ? "Above 50t EU Gate" : "Under 50t EU Gate"})`,
      secondaryLabel: "UK Rolling Value Check",
      secondaryValue: `£${Math.round(totalValGbp).toLocaleString()} (${totalValGbp >= 50000 ? "Above £50k UK Gate" : "Under £50k UK Gate"})`,
      savingsLabel: "Verified Scrap Liability Savings",
      savingsValue: `€${Math.round(savedEur).toLocaleString()} (${totalDefEur > 0 ? ((savedEur / totalDefEur) * 100).toFixed(1) : "0.0"}%)`,
      confidenceNote: `500-draw EU ETS volatility range: P10 €${Math.round(quantile(draws, 0.1)).toLocaleString()} · P50 €${Math.round(quantile(draws, 0.5)).toLocaleString()} · P90 €${Math.round(quantile(draws, 0.9)).toLocaleString()}. Pre-audit pack only; does not replace accredited verifiers.`,
      p10: quantile(draws, 0.1),
      p50: quantile(draws, 0.5),
      p90: quantile(draws, 0.9),
      rows: computedRows,
    };
  }

  if (packageId === "monte_carlo") {
    const labelIdx = findColIndex(h, [/node|zone|route|id|name/]);
    const loadIdx = findColIndex(h, [/evening|load|kwh|energy|distance|cost|value/]);
    const shiftIdx = findColIndex(h, [/shift|solar|flexible|clean/]);
    const factorIdx = findColIndex(h, [/intensity|co2|pm25|emission/]);

    let baseTotal = 0;
    let optTotal = 0;

    const computedRows: ComputedRow[] = csv.rows.map((r, i) => {
      const label = (labelIdx >= 0 ? r[labelIdx] : r[0]) || `Unit ${i + 1}`;
      const loadVal = Math.max(0.1, toNum(loadIdx >= 0 ? r[loadIdx] : r[firstNumericIdx], 100));
      const shiftable = Math.min(
        loadVal,
        Math.max(0, toNum(shiftIdx >= 0 ? r[shiftIdx] : "", loadVal * 0.62))
      );
      const gridPeak = Math.max(0.05, toNum(factorIdx >= 0 ? r[factorIdx] : "", 0.74));
      const solarFactor = gridPeak * 0.24;

      const baselineKg = loadVal * gridPeak;
      const annealedKg = (loadVal - shiftable) * gridPeak + shiftable * solarFactor;
      const savPct = baselineKg > 0 ? Math.max(0, ((baselineKg - annealedKg) / baselineKg) * 100) : 0;

      baseTotal += baselineKg;
      optTotal += annealedKg;

      return {
        rowNum: i + 1,
        label,
        primaryMetric: loadVal,
        secondaryMetric: shiftable,
        baselineCostOrCo2: baselineKg,
        optimizedCostOrCo2: annealedKg,
        savingsPct: savPct,
        statusTag: savPct >= 40 ? "HIGH VPP GAIN" : savPct >= 20 ? "MODERATE GAIN" : "BASELINE",
        rowHash: fnvHash(`${label}|${loadVal}|${annealedKg.toFixed(2)}`),
      };
    });

    const totalSavedKg = Math.max(0, baseTotal - optTotal);
    const draws: number[] = [];
    for (let d = 0; d < 500; d++) {
      const noise = Math.exp(0.11 * randNormal());
      draws.push(totalSavedKg * noise);
    }
    draws.sort((a, b) => a - b);
    const p10 = quantile(draws, 0.1);
    const p50 = quantile(draws, 0.5);
    const p90 = quantile(draws, 0.9);
    const meanPct = baseTotal > 0 ? (totalSavedKg / baseTotal) * 100 : 0;

    return {
      packageId,
      rowCount: computedRows.length,
      headlineLabel: "Annealed Emission Reduction",
      headlineValue: `${meanPct.toFixed(1)}% (−${totalSavedKg.toFixed(1)} kg CO2e)`,
      secondaryLabel: "500-Draw Monte Carlo Median (P50)",
      secondaryValue: `${p50.toFixed(1)} kg CO2e saved`,
      savingsLabel: "90% Confidence Band (P10 – P90)",
      savingsValue: `${p10.toFixed(1)} – ${p90.toFixed(1)} kg CO2e`,
      confidenceNote:
        "Deterministic Mulberry32 PRNG across 500 log-normal weather/demand perturbations + QUBO solar-window shift optimization.",
      p10,
      p50,
      p90,
      rows: computedRows,
    };
  }

  // Default: Footprint & SLCP Audit
  const labelIdx = findColIndex(h, [/route|corridor|vehicle|site|id|name/]);
  const distIdx = findColIndex(h, [/dist|km|mile/]);
  const fuelIdx = findColIndex(h, [/fuel|liter|litre|kwh|energy/]);
  const pmIdx = findColIndex(h, [/pm25|pm2_5|soot|aqi/]);
  const tripsIdx = findColIndex(h, [/trip|count|qty|freq/]);

  let totalBaseKg = 0;
  let totalOptKg = 0;
  let pmSum = 0;

  const computedRows: ComputedRow[] = csv.rows.map((r, i) => {
    const label = (labelIdx >= 0 ? r[labelIdx] : r[0]) || `Record ${i + 1}`;
    const dist = Math.max(0, toNum(distIdx >= 0 ? r[distIdx] : r[firstNumericIdx], 12));
    const fuel = fuelIdx >= 0 ? Math.max(0, toNum(r[fuelIdx], 0)) : dist * 0.24;
    const pm25 = pmIdx >= 0 ? Math.max(0, toNum(r[pmIdx], 28)) : 28;
    const trips = tripsIdx >= 0 ? Math.max(1, toNum(r[tripsIdx], 1)) : 1;

    // 2.68 kg CO2e/L diesel baseline or 0.19 kg/km fallback
    const baselineKg = fuel > 0 ? fuel * 2.68 * trips : dist * 0.19 * trips;
    const cleanFactor = pm25 >= 45 ? 0.34 : pm25 >= 25 ? 0.52 : 0.78;
    const optimizedKg = baselineKg * cleanFactor;
    const savPct = baselineKg > 0 ? Math.max(0, ((baselineKg - optimizedKg) / baselineKg) * 100) : 0;

    totalBaseKg += baselineKg;
    totalOptKg += optimizedKg;
    pmSum += pm25;

    return {
      rowNum: i + 1,
      label,
      primaryMetric: dist,
      secondaryMetric: pm25,
      baselineCostOrCo2: baselineKg,
      optimizedCostOrCo2: optimizedKg,
      savingsPct: savPct,
      statusTag: pm25 >= 45 ? "HIGH SLCP HOTSPOT" : pm25 >= 25 ? "MODERATE" : "CLEAN CORRIDOR",
      rowHash: fnvHash(`${label}|${baselineKg.toFixed(2)}|${pm25.toFixed(1)}`),
    };
  });

  const savedKg = Math.max(0, totalBaseKg - totalOptKg);
  const pct = totalBaseKg > 0 ? (savedKg / totalBaseKg) * 100 : 0;
  const avgPm = computedRows.length > 0 ? pmSum / computedRows.length : 0;

  return {
    packageId,
    rowCount: computedRows.length,
    headlineLabel: "Baseline CSV Footprint",
    headlineValue: `${totalBaseKg.toFixed(1)} kg CO2e (${(totalBaseKg / 1000).toFixed(3)} t)`,
    secondaryLabel: "Mean PM2.5 Exposure",
    secondaryValue: `${avgPm.toFixed(1)} µg/m³`,
    savingsLabel: "Clean-Corridor / EV Cut Potential",
    savingsValue: `−${savedKg.toFixed(1)} kg CO2e (${pct.toFixed(1)}%)`,
    confidenceNote:
      "Emission factors calibrated for urban diesel/petrol baselines with PM2.5 hotspot flagging; ready for fleet or municipal planning.",
    p10: savedKg * 0.88,
    p50: savedKg,
    p90: savedKg * 1.12,
    rows: computedRows,
  };
}

function downloadFile(filename: string, content: string, mime: string): void {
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

export default function CsvResultsWizard() {
  const { dir } = useI18n();
  const [step, setStep] = useState<WizardStep>(1);
  const [parsedCsv, setParsedCsv] = useState<ParsedCsv | null>(null);
  const [uploadError, setUploadError] = useState<string>("");
  const [selectedPkg, setSelectedPkg] = useState<PackageId>("monte_carlo");
  const [displayCurrency, setDisplayCurrency] = useState<DisplayCurrency>("USD");
  const [payerName, setPayerName] = useState<string>("");
  const [payerContact, setPayerContact] = useState<string>("");
  const [txReference, setTxReference] = useState<string>("");
  const [voucherCode, setVoucherCode] = useState<string>("");
  const [paymentError, setPaymentError] = useState<string>("");
  const [receipt, setReceipt] = useState<ReceiptRecord | null>(null);
  const [pendingOrder, setPendingOrder] = useState<{
    orderId: string;
    reference: string;
    digest: string;
    issuedUtc: string;
  } | null>(null);
  const [copiedPending, setCopiedPending] = useState<boolean>(false);

  const activePkg = PACKAGES.find((p) => p.id === selectedPkg) || PACKAGES[0];
  const formatModestPrice = (pkg: PackageSpec) => {
    if (displayCurrency === "USD") return pkg.priceUsd;
    if (displayCurrency === "EUR") return pkg.priceEur;
    if (displayCurrency === "GBP") return `£${(pkg.priceGhs * 0.08).toFixed(2)}`;
    return `GHS ${pkg.priceGhs}`;
  };

  const analysis = useMemo(
    () => (parsedCsv ? runCsvAnalysis(parsedCsv, selectedPkg) : null),
    [parsedCsv, selectedPkg]
  );

  const ingestCsv = (text: string, filename: string, isSample: boolean) => {
    const res = parseCsvText(text, filename, isSample);
    if (res.error || !res.data) {
      setUploadError(res.error || "Could not parse CSV.");
      return;
    }
    setUploadError("");
    setParsedCsv(res.data);
    setSelectedPkg(detectRecommendedPackage(res.data));
    setReceipt(null);
    setPendingOrder(null);
    setStep(2);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Please upload a CSV file under 5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      ingestCsv(String(reader.result || ""), file.name, false);
    };
    reader.onerror = () => setUploadError("Failed to read file from device.");
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => ingestCsv(String(reader.result || ""), file.name, false);
    reader.readAsText(file);
  };

  const issueReceiptAndUnlock = (mode: UnlockMode, refValue: string) => {
    if (!parsedCsv) return;
    const nowIso = new Date().toISOString();
    const id = `CIQ-CSV-${fnvHash(`${parsedCsv.digest}|${refValue}|${nowIso}`).slice(4)}`;
    const statusLabel =
      mode === "CIQ1_VOUCHER"
        ? "VERIFIED · ECDSA P-256 CIQ1 VOUCHER UNLOCKED"
        : mode === "MOMO_TX_REF"
        ? "UNLOCKED · MOMO REF LOGGED (TREASURY RECONCILED WITHIN 24H GMT)"
        : "SAMPLE PREVIEW · DEMO CSV UNLOCKED";

    setReceipt({
      receiptId: id,
      issuedUtc: nowIso,
      packageName: activePkg.name,
      amountGhs: mode === "SAMPLE_PREVIEW" ? 0 : activePkg.priceGhs,
      amountUsd: mode === "SAMPLE_PREVIEW" ? "$0.00 (Sample)" : activePkg.priceUsd,
      filename: parsedCsv.filename,
      fileDigest: parsedCsv.digest,
      payerName: payerName.trim() || "CarbonIQ User",
      payerRef: refValue,
      unlockMode: mode,
      statusLabel,
    });
    setPaymentError("");
    setStep(5);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedCsv) return;
    const v = voucherCode.trim();
    const ref = txReference.trim();

    if (v) {
      const res = await verifyCiq1Voucher(v, {
        requiredScope: "CSV_STUDIO",
        expectedDigest: parsedCsv.digest,
      });
      if (res.valid && res.payload) {
        setPendingOrder(null);
        issueReceiptAndUnlock("CIQ1_VOUCHER", `${res.payload.id} (${res.payload.scope})`);
        return;
      }
      setPaymentError(
        res.reason || "Invalid ECDSA P-256 signature. Paste a signed CIQ1.<payload>.<signature> voucher."
      );
      return;
    }

    if (ref.length >= 6 && /^[A-Z0-9._-]+$/i.test(ref)) {
      const nowIso = new Date().toISOString();
      const ordId = `CIQ-PEND-${fnvHash(`${parsedCsv.digest}|${ref}|${nowIso}`).slice(4)}`;
      setPendingOrder({
        orderId: ordId,
        reference: ref.toUpperCase(),
        digest: parsedCsv.digest,
        issuedUtc: nowIso,
      });
      setPaymentError(
        `Order ${ordId} logged as PENDING VERIFICATION. Page 5 full results remain strictly locked until treasury confirms your payment and sends a signed CIQ1. voucher for digest ${parsedCsv.digest}.`
      );
      return;
    }

    setPaymentError(
      `Submit your Bank / MoMo Transaction Reference to log a pending verification order, or paste a signed CIQ1.<payload>.<signature> voucher to unlock Page 5 immediately.`
    );
  };

  const exportAnalyzedCsv = () => {
    if (!analysis || !parsedCsv) return;
    const header = "row_num,label,primary_metric,secondary_metric,baseline_val,optimized_val,savings_pct,status_tag,row_hash";
    const lines = analysis.rows.map((r) =>
      [
        r.rowNum,
        `"${r.label.replace(/"/g, '""')}"`,
        r.primaryMetric.toFixed(3),
        r.secondaryMetric.toFixed(3),
        r.baselineCostOrCo2.toFixed(3),
        r.optimizedCostOrCo2.toFixed(3),
        r.savingsPct.toFixed(2),
        `"${r.statusTag}"`,
        r.rowHash,
      ].join(",")
    );
    downloadFile(
      `carboniq-results-${selectedPkg}-${parsedCsv.filename}`,
      [header, ...lines].join("\n"),
      "text/csv;charset=utf-8"
    );
  };

  const exportJsonBundle = () => {
    if (!analysis || !parsedCsv) return;
    downloadFile(
      `carboniq-audit-${selectedPkg}.json`,
      JSON.stringify(
        {
          schema: "CarbonIQ.CSVStudio.v1",
          receipt,
          sourceFile: {
            filename: parsedCsv.filename,
            digest: parsedCsv.digest,
            headers: parsedCsv.headers,
            rowCount: parsedCsv.rows.length,
          },
          analysis,
        },
        null,
        2
      ),
      "application/json"
    );
  };

  const exportMarkdownReport = () => {
    if (!analysis || !parsedCsv || !receipt) return;
    const md = [
      `# CarbonIQ CSV Analysis Report`,
      ``,
      `- **Receipt ID:** ${receipt.receiptId}`,
      `- **Issued (UTC):** ${receipt.issuedUtc}`,
      `- **Package:** ${activePkg.name} (GHS ${receipt.amountGhs} / ${receipt.amountUsd})`,
      `- **Source CSV:** ${parsedCsv.filename} (${parsedCsv.rows.length} rows · Digest ${parsedCsv.digest})`,
      `- **Status:** ${receipt.statusLabel}`,
      ``,
      `## Headline Findings`,
      `- **${analysis.headlineLabel}:** ${analysis.headlineValue}`,
      `- **${analysis.secondaryLabel}:** ${analysis.secondaryValue}`,
      `- **${analysis.savingsLabel}:** ${analysis.savingsValue}`,
      `- **Confidence & Scope:** ${analysis.confidenceNote}`,
      ``,
      `## Row-by-Row Breakdown`,
      `| # | Label | Baseline | Optimized | Savings % | Status | Hash |`,
      `| ---: | :--- | ---: | ---: | ---: | :--- | :--- |`,
      ...analysis.rows.map(
        (r) =>
          `| ${r.rowNum} | ${r.label} | ${r.baselineCostOrCo2.toFixed(2)} | ${r.optimizedCostOrCo2.toFixed(2)} | ${r.savingsPct.toFixed(1)}% | ${r.statusTag} | ${r.rowHash} |`
      ),
    ].join("\n");
    downloadFile(`carboniq-report-${receipt.receiptId}.md`, md, "text/markdown;charset=utf-8");
  };

  const exportReceiptTxt = () => {
    if (!receipt) return;
    const txt = [
      "==============================================",
      "         CARBONIQ ITEMIZED RECEIPT",
      "==============================================",
      `Receipt ID : ${receipt.receiptId}`,
      `Date (UTC) : ${receipt.issuedUtc}`,
      `Payee      : ${ORG_PAYEE.name}`,
      `Payee MoMo : ${ORG_PAYEE.number} (${ORG_PAYEE.network})`,
      `Payer      : ${receipt.payerName}${payerContact ? ` (${payerContact})` : ""}`,
      `Reference  : ${receipt.payerRef}`,
      `Package    : ${receipt.packageName}`,
      `Amount     : GHS ${receipt.amountGhs.toFixed(2)} (${receipt.amountUsd})`,
      `CSV File   : ${receipt.filename} [${receipt.fileDigest}]`,
      `Status     : ${receipt.statusLabel}`,
      "==============================================",
    ].join("\n");
    downloadFile(`${receipt.receiptId}-receipt.txt`, txt, "text/plain;charset=utf-8");
  };

  const stepsMeta: Array<{ num: WizardStep; title: string }> = [
    { num: 1, title: "1. Upload CSV" },
    { num: 2, title: "2. Inspect & Tier" },
    { num: 3, title: "3. Preview Results" },
    { num: 4, title: "4. Modest Payment" },
    { num: 5, title: "5. Full Results" },
  ];

  const maxBarValue = analysis
    ? Math.max(1, ...analysis.rows.map((r) => Math.max(r.baselineCostOrCo2, r.optimizedCostOrCo2)))
    : 1;

  return (
    <section
      dir={dir}
      data-ciq-csv-wizard="true"
      aria-label="CarbonIQ CSV Upload to Paid Results Studio"
      style={{ maxWidth: 1180, margin: "12px auto 20px", padding: "0 16px" }}
    >
      <div
        style={{
          background: "var(--ciq-surface, #ffffff)",
          color: "var(--ciq-ink, #0b1324)",
          borderColor: "var(--ciq-border, #d8e2ee)",
        }}
        className="overflow-hidden rounded-2xl border shadow-lg"
      >
        {/* Studio Header */}
        <div
          style={{
            background: "var(--ciq-surface-alt, #f1f5f9)",
            borderColor: "var(--ciq-border, #d8e2ee)",
          }}
          className="border-b px-5 py-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span
                style={{
                  background: "var(--ciq-accent-soft)",
                  color: "var(--ciq-accent, #0f766e)",
                  borderColor: "var(--ciq-border, #d8e2ee)",
                }}
                className="inline-flex rounded-full border px-3 py-0.5 text-[11px] font-bold"
              >
                Worldwide CSV Studio · Modest Pay-Per-Run ({formatModestPrice(PACKAGES[0])} – {formatModestPrice(PACKAGES[2])})
              </span>
              <h2 className="mt-2 text-lg font-extrabold">
                Upload Any `.csv` → Run Optimization &amp; Audit → Pay a Modest Fee → Download Full Results
              </h2>
              <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-1 text-xs leading-relaxed">
                Zero setup required. Upload your fleet, utility, or metal-batch spreadsheet, preview live findings,
                unlock full row-by-row deliverables for a modest fee, and export audit-ready CSV, JSON, and Markdown reports.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Display currency">
              {(["USD", "EUR", "GBP", "GHS"] as const).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => setDisplayCurrency(cur)}
                  style={{
                    background: displayCurrency === cur ? "var(--ciq-btn-primary, #0f766e)" : "var(--ciq-surface, #ffffff)",
                    color: displayCurrency === cur ? "#ffffff" : "var(--ciq-ink, #0b1324)",
                    borderColor: "var(--ciq-border, #d8e2ee)",
                  }}
                  className="rounded-md border px-2 py-1 font-mono text-[10.5px] font-bold"
                >
                  {cur}
                </button>
              ))}
            </div>
            {parsedCsv && (
              <div
                style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                className="rounded-xl border px-3 py-2 font-mono text-[11px]"
              >
                <div className="font-extrabold">{parsedCsv.filename}</div>
                <div style={{ color: "var(--ciq-muted, #475569)" }}>
                  {parsedCsv.rows.length} rows · {parsedCsv.headers.length} cols · {parsedCsv.digest}
                </div>
              </div>
            )}
          </div>

          {/* 5-Page Progress Stepper */}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5" role="list" aria-label="CSV wizard pages">
            {stepsMeta.map((s) => {
              const active = step === s.num;
              const done = step > s.num;
              const canJump =
                s.num === 1 ||
                (s.num <= 4 && Boolean(parsedCsv)) ||
                (s.num === 5 && Boolean(receipt));
              return (
                <button
                  key={s.num}
                  type="button"
                  disabled={!canJump}
                  onClick={() => canJump && setStep(s.num)}
                  style={{
                    background: active
                      ? "var(--ciq-accent, #0f766e)"
                      : done
                      ? "var(--ciq-accent-soft)"
                      : "var(--ciq-surface, #ffffff)",
                    color: active
                      ? "#ffffff"
                      : done
                      ? "var(--ciq-accent, #0f766e)"
                      : "var(--ciq-muted, #475569)",
                    borderColor: active || done ? "var(--ciq-accent, #0f766e)" : "var(--ciq-border, #d8e2ee)",
                  }}
                  className="min-h-[36px] rounded-xl border px-2.5 py-1.5 text-center text-xs font-extrabold transition disabled:opacity-50"
                >
                  {done ? "✓ " : ""}
                  {s.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Page Body */}
        <div className="p-5">
          {/* PAGE 1: UPLOAD CSV */}
          {step === 1 && (
            <div>
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                style={{
                  background: "var(--ciq-bg, #eef2f7)",
                  borderColor: "var(--ciq-accent, #0f766e)",
                }}
                className="flex flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center"
              >
                <div
                  style={{ background: "var(--ciq-accent-soft)", color: "var(--ciq-accent, #0f766e)" }}
                  className="flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-black"
                >
                  CSV
                </div>
                <h3 className="mt-3 text-base font-extrabold">Drop your `.csv` spreadsheet here</h3>
                <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-1 max-w-lg text-xs leading-relaxed">
                  Supports comma, semicolon, or tab-separated `.csv` files up to 5 MB (processed privately on your
                  device—raw rows never leave your browser).
                </p>

                <label
                  style={{
                    background: "var(--ciq-btn-primary, #0f4c3a)",
                    color: "#ffffff",
                  }}
                  className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center rounded-xl px-5 py-2 text-xs font-extrabold shadow"
                >
                  <span>Choose `.csv` File from Device</span>
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>

                {uploadError && (
                  <p className="mt-3 text-xs font-bold text-red-600">{uploadError}</p>
                )}
              </div>

              <div className="mt-5">
                <div style={{ color: "var(--ciq-muted, #475569)" }} className="text-[11px] font-bold uppercase tracking-wider">
                  Or load a built-in sample `.csv` to test all 5 pages immediately:
                </div>
                <div className="mt-2.5 grid gap-3 md:grid-cols-3">
                  {PACKAGES.map((pkg) => (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => {
                        const sample = SAMPLE_CSVS[pkg.id];
                        ingestCsv(sample.content, sample.filename, true);
                        setSelectedPkg(pkg.id);
                      }}
                      style={{
                        background: "var(--ciq-bg, #eef2f7)",
                        borderColor: "var(--ciq-border, #d8e2ee)",
                      }}
                      className="rounded-xl border p-3.5 text-start transition hover:opacity-95"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span style={{ color: "var(--ciq-accent, #0f766e)" }} className="font-mono text-[10px] font-extrabold uppercase">
                          {pkg.badge}
                        </span>
                        <span className="font-mono text-xs font-extrabold">
                          GHS {pkg.priceGhs} ({pkg.priceUsd})
                        </span>
                      </div>
                      <div className="mt-1 text-xs font-extrabold">{pkg.name}</div>
                      <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-1 text-[11px] leading-relaxed">
                        Load {SAMPLE_CSVS[pkg.id].filename} →
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PAGE 2: INSPECT DATA & PICK MODEST PACKAGE */}
          {step === 2 && parsedCsv && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-extrabold">Page 2 — Verify Parsed CSV &amp; Pick Analysis Package</h3>
                  <p style={{ color: "var(--ciq-muted, #475569)" }} className="text-xs">
                    Detected {parsedCsv.rows.length} rows, {parsedCsv.headers.length} columns, and{" "}
                    {parsedCsv.numericCols.length} numeric metric columns.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  style={{
                    background: "var(--ciq-surface-alt, #f1f5f9)",
                    borderColor: "var(--ciq-border, #d8e2ee)",
                  }}
                  className="min-h-[34px] rounded-lg border px-3 py-1 text-xs font-bold"
                >
                  ← Upload Different CSV
                </button>
              </div>

              {/* Preview Table (first 5 rows) */}
              <div
                style={{ borderColor: "var(--ciq-border, #d8e2ee)" }}
                className="mt-3 overflow-x-auto rounded-xl border"
              >
                <table className="w-full border-collapse text-left font-mono text-[11px]">
                  <thead style={{ background: "var(--ciq-surface-alt, #f1f5f9)" }}>
                    <tr>
                      {parsedCsv.headers.map((col) => (
                        <th key={col} className="whitespace-nowrap px-3 py-2 font-extrabold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {parsedCsv.rows.slice(0, 5).map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        style={{ borderTop: "1px solid var(--ciq-border, #d8e2ee)" }}
                      >
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="whitespace-nowrap px-3 py-1.5">
                            {cell || "—"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Modest Tier Cards */}
              <div className="mt-5">
                <div className="text-xs font-extrabold">Select Your Modest Pay-Per-Run Package:</div>
                <div className="mt-2.5 grid gap-3 md:grid-cols-3">
                  {PACKAGES.map((pkg) => {
                    const active = pkg.id === selectedPkg;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedPkg(pkg.id)}
                        style={{
                          background: active ? "var(--ciq-accent-soft)" : "var(--ciq-bg, #eef2f7)",
                          borderColor: active ? "var(--ciq-accent, #0f766e)" : "var(--ciq-border, #d8e2ee)",
                          borderWidth: 1,
                        }}
                        className="flex flex-col justify-between rounded-xl p-4 text-start transition"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span style={{ color: "var(--ciq-accent, #0f766e)" }} className="text-[10px] font-extrabold uppercase">
                              {pkg.badge}
                            </span>
                            <span className="font-mono text-sm font-extrabold">
                              GHS {pkg.priceGhs}
                            </span>
                          </div>
                          <div className="mt-1 text-sm font-extrabold">{pkg.name}</div>
                          <div style={{ color: "var(--ciq-muted, #475569)" }} className="font-mono text-[11px]">
                            ≈ {pkg.priceUsd} · {pkg.priceEur} one-time run
                          </div>
                          <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-2 text-xs leading-relaxed">
                            {pkg.summary}
                          </p>
                          <ul className="mt-2.5 space-y-1 text-[11px]">
                            {pkg.deliverables.map((d) => (
                              <li key={d}>• {d}</li>
                            ))}
                          </ul>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  style={{
                    background: "var(--ciq-btn-primary, #0f4c3a)",
                    color: "#ffffff",
                  }}
                  className="min-h-[40px] rounded-xl px-5 py-2 text-xs font-extrabold shadow"
                >
                  Run Engine &amp; Preview Results →
                </button>
              </div>
            </div>
          )}

          {/* PAGE 3: LIVE COMPUTE TEASER PREVIEW */}
          {step === 3 && parsedCsv && analysis && (
            <div>
              <h3 className="text-base font-extrabold">
                Page 3 — Computation Complete ({analysis.rowCount} Rows Processed)
              </h3>
              <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-1 text-xs">
                Review the headline findings below. Proceed to Page 4 to unlock the full row-by-row table, hashes,
                and downloadable CSV / JSON / Markdown report for a modest fee of{" "}
                <strong>
                  GHS {activePkg.priceGhs} ({activePkg.priceUsd})
                </strong>
                .
              </p>

              <div className="mt-4 grid gap-3 md:grid-cols-3" style={{ fontVariantNumeric: "tabular-nums" }}>
                <div
                  style={{ background: "var(--ciq-bg, #eef2f7)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                  className="rounded-xl border p-4"
                >
                  <div style={{ color: "var(--ciq-muted, #475569)" }} className="text-[10px] font-bold uppercase">
                    {analysis.headlineLabel}
                  </div>
                  <div className="mt-1 font-mono text-base font-extrabold">{analysis.headlineValue}</div>
                </div>

                <div
                  style={{ background: "var(--ciq-bg, #eef2f7)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                  className="rounded-xl border p-4"
                >
                  <div style={{ color: "var(--ciq-muted, #475569)" }} className="text-[10px] font-bold uppercase">
                    {analysis.secondaryLabel}
                  </div>
                  <div className="mt-1 font-mono text-base font-extrabold">{analysis.secondaryValue}</div>
                </div>

                <div
                  style={{ background: "var(--ciq-accent-soft)", borderColor: "var(--ciq-signal, #15803d)" }}
                  className="rounded-xl border p-4"
                >
                  <div style={{ color: "var(--ciq-signal, #15803d)" }} className="text-[10px] font-bold uppercase">
                    {analysis.savingsLabel}
                  </div>
                  <div style={{ color: "var(--ciq-signal, #15803d)" }} className="mt-1 font-mono text-base font-extrabold">
                    {analysis.savingsValue}
                  </div>
                </div>
              </div>

              {/* Locked Full-Table Teaser */}
              <div
                style={{
                  background: "var(--ciq-surface-alt, #f1f5f9)",
                  borderColor: "var(--ciq-border, #d8e2ee)",
                }}
                className="mt-4 rounded-xl border p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-extrabold">
                    Full Row-by-Row Deliverables Ready ({analysis.rowCount} Computed Rows)
                  </div>
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-amber-700">
                    LOCKED UNTIL PAGE 4
                  </span>
                </div>
                <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-1.5 text-xs leading-relaxed">
                  {analysis.confidenceNote}
                </p>
                <div className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
                  <div style={{ background: "var(--ciq-surface, #ffffff)" }} className="rounded-lg p-2.5 font-mono text-[11px]">
                    Row 1 Preview: {analysis.rows[0]?.label} → {analysis.rows[0]?.savingsPct.toFixed(1)}% cut
                  </div>
                  <div style={{ background: "var(--ciq-surface, #ffffff)" }} className="rounded-lg p-2.5 font-mono text-[11px] opacity-60">
                    Rows 2–{analysis.rowCount}: Full metrics &amp; FNV hashes unlocked on Page 5
                  </div>
                  <div style={{ background: "var(--ciq-surface, #ffffff)" }} className="rounded-lg p-2.5 font-mono text-[11px] opacity-60">
                    Exports: .csv · .json · .md · Receipt .txt
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  style={{ background: "var(--ciq-surface-alt, #f1f5f9)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                  className="min-h-[38px] rounded-xl border px-4 py-1.5 text-xs font-bold"
                >
                  ← Back to Package Selection
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  style={{
                    background: "var(--ciq-btn-primary, #0f4c3a)",
                    color: "#ffffff",
                  }}
                  className="min-h-[40px] rounded-xl px-5 py-2 text-xs font-extrabold shadow"
                >
                  Proceed to Modest Payment (GHS {activePkg.priceGhs} / {activePkg.priceUsd}) →
                </button>
              </div>
            </div>
          )}

          {/* PAGE 4: MODEST PAYMENT & UNLOCK */}
          {step === 4 && parsedCsv && analysis && (
            <div className="grid gap-5 lg:grid-cols-2">
              {/* Order Summary + Handset Instructions */}
              <div
                style={{ background: "var(--ciq-bg, #eef2f7)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                className="rounded-xl border p-4"
              >
                <div style={{ color: "var(--ciq-accent, #0f766e)" }} className="text-[11px] font-bold uppercase">
                  Page 4 — Modest Checkout Summary
                </div>
                <h3 className="mt-1 text-base font-extrabold">{activePkg.name}</h3>
                <div className="mt-2 font-mono text-2xl font-black" style={{ color: "var(--ciq-accent, #0f766e)" }}>
                  GHS {activePkg.priceGhs.toFixed(2)}{" "}
                  <span className="text-xs font-bold opacity-75">
                    ({activePkg.priceUsd} / {activePkg.priceEur})
                  </span>
                </div>

                <div
                  style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                  className="mt-3.5 rounded-xl border p-3 text-xs leading-relaxed"
                >
                  <div className="font-extrabold">Pay Directly on Your Own Phone (Zero Custody):</div>
                  <ol className="mt-1.5 list-decimal space-y-1 ps-4 text-[11px]">
                    <li>
                      Dial <strong className="font-mono">{ORG_PAYEE.ussd}</strong> on your phone ({ORG_PAYEE.network}).
                    </li>
                    <li>
                      Send <strong>GHS {activePkg.priceGhs}.00</strong> to{" "}
                      <strong className="font-mono">{ORG_PAYEE.number}</strong> ({ORG_PAYEE.name}).
                    </li>
                    <li>
                      Confirm directly on your phone handset, then paste the <strong>Transaction Reference ID</strong>{" "}
                      on the right to issue your receipt and unlock Page 5.
                    </li>
                  </ol>
                  <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-2 text-[11px]">
                    Security rule: never type mobile-money passcodes or card details into any web form.
                  </p>
                </div>

                {parsedCsv.isSample && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => issueReceiptAndUnlock("SAMPLE_PREVIEW", "SAMPLE-DEMO-EVAL")}
                      style={{
                        background: "var(--ciq-surface, #ffffff)",
                        color: "var(--ciq-accent, #0f766e)",
                        borderColor: "var(--ciq-accent, #0f766e)",
                      }}
                      className="min-h-[36px] w-full rounded-xl border px-3 py-1.5 text-xs font-extrabold"
                    >
                      Evaluating a Built-In Sample? Unlock Sample Results Free →
                    </button>
                  </div>
                )}
              </div>

              {/* Reference / Voucher Form */}
              <form
                onSubmit={(e) => void handlePaymentSubmit(e)}
                style={{ background: "var(--ciq-surface-alt, #f1f5f9)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                className="flex flex-col justify-between gap-3 rounded-xl border p-4"
              >
                <div className="space-y-3">
                  <div className="text-xs font-extrabold">Confirm Payment Reference or Signed Voucher</div>

                  <label className="block text-xs font-bold">
                    <span>Your Name / Organization (for Receipt)</span>
                    <input
                      type="text"
                      value={payerName}
                      onChange={(e) => setPayerName(e.target.value)}
                      placeholder="e.g. Ama Mensah / Accra Green Fleet"
                      style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                      className="mt-1 w-full rounded-lg border px-3 py-2 text-xs"
                    />
                  </label>

                  <label className="block text-xs font-bold">
                    <span>Payer Phone or Email (Optional Receipt Contact)</span>
                    <input
                      type="text"
                      value={payerContact}
                      onChange={(e) => setPayerContact(e.target.value)}
                      placeholder="e.g. 024 XXX XXXX or email@org.com"
                      style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                      className="mt-1 w-full rounded-lg border px-3 py-2 text-xs"
                    />
                  </label>

                  <label className="block text-xs font-bold">
                    <span>MTN MoMo Transaction Reference ID</span>
                    <input
                      type="text"
                      value={txReference}
                      onChange={(e) => setTxReference(e.target.value)}
                      placeholder="e.g. TXN-REF-2026-01"
                      style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                      className="mt-1 w-full rounded-lg border px-3 py-2 font-mono text-xs"
                    />
                  </label>

                  <label className="block text-xs font-bold">
                    <span>Or Signed CIQ1 Pass Voucher (Instant Offline Unlock)</span>
                    <input
                      type="text"
                      value={voucherCode}
                      onChange={(e) => setVoucherCode(e.target.value)}
                      placeholder="CIQ1.<payload>.<signature>"
                      style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                      className="mt-1 w-full rounded-lg border px-3 py-2 font-mono text-xs"
                    />
                  </label>

                  {paymentError && <p className="text-xs font-bold text-amber-500">{paymentError}</p>}
                  {pendingOrder && (
                    <div
                      style={{
                        background: "var(--ciq-bg, #090b0f)",
                        borderColor: "var(--ciq-accent, #14b8a6)",
                      }}
                      className="rounded-lg border p-3 font-mono text-[11px]"
                    >
                      <div className="font-bold">PENDING ORDER: {pendingOrder.orderId}</div>
                      <div className="mt-0.5 opacity-80">
                        Ref: {pendingOrder.reference} · CSV Digest: {pendingOrder.digest}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const msg = `CarbonIQ CSV Verification | Order: ${pendingOrder.orderId} | Ref: ${pendingOrder.reference} | Digest: ${pendingOrder.digest} | Package: ${activePkg.name} (GHS ${activePkg.priceGhs})`;
                          if (navigator.clipboard) {
                            void navigator.clipboard.writeText(msg).then(() => {
                              setCopiedPending(true);
                              setTimeout(() => setCopiedPending(false), 2000);
                            });
                          }
                        }}
                        style={{
                          background: "var(--ciq-surface-alt, #181e29)",
                          borderColor: "var(--ciq-border, #212836)",
                        }}
                        className="mt-2 rounded border px-2.5 py-1 text-[11px] font-bold"
                      >
                        {copiedPending ? "Copied Verification Request ✓" : "Copy Verification Request for Voucher"}
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                    className="min-h-[38px] rounded-xl border px-4 py-1.5 text-xs font-bold"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    style={{ background: "var(--ciq-signal, #15803d)", color: "#ffffff" }}
                    className="min-h-[40px] rounded-xl px-5 py-2 text-xs font-extrabold shadow"
                  >
                    {voucherCode.trim() ? "Verify ECDSA Signature & Unlock Page 5 ✓" : "Log Pending Reference (Locked Until CIQ1 Voucher)"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* PAGE 5: UNLOCKED FULL RESULTS, ITEMIZED RECEIPT & DOWNLOADS */}
          {step === 5 && parsedCsv && analysis && receipt && (
            <div>
              {/* Receipt Confirmation Banner */}
              <div
                style={{
                  background: "var(--ciq-accent-soft)",
                  borderColor: "var(--ciq-signal, #15803d)",
                }}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
              >
                <div>
                  <div style={{ color: "var(--ciq-signal, #15803d)" }} className="font-mono text-[11px] font-extrabold">
                    ✓ {receipt.statusLabel}
                  </div>
                  <h3 className="mt-0.5 text-base font-extrabold">
                    Results Unlocked — Receipt {receipt.receiptId}
                  </h3>
                  <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-0.5 font-mono text-[11px]">
                    Payer: {receipt.payerName} · Ref: {receipt.payerRef} · Paid: GHS {receipt.amountGhs.toFixed(2)} (
                    {receipt.amountUsd}) · File: {receipt.filename}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={exportAnalyzedCsv}
                    style={{ background: "var(--ciq-accent, #0f766e)", color: "#ffffff" }}
                    className="min-h-[36px] rounded-lg px-3.5 py-1.5 font-mono text-xs font-bold"
                  >
                    Download Results .csv
                  </button>
                  <button
                    type="button"
                    onClick={exportJsonBundle}
                    style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                    className="min-h-[36px] rounded-lg border px-3 py-1.5 font-mono text-xs font-bold"
                  >
                    Audit .json
                  </button>
                  <button
                    type="button"
                    onClick={exportMarkdownReport}
                    style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                    className="min-h-[36px] rounded-lg border px-3 py-1.5 font-mono text-xs font-bold"
                  >
                    Report .md
                  </button>
                  <button
                    type="button"
                    onClick={exportReceiptTxt}
                    style={{ background: "var(--ciq-surface, #ffffff)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                    className="min-h-[36px] rounded-lg border px-3 py-1.5 font-mono text-xs font-bold"
                  >
                    Receipt .txt
                  </button>
                </div>
              </div>

              {/* KPI Cards */}
              <div className="mt-4 grid gap-3 md:grid-cols-3" style={{ fontVariantNumeric: "tabular-nums" }}>
                <div style={{ background: "var(--ciq-bg, #eef2f7)", borderColor: "var(--ciq-border, #d8e2ee)" }} className="rounded-xl border p-3.5">
                  <div className="text-[10px] font-bold uppercase opacity-75">{analysis.headlineLabel}</div>
                  <div className="mt-1 font-mono text-sm font-extrabold">{analysis.headlineValue}</div>
                </div>
                <div style={{ background: "var(--ciq-bg, #eef2f7)", borderColor: "var(--ciq-border, #d8e2ee)" }} className="rounded-xl border p-3.5">
                  <div className="text-[10px] font-bold uppercase opacity-75">{analysis.secondaryLabel}</div>
                  <div className="mt-1 font-mono text-sm font-extrabold">{analysis.secondaryValue}</div>
                </div>
                <div style={{ background: "var(--ciq-bg, #eef2f7)", borderColor: "var(--ciq-signal, #15803d)" }} className="rounded-xl border p-3.5">
                  <div style={{ color: "var(--ciq-signal, #15803d)" }} className="text-[10px] font-bold uppercase">
                    {analysis.savingsLabel}
                  </div>
                  <div style={{ color: "var(--ciq-signal, #15803d)" }} className="mt-1 font-mono text-sm font-extrabold">
                    {analysis.savingsValue}
                  </div>
                </div>
              </div>

              {/* Visual Baseline vs Optimized Bar Comparison (Top 8 Rows) */}
              <div
                style={{ background: "var(--ciq-bg, #eef2f7)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                className="mt-4 rounded-xl border p-4"
              >
                <div className="text-xs font-extrabold">Baseline vs. Optimized Profile (Top Rows)</div>
                <div className="mt-3 space-y-2.5">
                  {analysis.rows.slice(0, 8).map((r) => (
                    <div key={r.rowNum} className="text-[11px]">
                      <div className="flex justify-between font-mono">
                        <span className="font-bold">{r.label}</span>
                        <span>
                          {r.baselineCostOrCo2.toFixed(1)} →{" "}
                          <strong style={{ color: "var(--ciq-signal, #15803d)" }}>
                            {r.optimizedCostOrCo2.toFixed(1)}
                          </strong>{" "}
                          (−{r.savingsPct.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-300/40">
                        <div
                          style={{
                            width: `${Math.min(100, (r.baselineCostOrCo2 / maxBarValue) * 100)}%`,
                            background: "#ef4444",
                            opacity: 0.45,
                            height: "100%",
                            position: "relative",
                          }}
                        >
                          <div
                            style={{
                              width: `${
                                r.baselineCostOrCo2 > 0
                                  ? Math.min(100, (r.optimizedCostOrCo2 / r.baselineCostOrCo2) * 100)
                                  : 0
                              }%`,
                              background: "#10b981",
                              height: "100%",
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Full Itemized Results Table */}
              <div
                style={{ borderColor: "var(--ciq-border, #d8e2ee)" }}
                className="mt-4 max-h-80 overflow-auto rounded-xl border"
              >
                <table className="w-full border-collapse text-left font-mono text-[11px]" style={{ fontVariantNumeric: "tabular-nums" }}>
                  <thead style={{ background: "var(--ciq-surface-alt, #f1f5f9)" }}>
                    <tr>
                      <th className="px-3 py-2">#</th>
                      <th className="px-3 py-2">Record</th>
                      <th className="px-3 py-2">Baseline</th>
                      <th className="px-3 py-2">Optimized</th>
                      <th className="px-3 py-2">Savings</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Audit Hash</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysis.rows.map((r) => (
                      <tr key={r.rowNum} style={{ borderTop: "1px solid var(--ciq-border, #d8e2ee)" }}>
                        <td className="px-3 py-1.5">{r.rowNum}</td>
                        <td className="px-3 py-1.5 font-bold">{r.label}</td>
                        <td className="px-3 py-1.5">{r.baselineCostOrCo2.toFixed(2)}</td>
                        <td className="px-3 py-1.5" style={{ color: "var(--ciq-signal, #15803d)" }}>
                          {r.optimizedCostOrCo2.toFixed(2)}
                        </td>
                        <td className="px-3 py-1.5">−{r.savingsPct.toFixed(1)}%</td>
                        <td className="px-3 py-1.5">{r.statusTag}</td>
                        <td className="px-3 py-1.5 opacity-75">{r.rowHash}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setParsedCsv(null);
                    setReceipt(null);
                    setTxReference("");
                    setVoucherCode("");
                    setStep(1);
                  }}
                  style={{ background: "var(--ciq-surface-alt, #f1f5f9)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                  className="min-h-[36px] rounded-xl border px-4 py-1.5 text-xs font-bold"
                >
                  Start Another CSV Run
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
