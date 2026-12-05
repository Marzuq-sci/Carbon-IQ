"use client";

import React, { useEffect, useState } from "react";
import {
  storeVerifiedProVoucher,
  verifyCiq1Voucher,
  verifyStoredProVoucher,
  type Ciq1Scope,
} from "../lib/ciq1Voucher";

type PaymentRail = "BANK_TRANSFER" | "MOMO_MANUAL" | "GATEWAY_LINK" | "CIQ1_VOUCHER";

interface TierSpec {
  id: string;
  tierLabel: string;
  badge: string;
  name: string;
  amountGhs: number;
  amountUsd: string;
  amountEur: string;
  billingCycle: string;
  scaleTag: string;
  voucherScope: Ciq1Scope;
  executiveSummary: string;
  engineDetails: string[];
  deliverables: Array<{ file: string; detail: string }>;
  idealFor: string[];
  honestBoundaries: string[];
}

interface OrderRecord {
  receiptId: string;
  issuedUtc: string;
  itemLabel: string;
  amountGhs: number;
  amountUsd: string;
  payerName: string;
  payerContact: string;
  rail: PaymentRail;
  reference: string;
  status: "PENDING_VERIFICATION" | "VERIFIED_UNLOCKED";
  statusDetail: string;
}

const CONFIGURED_BANK_ACCT = (process.env.NEXT_PUBLIC_TREASURY_BANK_ACCOUNT || "").trim();

const BANK_SETTLEMENT = {
  accountName: "CarbonIQ Treasury Desk",
  accountNumber: CONFIGURED_BANK_ACCT,
  displayLabel: CONFIGURED_BANK_ACCT || "Issued on Invoice (Out-of-Band)",
  currency: "GHS / International Wire",
};

const MOMO_SETTLEMENT = {
  network: "MTN MoMo Ghana",
  ussdCode: "*170#",
};

const TIER_CATALOG: TierSpec[] = [
  {
    id: "tier-1-csv-starter",
    tierLabel: "TIER 1",
    badge: "Modest Starter",
    name: "CSV & Climate Inventory Starter",
    amountGhs: 18,
    amountUsd: "$1.50",
    amountEur: "€1.40",
    billingCycle: "One-time single CSV audit",
    scaleTag: "Up to 2,000 CSV rows · 500-draw MC",
    voucherScope: "CSV_STUDIO",
    executiveSummary:
      "Turns a single uploaded fleet, utility, microgrid, or industrial CSV spreadsheet into an auditable baseline-vs-mitigation report with deterministic row hashes and uncertainty intervals.",
    engineDetails: [
      "Client-side CSV parser (comma, semicolon, or tab delimited; raw rows never leave your device).",
      "Computes row-by-row CO2e (kg) and PM2.5 / SLCP hotspot flags with clean-corridor & solar shift savings.",
      "Runs 500 seeded Mulberry32 Monte Carlo perturbations to report conservative P10, median P50, and upside P90 bands.",
    ],
    deliverables: [
      { file: "Analyzed Results (.csv)", detail: "Every uploaded row enriched with baseline, optimized metric, % cut, status tag, and FNV hash." },
      { file: "Audit Bundle (.json)", detail: "Machine-readable schema with source file digest, uncertainty quantiles, and receipt metadata." },
      { file: "Executive Report (.md)", detail: "Ready-to-paste Markdown summary table for grant reports, policy briefs, and team reviews." },
      { file: "Itemized Receipt (.txt)", detail: "Timestamped payment & cryptographic verification record." },
    ],
    idealFor: [
      "Climate researchers auditing a field fleet, household energy, or municipal emissions spreadsheet.",
      "Municipal planners needing a fast, defensible baseline vs. mitigation table for a single dataset.",
    ],
    honestBoundaries: [
      "Processes up to 2,000 rows locally in the browser; does not include custom QUBO matrix QASM/LaTeX exports.",
      "Voucher is bound to CSV Studio scope (or your specific CSV file digest when minted per-file).",
    ],
  },
  {
    id: "tier-2-qubit-pro",
    tierLabel: "TIER 2",
    badge: "Most Popular",
    name: "10,000-Unit QUBO, MCMC & CBAM Pro",
    amountGhs: 45,
    amountUsd: "$3.80",
    amountEur: "€3.50",
    billingCycle: "Per pass / research pack",
    scaleTag: "Exact n≤12 + 30q VPP + 10k Units",
    voucherScope: "QUBIT_PRO",
    executiveSummary:
      "Unlocks the full Climate Scientist QUBO Studio, 10,000-unit global corridor/grid optimization exports, custom matrix benchmarking, and publication-ready QPU & manuscript files.",
    engineDetails: [
      "Exact 2^n exhaustive enumeration (0.00% optimality gap) for custom uploaded QUBO matrices up to n = 12 (4,096 states).",
      "Automatic QUBO-to-Ising Hamiltonian mapping H_C = sum(h_p Z_p) + sum(J_pq Z_p Z_q) compiled directly into OpenQASM 3.0.",
      "Head-to-head benchmarking of Exact vs. Simulated Annealing (8x180 sweeps) vs. Greedy descent, plus 30-qubit VPP and 10,000-unit corridor/grid runs.",
    ],
    deliverables: [
      { file: "OpenQASM 3.0 Circuit (.qasm)", detail: "Dynamically compiled p=1 QAOA circuit built from your matrix's non-zero (h_p, J_pq) couplings for IBM Quantum, AWS Braket, or Azure Quantum." },
      { file: "D-Wave / Qiskit BQM (.json)", detail: "Complete QUBO matrix, Ising offset/couplings, and solver gap telemetry for cloud QPU submission." },
      { file: "Reproducible Python Script (.py)", detail: "Standalone NumPy/HPC script embedding your exact matrix for Colab or cluster scaling." },
      { file: "Publication LaTeX Table (.tex)", detail: "Instant Exact vs. Annealing vs. Greedy comparison table formatted for academic manuscripts." },
    ],
    idealFor: [
      "Atmospheric & climate optimization researchers publishing QUBO, VPP, SLCP routing, or methane-diversion benchmarks.",
      "Exporters and policy analysts combining 10k-unit simulations with EU 2026 / UK 2027 CBAM pre-audit registers.",
    ],
    honestBoundaries: [
      "Exact statevector enumeration runs for small registers (n <= 12); 30-qubit VPP and 10,000-unit modes run via classical/neural annealing rather than physical 10k-qubit quantum hardware.",
      "Does not include third-party cloud QPU runtime fees (IBM/D-Wave/Braket accounts are billed separately by those providers).",
    ],
  },
  {
    id: "tier-3-planetary-1m",
    tierLabel: "TIER 3",
    badge: "Planetary Scale",
    name: "1,000,000-Unit Planetary Lattice & HPC Pass",
    amountGhs: 145,
    amountUsd: "$12.30",
    amountEur: "€11.40",
    billingCycle: "Per planetary pass (includes Tiers 1 & 2)",
    scaleTag: "N = 1,000,000 Units · Sparse HPC",
    voucherScope: "PLANETARY_1M",
    executiveSummary:
      "Built for national-scale and continental decarbonization modeling: unlocks N = 1,000,000 coupled carbon/grid degrees of freedom via O(N) block-aggregated & sparse HPC workflows, plus every Tier 1 & Tier 2 export.",
    engineDetails: [
      "O(N) block-aggregated planetary optimization across 1,000,000 coupled corridor, microgrid, and industrial abatement units.",
      "Variance-reduced antithetic Welford Monte Carlo scaling (designed for audit-grade P10/P50/P90 uncertainty convergence).",
      "Automatically satisfies QUBIT_PRO, CSV_STUDIO, and CBAM_PACK voucher scopes in one cryptographically signed token.",
    ],
    deliverables: [
      { file: "All Tier 1 & Tier 2 Exports", detail: "Full CSV Studio reports, OpenQASM 3.0 (.qasm), BQM (.json), LaTeX (.tex), and EU/UK CBAM pre-audit registers." },
      { file: "1M-Unit Sparse HPC Pack (.py / .json)", detail: "Reproducible Python/PyTorch/Numba sparse-annealing template and 1M-unit block telemetry bundle for university HPC or Colab GPUs." },
      { file: "GWP20/100 & RH Calibration Pack", detail: "WMO 2026 427 ppm forcing scenarios and coastal hygroscopic PM2.5 co-location scripts." },
    ],
    idealFor: [
      "National climate modeling teams, NDC 3.0 / 2028 Global Stocktake researchers, and large-scale electrification (35by35) planners.",
      "University labs running multi-region carbon/grid optimization benchmarks on local clusters or Google Colab.",
    ],
    honestBoundaries: [
      "1,000,000 units represent macroscopic binary decision variables / lattice degrees of freedom solved via sparse O(N) annealing and block aggregation—never a 2^1,000,000 entangled quantum statevector.",
      "HPC Python scripts execute on your own workstation, university cluster, or Colab GPU (hosted cloud A100 runtime is not bundled at this modest price).",
    ],
  },
  {
    id: "tier-4-institutional",
    tierLabel: "TIER 4",
    badge: "30-Day Unlimited",
    name: "Institutional Lab / Ministry Monthly",
    amountGhs: 450,
    amountUsd: "$38.20",
    amountEur: "€35.30",
    billingCycle: "30-day ALL-scope institutional pass",
    scaleTag: "Unlimited · ALL Scopes · 30 Days",
    voucherScope: "ALL",
    executiveSummary:
      "Full-access 30-day organizational pass unlocking unlimited CSV Studio audits, custom QUBO/OpenQASM/LaTeX exports, 1,000,000-unit planetary runs, and EU 2026 / UK 2027 CBAM pre-audit registers across your research or policy sprint.",
    engineDetails: [
      "Unlocks ALL cryptographic scopes (CSV_STUDIO + QUBIT_PRO + PLANETARY_1M + CBAM_PACK) with wildcard dataset digest ('*').",
      "Works 100% offline in both the installed desktop/mobile PWA and the compiled Android APK via WebCrypto ECDSA P-256 verification.",
      "Covers EU CBAM Q3 2026 (€82.32/t), UK CBAM (Jan 2027), and EU IR 2026/2498 Article 9 foreign carbon pricing deductions.",
    ],
    deliverables: [
      { file: "Unlimited CSV Studio Audits", detail: "Run and export unlimited fleet, utility, and metal-batch CSV datasets with zero per-file voucher friction." },
      { file: "Unlimited QUBO / QPU / LaTeX Packs", detail: "Unlimited .qasm, .json BQM, .py, and .tex downloads for manuscripts, grants, and solver benchmarks." },
      { file: "Unlimited EU/UK CBAM Pre-Audit Packs", detail: "Continuous verifier-ready JSON & CSV registers with Gate + Hub weighbridge lock hashes." },
      { file: "Institutional Verification Receipt", detail: "Formal receipt record suitable for university grant or ministry expense reimbursement." },
    ],
    idealFor: [
      "University climate-physics departments, environmental ministries, municipal air-quality authorities, and trade policy teams.",
      "Export compliance analysts running recurring monthly CBAM and climate-inventory audits.",
    ],
    honestBoundaries: [
      "CBAM JSON/CSV exports provide structured pre-audit chain-of-custody evidence and do not replace EU-accredited third-party verifiers or customs declarants.",
      "Zero-custody guarantee: CarbonIQ never stores bank logins, wallet passcodes, or card numbers, and never holds client funds.",
    ],
  },
];

const ORDERS_STORAGE_KEY = "ciq_qubit_orders_v3";
const GATEWAY_URL_STORAGE_KEY = "ciq_gateway_checkout_url_v1";

function fallbackCopy(text: string): boolean {
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function copyTextReliable(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function makeOrderId(seedText: string): string {
  let h = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    h ^= seedText.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `CIQ-ORD-${(h >>> 0).toString(16).padStart(8, "0").toUpperCase()}`;
}

function downloadTxt(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function MomoCheckoutFulfillment(props: Record<string, unknown>) {
  const [selectedId, setSelectedId] = useState<string>(TIER_CATALOG[1].id);
  const [rail, setRail] = useState<PaymentRail>("BANK_TRANSFER");
  const [payerName, setPayerName] = useState<string>("");
  const [payerContact, setPayerContact] = useState<string>("");
  const [referenceInput, setReferenceInput] = useState<string>("");
  const [scopeAck, setScopeAck] = useState<boolean>(false);
  const [gatewayUrl, setGatewayUrl] = useState<string>(
    process.env.NEXT_PUBLIC_QUBIT_CHECKOUT_URL || ""
  );
  const [copiedKey, setCopiedKey] = useState<string>("");
  const [verifying, setVerifying] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err" | "info"; text: string } | null>(null);
  const [proActive, setProActive] = useState<boolean>(false);
  const [verifiedVoucherId, setVerifiedVoucherId] = useState<string>("");
  const [verifiedScope, setVerifiedScope] = useState<string>("");
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  const selectedTier = TIER_CATALOG.find((t) => t.id === selectedId) || TIER_CATALOG[1];

  useEffect(() => {
    void verifyStoredProVoucher().then((res) => {
      if (res.valid && res.payload) {
        setProActive(true);
        setVerifiedVoucherId(res.payload.id);
        setVerifiedScope(res.payload.scope);
      } else {
        setProActive(false);
      }
    });

    try {
      const saved = window.localStorage.getItem(ORDERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as OrderRecord[];
        if (Array.isArray(parsed)) setOrders(parsed);
      }
      const savedGw = window.localStorage.getItem(GATEWAY_URL_STORAGE_KEY);
      if (savedGw && !gatewayUrl) setGatewayUrl(savedGw);
    } catch {
      // Ignore storage limits
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopy = async (key: string, value: string, label: string) => {
    const ok = await copyTextReliable(value);
    if (ok) {
      setCopiedKey(key);
      setFeedback({ kind: "ok", text: `Copied ${label} to clipboard.` });
      setTimeout(() => setCopiedKey((cur) => (cur === key ? "" : cur)), 2500);
    } else {
      setFeedback({ kind: "info", text: `Copy manually: ${value}` });
    }
  };

  const handleOpenGateway = () => {
    const clean = gatewayUrl.trim();
    if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}/i.test(clean)) {
      setFeedback({
        kind: "err",
        text: "Paste a valid HTTPS Paystack / Hubtel / Flutterwave checkout link first, or use Bank Transfer / *170# MoMo.",
      });
      return;
    }
    try {
      window.localStorage.setItem(GATEWAY_URL_STORAGE_KEY, clean);
    } catch {
      // Ignore storage limits
    }
    window.open(clean, "_blank", "noopener,noreferrer");
    setFeedback({
      kind: "info",
      text: "Opened hosted checkout in a new tab. After settling payment, log your reference below or redeem the signed CIQ1. voucher you receive.",
    });
  };

  const persistOrders = (next: OrderRecord[]) => {
    setOrders(next);
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage limits
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ref = referenceInput.trim();

    if (!scopeAck) {
      setFeedback({
        kind: "err",
        text: "Please check the confirmation box above to confirm you reviewed what this tier includes and its technical boundaries before proceeding.",
      });
      return;
    }

    // STRICT CRYPTOGRAPHIC UNLOCK PATH: Signed ECDSA P-256 CIQ1 Voucher ONLY
    if (rail === "CIQ1_VOUCHER") {
      setVerifying(true);
      setFeedback(null);
      try {
        const res = await verifyCiq1Voucher(ref, { requiredScope: selectedTier.voucherScope });
        if (!res.valid || !res.payload) {
          setFeedback({
            kind: "err",
            text: res.reason || "ECDSA P-256 signature verification failed. Access remains locked.",
          });
          return;
        }

        storeVerifiedProVoucher(ref);
        setProActive(true);
        setVerifiedVoucherId(res.payload.id);
        setVerifiedScope(res.payload.scope);

        const rec: OrderRecord = {
          receiptId: res.payload.id,
          issuedUtc: new Date().toISOString(),
          itemLabel: `${selectedTier.tierLabel}: ${selectedTier.name} [${res.payload.scope}]`,
          amountGhs: selectedTier.amountGhs,
          amountUsd: selectedTier.amountUsd,
          payerName: res.payload.holder || payerName.trim() || "Climate Researcher",
          payerContact: payerContact.trim() || "Verified Offline",
          rail: "CIQ1_VOUCHER",
          reference: res.payload.orderRef || res.payload.id,
          status: "VERIFIED_UNLOCKED",
          statusDetail: "VERIFIED · ECDSA P-256 SIGNATURE CONFIRMED OFFLINE",
        };
        persistOrders([rec, ...orders].slice(0, 12));
        setReferenceInput("");
        setFeedback({
          kind: "ok",
          text: `Cryptographic signature verified (${res.payload.id} · ${res.payload.scope}). Exports are now unlocked offline.`,
        });

        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("ciq:pro-unlocked", { detail: rec }));
        }
        const cb = props.onFulfill || props.onUnlocked || props.onPassUnlocked;
        if (typeof cb === "function") {
          try {
            (cb as (arg: OrderRecord) => void)(rec);
          } catch {
            // Ignore callback mismatch
          }
        }
      } finally {
        setVerifying(false);
      }
      return;
    }

    // UNVERIFIED REFERENCE PATH: Strictly locked as PENDING_VERIFICATION
    if (ref.length < 5) {
      setFeedback({
        kind: "err",
        text: `After paying GHS ${selectedTier.amountGhs}.00 (${selectedTier.amountUsd}), enter your Transaction Reference ID (min 5 characters) to log a pending verification order.`,
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const pendingOrder: OrderRecord = {
      receiptId: makeOrderId(`${selectedTier.id}|${ref}|${nowIso}`),
      issuedUtc: nowIso,
      itemLabel: `${selectedTier.tierLabel}: ${selectedTier.name}`,
      amountGhs: selectedTier.amountGhs,
      amountUsd: selectedTier.amountUsd,
      payerName: payerName.trim() || "Climate Researcher",
      payerContact: payerContact.trim() || "Not provided",
      rail,
      reference: ref.toUpperCase(),
      status: "PENDING_VERIFICATION",
      statusDetail: "LOCKED · PENDING TREASURY CONFIRMATION (REQUIRES SIGNED CIQ1 VOUCHER TO UNLOCK)",
    };

    persistOrders([pendingOrder, ...orders].slice(0, 12));
    setReferenceInput("");
    setFeedback({
      kind: "info",
      text: `Order ${pendingOrder.receiptId} logged as PENDING VERIFICATION. Downloads stay strictly locked until treasury confirms your payment and sends your signed CIQ1. voucher.`,
    });
  };

  const formatVerificationRequest = (r: OrderRecord) =>
    `CarbonIQ Payment Verification Request | Order: ${r.receiptId} | Tier: ${r.itemLabel} (GHS ${r.amountGhs}.00 / ${r.amountUsd}) | Scope: ${selectedTier.voucherScope} | Channel: ${r.rail} | Ref: ${r.reference} | Payer: ${r.payerName} (${r.payerContact})`;

  const handleDownloadRecord = (r: OrderRecord) => {
    const body = [
      "==============================================",
      r.status === "VERIFIED_UNLOCKED"
        ? "   CARBONIQ VERIFIED RECEIPT (ECDSA P-256)"
        : "  CARBONIQ PENDING ORDER (PAYMENT UNVERIFIED)",
      "==============================================",
      `Order / ID  : ${r.receiptId}`,
      `Timestamp   : ${r.issuedUtc}`,
      `Tier        : ${r.itemLabel}`,
      `Amount      : GHS ${r.amountGhs.toFixed(2)} (${r.amountUsd})`,
      `Payee       : ${BANK_SETTLEMENT.accountName}`,
      `Bank Acct   : ${BANK_SETTLEMENT.displayLabel}`,
      `Payer       : ${r.payerName} (${r.payerContact})`,
      `Channel     : ${r.rail}`,
      `Reference   : ${r.reference}`,
      `Status      : ${r.statusDetail}`,
      "==============================================",
    ].join("\n");
    downloadTxt(`${r.receiptId}.txt`, body);
  };

  const copyPayload =
    BANK_SETTLEMENT.accountNumber ||
    `CarbonIQ Invoice Request | ${selectedTier.tierLabel}: ${selectedTier.name} (GHS ${selectedTier.amountGhs}.00 / ${selectedTier.amountUsd})`;

  return (
    <section
      data-ciq-qubit-checkout="true"
      data-ciq-four-tier-dossier="true"
      aria-label="CarbonIQ 4-Tier Compute & Audit Checkout"
      className="ciq-pay-panel"
    >
      {/* Header */}
      <div className="ciq-pay-head">
        <div>
          <div className="ciq-pay-kicker">
            4-TIER CLIMATE COMPUTE &amp; AUDIT CHECKOUT · ECDSA P-256 PRE-FULFILLMENT GATE
          </div>
          <h3 className="ciq-pay-title">Choose a Tier, Review Exact Deliverables, Then Pay or Verify</h3>
          <p className="ciq-pay-sub">
            Every tier lists its exact mathematical engine, downloadable file formats, and honest technical
            boundaries before you pay. Unverified payment references remain locked as{" "}
            <strong>PENDING VERIFICATION</strong> until treasury issues a signed <strong>CIQ1.</strong>{" "}
            voucher verified offline via ECDSA P-256.
          </p>
        </div>

        <span className="ciq-pay-status-badge" data-unlocked={proActive ? "true" : "false"}>
          {proActive
            ? `VERIFIED (${verifiedVoucherId || "ECDSA"} · ${verifiedScope || "PRO"}) ✓`
            : "LOCKED · PENDING VOUCHER"}
        </span>
      </div>

      {/* STEP 1: Interactive 4-Tier Card Selector */}
      <div className="ciq-pay-block">
        <div className="ciq-pay-box-label">Step 1 — Select One of the 4 Tiers</div>
        <div className="ciq-tier-grid" role="radiogroup" aria-label="CarbonIQ 4-tier pricing lineup">
          {TIER_CATALOG.map((tier) => {
            const active = tier.id === selectedId;
            return (
              <button
                key={tier.id}
                type="button"
                role="radio"
                aria-checked={active}
                data-active={active ? "true" : "false"}
                onClick={() => {
                  setSelectedId(tier.id);
                  setFeedback(null);
                }}
                className="ciq-tier-card"
              >
                <div className="ciq-tier-card-top">
                  <span className="ciq-tier-num">{tier.tierLabel}</span>
                  <span className="ciq-tier-badge">{tier.badge}</span>
                </div>
                <div className="ciq-tier-name">{tier.name}</div>
                <div className="ciq-tier-price">
                  GHS {tier.amountGhs}
                  <span className="ciq-tier-fx">
                    {" "}
                    · {tier.amountUsd} / {tier.amountEur}
                  </span>
                </div>
                <div className="ciq-tier-scale">{tier.scaleTag}</div>
                <div className="ciq-tier-cycle">{tier.billingCycle}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 2: COMPREHENSIVE PRE-PAYMENT TECHNICAL DOSSIER */}
      <div className="ciq-dossier-box" data-ciq-prepayment-dossier="true">
        <div className="ciq-dossier-head">
          <div>
            <div className="ciq-pay-box-label">
              Step 2 — Pre-Payment Dossier: What You Are Paying For &amp; Exactly What It Does
            </div>
            <h4 className="ciq-dossier-title">
              {selectedTier.tierLabel}: {selectedTier.name} — GHS {selectedTier.amountGhs}.00 (
              {selectedTier.amountUsd} / {selectedTier.amountEur})
            </h4>
          </div>
          <span className="ciq-tier-scope-pill">ECDSA Scope: {selectedTier.voucherScope}</span>
        </div>

        <p className="ciq-dossier-summary">{selectedTier.executiveSummary}</p>

        <div className="ciq-dossier-grid">
          {/* Column 1: Algorithmic Engine & Exact Deliverables */}
          <div className="ciq-dossier-col">
            <div className="ciq-dossier-subhead">A. Computational Engine &amp; What Runs</div>
            <ul className="ciq-dossier-list">
              {selectedTier.engineDetails.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>

            <div className="ciq-dossier-subhead" style={{ marginTop: 12 }}>
              B. Exact Files &amp; Outputs Unlocked After Verification
            </div>
            <div className="ciq-deliverables-list">
              {selectedTier.deliverables.map((d) => (
                <div key={d.file} className="ciq-deliverable-item">
                  <strong>{d.file}</strong>
                  <span>{d.detail}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Column 2: Audience Fit, Honest Boundaries & Fulfillment Flow */}
          <div className="ciq-dossier-col">
            <div className="ciq-dossier-subhead">C. Who This Tier Is Built For</div>
            <ul className="ciq-dossier-list">
              {selectedTier.idealFor.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>

            <div className="ciq-dossier-subhead" style={{ marginTop: 12 }}>
              D. Honest Technical &amp; Regulatory Boundaries (No Hype)
            </div>
            <ul className="ciq-dossier-list ciq-dossier-warn-list">
              {selectedTier.honestBoundaries.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>

            <div className="ciq-dossier-subhead" style={{ marginTop: 12 }}>
              E. How Payment Confirmation Works Before Delivery
            </div>
            <ol className="ciq-dossier-steps">
              <li>Pay via Bank Transfer, manual *170# MoMo, or your hosted gateway link below.</li>
              <li>
                Submit your transaction reference to log a locked <strong>PENDING_VERIFICATION</strong> order
                and copy your verification request.
              </li>
              <li>
                Once treasury confirms your deposit, you receive a signed <code>CIQ1.</code> voucher that
                unlocks your deliverables offline via WebCrypto ECDSA P-256.
              </li>
            </ol>
          </div>
        </div>

        {/* Mandatory Pre-Payment Review Confirmation */}
        <label className="ciq-dossier-ack">
          <input
            type="checkbox"
            checked={scopeAck}
            onChange={(e) => setScopeAck(e.target.checked)}
          />
          <span>
            I have reviewed what <strong>{selectedTier.name}</strong> (GHS {selectedTier.amountGhs}.00 /{" "}
            {selectedTier.amountUsd}) unlocks, its computational boundaries, and the strict ECDSA P-256
            pre-fulfillment verification process.
          </span>
        </label>
      </div>

      {/* STEP 3: Payment Rails or Signed CIQ1 Redemption */}
      <div className="ciq-pay-block">
        <div className="ciq-pay-box-label">Step 3 — Choose Payment Rail or Redeem Signed CIQ1 Voucher</div>
        <div className="ciq-pay-rails" role="tablist" aria-label="Payment or verification rail">
          {(
            [
              { id: "BANK_TRANSFER", label: "1. Bank Transfer (GHS)" },
              { id: "MOMO_MANUAL", label: "2. MTN MoMo (*170#)" },
              { id: "GATEWAY_LINK", label: "3. Paystack / Hubtel" },
              { id: "CIQ1_VOUCHER", label: "4. Redeem Signed CIQ1 Voucher ✓" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={rail === tab.id}
              data-active={rail === tab.id ? "true" : "false"}
              onClick={() => {
                setRail(tab.id);
                setFeedback(null);
              }}
              className="ciq-pay-rail-btn"
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {rail === "BANK_TRANSFER" && (
        <div className="ciq-pay-box">
          <div className="ciq-pay-box-row">
            <div>
              <div className="ciq-pay-box-label">Bank Settlement Account</div>
              <div className="ciq-pay-acct-num">{BANK_SETTLEMENT.displayLabel}</div>
              <div className="ciq-pay-hint">
                Payee: <strong>{BANK_SETTLEMENT.accountName}</strong> · Tier:{" "}
                <strong>{selectedTier.tierLabel}</strong> · Amount:{" "}
                <strong>
                  GHS {selectedTier.amountGhs}.00 ({selectedTier.amountUsd} / {selectedTier.amountEur})
                </strong>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                void handleCopy(
                  "bank_acct",
                  copyPayload,
                  BANK_SETTLEMENT.accountNumber ? "bank account number" : "invoice request"
                )
              }
              className="ciq-pay-copy-btn"
            >
              {copiedKey === "bank_acct"
                ? "Copied ✓"
                : BANK_SETTLEMENT.accountNumber
                ? "Copy Account Number"
                : "Copy Invoice Request"}
            </button>
          </div>
          <p className="ciq-pay-hint" style={{ marginTop: 8 }}>
            Transfer via mobile banking or GIP Instant Pay, then log your reference below to generate a{" "}
            <strong>PENDING</strong> order ID. Exports unlock once you redeem the signed <code>CIQ1.</code>{" "}
            voucher issued upon deposit confirmation.
          </p>
        </div>
      )}

      {rail === "MOMO_MANUAL" && (
        <div className="ciq-pay-box">
          <div className="ciq-pay-box-row">
            <div>
              <div className="ciq-pay-box-label">Mobile Money Handset Settlement ({MOMO_SETTLEMENT.network})</div>
              <div className="ciq-pay-hint">
                Dial <strong>{MOMO_SETTLEMENT.ussdCode}</strong> on your handset, transfer{" "}
                <strong>GHS {selectedTier.amountGhs}.00</strong> via your invoice treasury details (or MoMo →
                Transfer to Bank), approve on your phone, and submit the Transaction Reference below to log a
                pending verification order.
              </div>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <a href="tel:*170%23" className="ciq-pay-copy-btn" style={{ textDecoration: "none" }}>
                Dial *170#
              </a>
              <button
                type="button"
                onClick={() =>
                  void handleCopy(
                    "momo_bank",
                    copyPayload,
                    BANK_SETTLEMENT.accountNumber ? "bank account number" : "invoice request"
                  )
                }
                className="ciq-pay-copy-btn"
              >
                {copiedKey === "momo_bank"
                  ? "Copied ✓"
                  : BANK_SETTLEMENT.accountNumber
                  ? "Copy Bank Account"
                  : "Copy Invoice Request"}
              </button>
            </div>
          </div>
        </div>
      )}

      {rail === "GATEWAY_LINK" && (
        <div className="ciq-pay-box">
          <div className="ciq-pay-box-label">Hosted Paystack / Hubtel / Flutterwave Checkout</div>
          <p className="ciq-pay-hint" style={{ marginTop: 4 }}>
            Paste your merchant Payment Page HTTPS link to open hosted MoMo prompt and international card
            checkout in a new tab:
          </p>
          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
            <input
              type="url"
              value={gatewayUrl}
              onChange={(e) => setGatewayUrl(e.target.value)}
              placeholder="https://paystack.shop/pay/your-carboniq-pass"
              aria-label="Hosted payment gateway HTTPS URL"
              className="ciq-pay-input"
              style={{ flex: 1, minWidth: 220 }}
            />
            <button type="button" onClick={handleOpenGateway} className="ciq-pay-primary-btn">
              Launch Live Checkout ↗
            </button>
          </div>
        </div>
      )}

      {rail === "CIQ1_VOUCHER" && (
        <div className="ciq-pay-box">
          <div className="ciq-pay-box-label">
            Cryptographic ECDSA P-256 Voucher Verification (Required Scope: {selectedTier.voucherScope})
          </div>
          <p className="ciq-pay-hint" style={{ marginTop: 4 }}>
            Paste the signed <code>CIQ1.&lt;payload&gt;.&lt;signature&gt;</code> token issued after payment
            confirmation. Your browser verifies the NIST P-256 signature locally via WebCrypto before
            unlocking downloads.
          </p>
        </div>
      )}

      {/* Step 4: Submit Pending Order OR Cryptographically Verify CIQ1 Voucher */}
      <form onSubmit={(e) => void handleSubmit(e)} className="ciq-pay-form">
        <div className="ciq-pay-form-grid">
          <label className="ciq-pay-label">
            <span>Researcher / Institution Name</span>
            <input
              type="text"
              value={payerName}
              onChange={(e) => setPayerName(e.target.value)}
              placeholder="e.g. University Climate Physics Lab"
              className="ciq-pay-input"
            />
          </label>

          <label className="ciq-pay-label">
            <span>Receipt Email or Institutional Contact</span>
            <input
              type="text"
              value={payerContact}
              onChange={(e) => setPayerContact(e.target.value)}
              placeholder="researcher@institution.edu"
              className="ciq-pay-input"
            />
          </label>

          <label className="ciq-pay-label">
            <span>
              {rail === "CIQ1_VOUCHER"
                ? "Signed CIQ1.<payload>.<signature> Voucher"
                : "Bank / MoMo / Gateway Reference ID"}
            </span>
            <input
              type="text"
              value={referenceInput}
              onChange={(e) => setReferenceInput(e.target.value)}
              placeholder={
                rail === "CIQ1_VOUCHER"
                  ? "CIQ1.eyJ2IjoxLC...signature"
                  : "e.g. GIP-REF-2026-01"
              }
              className="ciq-pay-input font-mono"
            />
          </label>
        </div>

        <div className="ciq-pay-actions">
          <button type="submit" disabled={verifying} className="ciq-pay-primary-btn">
            {verifying
              ? "Verifying ECDSA P-256 Signature..."
              : rail === "CIQ1_VOUCHER"
              ? `Verify Signature & Unlock ${selectedTier.tierLabel} Offline ✓`
              : `Log Pending Order (${selectedTier.tierLabel} · GHS ${selectedTier.amountGhs}.00)`}
          </button>
          <span className="ciq-pay-hint">
            Zero-custody rule: never type wallet passcodes or card numbers into this form.
          </span>
        </div>

        {feedback && (
          <div className="ciq-pay-feedback" data-kind={feedback.kind}>
            {feedback.text}
          </div>
        )}
      </form>

      {/* Pending & Verified Order History */}
      {orders.length > 0 && (
        <div className="ciq-pay-receipts">
          <div className="ciq-pay-box-label">Logged Orders &amp; Verified Receipts ({orders.length})</div>
          {orders.slice(0, 4).map((r) => (
            <div key={r.receiptId} className="ciq-pay-receipt-row">
              <div>
                <div className="font-mono text-xs font-bold">
                  {r.receiptId} · {r.status === "VERIFIED_UNLOCKED" ? "VERIFIED ✓" : "PENDING LOCK"} · GHS{" "}
                  {r.amountGhs.toFixed(2)} ({r.amountUsd})
                </div>
                <div className="ciq-pay-hint">
                  {r.itemLabel} · {r.payerName} · Ref: {r.reference}
                </div>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {r.status === "PENDING_VERIFICATION" && (
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopy(`req_${r.receiptId}`, formatVerificationRequest(r), "verification request")
                    }
                    className="ciq-pay-copy-btn"
                  >
                    {copiedKey === `req_${r.receiptId}` ? "Copied Request ✓" : "Copy Request"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDownloadRecord(r)}
                  className="ciq-pay-copy-btn"
                >
                  Download .txt
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
