"use client";

import React, { useState } from "react";

interface ChainBatch {
  batchId: string;
  materialStream: "Secondary Aluminium Scrap" | "Recycled Steel Billet" | "Campus Packaging & Air (Non-CBAM)";
  scopeTag: "EU CBAM Metal Scope" | "Ghana Local / Non-CBAM";
  massKg: number;
  gateVerified: boolean;
  hubWeighbridgeVerified: boolean;
  verifierStatus: "Ready for Accredited Verifier Review" | "Local Civic / Non-CBAM Stream";
}

const INITIAL_BATCHES: ChainBatch[] = [
  {
    batchId: "CIQ-ACC-AL-0842",
    materialStream: "Secondary Aluminium Scrap",
    scopeTag: "EU CBAM Metal Scope",
    massKg: 1420.5,
    gateVerified: true,
    hubWeighbridgeVerified: true,
    verifierStatus: "Ready for Accredited Verifier Review",
  },
  {
    batchId: "CIQ-ACC-ST-0319",
    materialStream: "Recycled Steel Billet",
    scopeTag: "EU CBAM Metal Scope",
    massKg: 2850.0,
    gateVerified: true,
    hubWeighbridgeVerified: false,
    verifierStatus: "Ready for Accredited Verifier Review",
  },
  {
    batchId: "CIQ-UGL-PKG-0114",
    materialStream: "Campus Packaging & Air (Non-CBAM)",
    scopeTag: "Ghana Local / Non-CBAM",
    massKg: 194.2,
    gateVerified: true,
    hubWeighbridgeVerified: true,
    verifierStatus: "Local Civic / Non-CBAM Stream",
  },
];

export default function EuCbamProvenancePanel() {
  const [batches, setBatches] = useState<ChainBatch[]>(INITIAL_BATCHES);
  const [selectedScope, setSelectedScope] = useState<"ALL" | "CBAM" | "LOCAL">("ALL");

  const toggleWeighbridge = (batchId: string) => {
    setBatches((prev) =>
      prev.map((b) =>
        b.batchId === batchId
          ? { ...b, hubWeighbridgeVerified: !b.hubWeighbridgeVerified }
          : b
      )
    );
  };

  const filtered = batches.filter((b) => {
    if (selectedScope === "CBAM") return b.scopeTag === "EU CBAM Metal Scope";
    if (selectedScope === "LOCAL") return b.scopeTag === "Ghana Local / Non-CBAM";
    return true;
  });

  const lockedCount = batches.filter((b) => b.gateVerified && b.hubWeighbridgeVerified).length;

  return (
    <section className="ciq-nordic-card p-5 text-[#122621]">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D6E3DC] pb-4">
        <div>
          <span className="ciq-badge-scope">Nordic Civic Precision · EU CBAM &amp; DPP Data Provenance</span>
          <h2 className="mt-2 text-lg font-semibold text-[#193B33]">
            Chain-of-Custody &amp; Two-Stage Verification Ledger
          </h2>
          <p className="mt-1 text-sm text-[#4A635C]">
            Separates secondary metals (iron, steel, aluminium) from non-CBAM local packaging &amp; air telemetry.
            Structured provenance supports downstream reviewers without replacing accredited EU CBAM verifiers.
          </p>
        </div>
        <div className="rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] px-3.5 py-2 text-right ciq-tabular">
          <div className="text-xs font-medium text-[#4A635C]">Two-Stage Locks Active</div>
          <div className="text-base font-semibold text-[#193B33]">
            {lockedCount} / {batches.length} batches
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {(["ALL", "CBAM", "LOCAL"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setSelectedScope(tab)}
            className={
              selectedScope === tab
                ? "rounded-md bg-[#193B33] px-3 py-1.5 text-xs font-medium text-white"
                : "rounded-md border border-[#D6E3DC] bg-white px-3 py-1.5 text-xs font-medium text-[#122621] hover:bg-[#F4F7F5]"
            }
          >
            {tab === "ALL"
              ? "All Streams"
              : tab === "CBAM"
              ? "CBAM Metals Only"
              : "Ghana Local / Non-CBAM"}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {filtered.map((batch) => {
          const isLocked = batch.gateVerified && batch.hubWeighbridgeVerified;
          return (
            <article
              key={batch.batchId}
              className="rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#193B33] ciq-tabular">
                    {batch.batchId}
                  </span>
                  <span
                    className={
                      isLocked
                        ? "rounded bg-[#AEEDCB] px-2 py-0.5 text-[11px] font-semibold text-[#193B33]"
                        : "rounded bg-[#FFF4E5] px-2 py-0.5 text-[11px] font-semibold text-[#9A5B08]"
                    }
                  >
                    {isLocked ? "Gate + Hub Locked" : "Awaiting Hub Lock"}
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-semibold text-[#122621]">{batch.materialStream}</h3>
                <p className="mt-1 text-xs text-[#4A635C]">{batch.scopeTag}</p>
                <div className="mt-3 text-sm font-semibold text-[#193B33] ciq-tabular">
                  {batch.massKg.toFixed(1)} kg
                </div>
                <p className="mt-1 text-[11px] text-[#4A635C]">{batch.verifierStatus}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleWeighbridge(batch.batchId)}
                className="w-full rounded-md bg-[#306D52] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#193B33]"
              >
                {batch.hubWeighbridgeVerified ? "Reset Hub Weighbridge Lock" : "Confirm Hub Weighbridge Lock"}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
