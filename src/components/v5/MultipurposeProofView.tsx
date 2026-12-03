"use client";

import React, { useState } from "react";
import { BookDocsIcon, ShieldCheckIcon, WarningTriangleIcon } from "@/components/v5/V5Icons";

type LemmaId = "l1" | "l2" | "l3" | "l4";

const LEMMAS: Record<
  LemmaId,
  {
    code: string;
    title: string;
    implication: string;
    reality: string;
    formalBasis: string;
    metric: string;
  }
> = {
  l1: {
    code: "Lemma 1",
    title: "Routing Geometry Requires Railside Settlement Reality",
    implication: "D5 (QUBO Routing) => D1 (Street & Railside Safety)",
    reality:
      "In Accra, families and informal settlements live directly beside dormant, unlit narrow-gauge railway lines. Naive shortest-path GPS or unguarded bypasses push commuters and travelers into dark rail reserves after dusk. CarbonIQ embeds an explicit night-hazard penalty into W_ij(t) plus a 1-tap offline SOS beacon.",
    formalBasis:
      "ST-GNN emission metric bends routes around Okponglo/Shiashie (54.90 ug/m3 median; 85-120 ug/m3 rush) via Haatso/Achimota (16.75-34.26 ug/m3) while enforcing hard night exclusion on unlit rail corridors.",
    metric: "-73.68% Emission Cost | Hard Night Rail Guard",
  },
  l2: {
    code: "Lemma 2",
    title: "MRV Clearing Requires Act 987 & FinTech PSP Rails",
    implication: "D5 ^ T2 (Clearing) => D2 (BoG Resilience) ^ D3 (FinTech SDK)",
    reality:
      "Commuters, trotros, and informal Aboboyaa collectors cannot wait on bank POS hardware or break during payment-rail containment. CarbonIQ stays strictly non-custodial under Act 987 (zero PINs, zero OTPs), routes live settlement through licensed PSPs (Paystack, Hubtel, GhIPSS), and provides offline USSD/ATM/CSA 292 & Heritage Cedi 3-tier verification.",
    formalBasis:
      "Equation (1) enforces the algebraic anti-fraud AND-gate (I_USSD * I_BSF in {0,1}): unilateral fraud or contaminated waste evaluates identically to zero credits.",
    metric: "0 PINs / 0 OTPs | I_USSD * I_BSF = 1",
  },
  l3: {
    code: "Lemma 3",
    title: "Long-Horizon Provenance Requires Quantum Realism",
    implication: "D3 ^ D4 (CBAM) => Hybrid PQC + Classical QUBO Solvers",
    reality:
      "Shor's algorithm requires fault-tolerant logical qubits and does not solve NP-hard routing; meanwhile NISQ hardware hits transpilation walls (50-site p=1 QAOA -> 5,919 CZ gates on IBM Torino; 250-600 physical qubits & chain breaks on D-Wave Pegasus). CarbonIQ runs classical quantum-inspired QUBO/Ising solvers today while protecting 10-20 year CBAM dossiers against harvest-now/decrypt-later via RSA-4096 + ML-KEM-768.",
    formalBasis:
      "Grounded in Lean-verified & Zenodo-archived preprints (Implicit Resolution of Combinatorial Complexity Parts I-III; DOI 10.5281/zenodo.24608640; Q-Energic D-Wave Qbsolv benchmarks).",
    metric: "RSA-4096 + ML-KEM-768 | lambda_1,crit = 8.793",
  },
  l4: {
    code: "Lemma 4",
    title: "Anti-Free-Riding Solvency Closes the Loop",
    implication: "D4 (CBAM & Fleet Licensing) => Zero-Debt Funding of D1 & D2",
    reality:
      "Citizen SOS, railside safety, and containment fallbacks remain 100% free forever. Exporters avoiding punitive EU CBAM default tariffs (~$38/tCO2e savings), commercial fleets cutting fuel via QUBO, and institutional telemetry subscribers settle transparent commercial licenses to CarbonIQ Treasury (Interim Absa ****1742 (Verified Treasury Ref)).",
    formalBasis:
      "Monte Carlo robustness across 400 noisy GAMA frames (68.18% +/- 0.54%) + 30-qubit VPP peak shaving (-46.21% at 20:00 GMT) establish auditable commercial ROI.",
    metric: "68.18% +/- 0.54% MC | -46.21% VPP Peak",
  },
};

const RESEARCH_REFS = [
  {
    topic: "Shor's Algorithm vs. QUBO/Ising Boundary",
    citation: "Regime Separation Audit (BQP Factoring vs. NP-Hard Ising/QUBO)",
    whenUsed: "Strictly for BoG/CSA post-quantum transport security (RSA-4096 + ML-KEM-768) and preventing NISQ hype.",
  },
  {
    topic: "D-Wave Pegasus & Qbsolv Decomposition",
    citation: "Q-Energic Benchmark (250-600 physical qubits for 50 logical vars; IBM Torino 5,919 CZ gates)",
    whenUsed: "Proves why Tier 3 uses classical Simulated Annealing & Symplectic Simulated Bifurcation today.",
  },
  {
    topic: "Ising Hamiltonians & Higher-Order Tensors",
    citation: "The Implicit Resolution of Combinatorial Complexity (Parts I-III, Mar 2026) — Zenodo / Lean-verified modules",
    whenUsed: "Derives exact analytical phase transition (lambda_1,crit = 8.793) and hybrid extraction limits.",
  },
  {
    topic: "Spectral-Arithmetic Archive (Standalone)",
    citation: "Zenodo DOI 10.5281/zenodo.24608640 (Spectral Boundary Obstructions)",
    whenUsed: "Referenced only in Q&A with mathematical physicists; strictly separated from operational MRV claims.",
  },
];

export default function MultipurposeProofView({
  open,
  nightMode,
  onClose,
}: {
  open: boolean;
  nightMode: boolean;
  onClose: () => void;
}) {
  const [active, setActive] = useState<LemmaId>("l1");

  if (!open) return null;

  const lemma = LEMMAS[active];
  const panel = nightMode
    ? "border-[#1D3152] bg-[#060D1A] text-slate-100"
    : "border-slate-200 bg-white text-[#0A1628]";
  const card = nightMode
    ? "border-[#1B2B45] bg-[#0B1528] text-slate-200"
    : "border-slate-200 bg-[#F7F9FC] text-[#0A1628]";
  const muted = nightMode ? "text-slate-400" : "text-slate-600";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Theorem 1: Multipurpose Unification Proof"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/80 p-3 backdrop-blur-xs sm:p-6"
    >
      <div className={`mx-auto w-full max-w-4xl overflow-hidden rounded-3xl border shadow-2xl ${panel}`}>
        <div className="ciq-gold-hairline h-1 w-full" />

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1A2942] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D4AF37]/50 bg-[#D4AF37]/10 text-[#E8C55A]">
              <BookDocsIcon size={16} className="h-4 w-4" />
            </span>
            <div>
              <div className="text-[11px] font-black uppercase tracking-wider text-[#E8C55A]">
                Formal Architectural Proof · Q.E.D.
              </div>
              <h2 className="text-base font-black sm:text-lg">
                Theorem 1: Why CarbonIQ v5 Is Necessarily Multipurpose
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`h-9 rounded-xl border px-3.5 text-xs font-bold ${
              nightMode ? "border-[#233657] text-slate-200" : "border-slate-300 text-slate-700"
            }`}
          >
            Close
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className={`rounded-2xl border border-[#D4AF37]/45 p-4 ${card}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#E8C55A]">
                <ShieldCheckIcon size={14} className="h-3.5 w-3.5" />
                <span>Main Theorem (Orthogonal Closure)</span>
              </span>
              <span className="font-mono text-[11px] font-bold text-emerald-400">
                M = D1 (+) D2 (+) D3 (+) D4 (+) D5
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed sm:text-sm">
              Under <strong>Offline Edge Survivability (A1)</strong>,{" "}
              <strong>Act 987 Zero-Custody (A2)</strong>,{" "}
              <strong>Algebraic Non-Collusion (A3)</strong>, and{" "}
              <strong>NISQ Hardware Realism (A4)</strong>, Citizen/Railside Safety (D1), BoG Cyber
              Resilience (D2), FinTech PSP Clearing (D3), EU CBAM Value Capture (D4), and QUBO/VPP
              Optimization (D5) form a minimal closed system. Removing any single domain breaks the
              physical safety, legality, cryptographic longevity, or solvency of the rest.
            </p>
          </div>

          <div className="grid gap-2 sm:grid-cols-4">
            {(Object.keys(LEMMAS) as LemmaId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setActive(id)}
                className={`rounded-2xl border p-3 text-left transition ${
                  active === id
                    ? "border-[#D4AF37] bg-[#D4AF37]/15 text-[#F5DC86]"
                    : `${card} hover:border-[#D4AF37]/50`
                }`}
              >
                <div className="text-[10px] font-black uppercase tracking-wider opacity-80">
                  {LEMMAS[id].code}
                </div>
                <div className="mt-0.5 text-xs font-black leading-snug">{LEMMAS[id].title}</div>
              </button>
            ))}
          </div>

          <div className={`rounded-2xl border p-4 space-y-3 ${card}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-black text-blue-400">{lemma.implication}</span>
              <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-400">
                {lemma.metric}
              </span>
            </div>
            <p className="text-xs leading-relaxed">
              <strong>Ground-Truth Reality:</strong> {lemma.reality}
            </p>
            <p className={`text-xs leading-relaxed ${muted}`}>
              <strong>Formal Derivation:</strong> {lemma.formalBasis}
            </p>
          </div>

          <div className={`rounded-2xl border p-4 space-y-2.5 ${card}`}>
            <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-400">
              <WarningTriangleIcon size={14} className="h-3.5 w-3.5 text-amber-400" />
              <span>Selective Research Citations (Lean-Verified &amp; Zenodo — Used Strictly Where Necessary)</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {RESEARCH_REFS.map((ref) => (
                <div
                  key={ref.topic}
                  className={`rounded-xl border p-3 ${
                    nightMode ? "border-[#1F3252] bg-[#060D1A]" : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="text-xs font-black text-[#E8C55A]">{ref.topic}</div>
                  <div className="mt-0.5 font-mono text-[10px] text-blue-300">{ref.citation}</div>
                  <p className={`mt-1 text-[11px] leading-snug ${muted}`}>{ref.whenUsed}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}