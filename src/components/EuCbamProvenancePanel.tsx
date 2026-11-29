"use client";

import React, { useEffect, useState } from "react";

interface ChainBatch {
  batchId: string;
  materialStream: "Secondary Aluminium Scrap" | "Recycled Steel Billet" | "Campus Packaging & Air (Non-CBAM)";
  scopeTag: "EU CBAM Metal Scope" | "Ghana Local / Non-CBAM";
  massKg: number;
  gateVerified: boolean;
  hubWeighbridgeVerified: boolean;
  verifierStatus: "Ready for Accredited Verifier Review" | "Local Civic / Non-CBAM Stream";
}

const STORAGE_KEY = "carboniq_eu_cbam_batches_v1";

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

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setBatches(JSON.parse(saved));
    } catch {
      // Ignore storage errors in restricted WebViews
    }
  }, []);

  const toggleWeighbridge = (batchId: string) => {
    setBatches((prev) => {
      const next = prev.map((b) =>
        b.batchId === batchId
          ? { ...b, hubWeighbridgeVerified: !b.hubWeighbridgeVerified }
          : b
      );
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const filtered = batches.filter((b) => {
    if (selectedScope === "CBAM") return b.scopeTag === "EU CBAM Metal Scope";
    if (selectedScope === "LOCAL") return b.scopeTag === "Ghana Local / Non-CBAM";
    return true;
  });

  const lockedCount = batches.filter((b) => b.gateVerified && b.hubWeighbridgeVerified).length;

  return (
    <section className="overflow-hidden rounded-xl border border-[#B8CBE8] bg-white text-[#122621] dark:border-[#1E3A6E] dark:bg-[#0D1626] dark:text-[#EAF1FB]">
      <div className="ciq-eu-banner p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="ciq-eu-pill">★ EU CBAM &amp; DPP Data Provenance</span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white">
                Simulated Demo Ledger
              </span>
            </div>
            <h2 className="mt-2.5 text-lg font-semibold text-white">
              Chain-of-Custody &amp; Two-Stage Verification Ledger
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-[#DCE7FA]">
              Separates EU CBAM secondary metals (iron, steel, aluminium) in Reflex Blue from non-CBAM
              Ghana packaging &amp; air telemetry in Deep Forest. Structured records support reviewers
              without replacing accredited EU verifiers.
            </p>
          </div>
          <div className="rounded-lg border border-[#FFCC00]/60 bg-[#002673]/80 px-3.5 py-2 text-right ciq-tabular">
            <div className="text-xs font-medium text-[#DCE7FA]">Two-Stage Locks Active</div>
            <div className="text-base font-semibold text-[#FFCC00]">
              {lockedCount} / {batches.length} batches
            </div>
          </div>
        </div>
      </div>

      <div className="p-5">
        <div className="flex flex-wrap gap-2">
          {(["ALL", "CBAM", "LOCAL"] as const).map((tab) => {
            const active = selectedScope === tab;
            const activeClass =
              tab === "LOCAL"
                ? "rounded-md bg-[#193B33] px-3 py-1.5 text-xs font-semibold text-white"
                : "rounded-md bg-[#003399] px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-[#FFCC00]";
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setSelectedScope(tab)}
                className={
                  active
                    ? activeClass
                    : "rounded-md border border-[#B8CBE8] bg-[#EEF3FA] px-3 py-1.5 text-xs font-medium text-[#002673] hover:bg-[#DCE7FA] dark:border-[#24437A] dark:bg-[#13223B] dark:text-[#DCE7FA] dark:hover:bg-[#1B2F52]"
                }
              >
                {tab === "ALL"
                  ? "All Streams"
                  : tab === "CBAM"
                  ? "★ EU CBAM Metals Only"
                  : "Ghana Local / Non-CBAM"}
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {filtered.map((batch) => {
            const isCbam = batch.scopeTag === "EU CBAM Metal Scope";
            const isLocked = batch.gateVerified && batch.hubWeighbridgeVerified;
            return (
              <article
                key={batch.batchId}
                className={
                  isCbam
                    ? "flex flex-col justify-between gap-3 rounded-lg border border-[#B8CBE8] bg-[#EEF3FA] p-4 dark:border-[#264785] dark:bg-[#11203B]"
                    : "flex flex-col justify-between gap-3 rounded-lg border border-[#D6E3DC] bg-[#F4F7F5] p-4 dark:border-[#254A3E] dark:bg-[#102620]"
                }
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={
                        isCbam
                          ? "font-mono text-xs font-semibold text-[#003399] dark:text-[#FFCC00] ciq-tabular"
                          : "font-mono text-xs font-semibold text-[#193B33] dark:text-[#AEEDCB] ciq-tabular"
                      }
                    >
                      {batch.batchId}
                    </span>
                    <span
                      className={
                        isLocked
                          ? isCbam
                            ? "rounded bg-[#003399] px-2 py-0.5 text-[11px] font-semibold text-[#FFCC00]"
                            : "rounded bg-[#AEEDCB] px-2 py-0.5 text-[11px] font-semibold text-[#193B33]"
                          : "rounded bg-[#FFF4E5] px-2 py-0.5 text-[11px] font-semibold text-[#9A5B08] dark:bg-[#3A280A] dark:text-[#F6C473]"
                      }
                    >
                      {isLocked ? "Gate + Hub Locked" : "Awaiting Hub Lock"}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-[#122621] dark:text-white">
                    {batch.materialStream}
                  </h3>
                  <p
                    className={
                      isCbam
                        ? "mt-1 text-xs font-medium text-[#003399] dark:text-[#9FC1FF]"
                        : "mt-1 text-xs font-medium text-[#306D52] dark:text-[#AEEDCB]"
                    }
                  >
                    {batch.scopeTag}
                  </p>
                  <div className="mt-3 text-sm font-semibold text-[#122621] dark:text-white ciq-tabular">
                    {batch.massKg.toFixed(1)} kg
                  </div>
                  <p className="mt-1 text-[11px] text-[#4A635C] dark:text-[#A9BCD6]">
                    {batch.verifierStatus}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleWeighbridge(batch.batchId)}
                  className={
                    isCbam
                      ? "w-full rounded-md bg-[#003399] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#002673] dark:bg-[#1752C8] dark:hover:bg-[#003399]"
                      : "w-full rounded-md bg-[#306D52] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#193B33]"
                  }
                >
                  {batch.hubWeighbridgeVerified
                    ? "Reset Hub Weighbridge Lock"
                    : "Confirm Hub Weighbridge Lock"}
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
