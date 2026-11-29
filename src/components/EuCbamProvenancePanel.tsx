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
      // Ignore storage restrictions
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
        // Ignore storage restrictions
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
    <section className="overflow-hidden rounded-xl border border-[#C5D5EC] bg-white text-[#0B1B36] dark:border-[#1E3A6E] dark:bg-[#091326] dark:text-[#EAF1FB]">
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
              Separates EU CBAM secondary metals (iron, steel, aluminium) from non-CBAM local packaging
              &amp; air telemetry. Structured records support downstream reviewers without replacing
              accredited EU verifiers.
            </p>
          </div>
          <div className="rounded-lg border border-[#FFCC00]/70 bg-[#001F5C]/85 px-3.5 py-2 text-right ciq-tabular">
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
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setSelectedScope(tab)}
                className={
                  active
                    ? "rounded-md bg-[#003399] px-3 py-1.5 text-xs font-semibold text-[#FFCC00] ring-1 ring-[#FFCC00]"
                    : "rounded-md border border-[#C5D5EC] bg-[#F2F6FC] px-3 py-1.5 text-xs font-medium text-[#003399] hover:bg-[#E6EEF9] dark:border-[#24437A] dark:bg-[#10203E] dark:text-[#DCE7FA] dark:hover:bg-[#172C54]"
                }
              >
                {tab === "ALL"
                  ? "All Streams"
                  : tab === "CBAM"
                  ? "★ EU CBAM Metals Only"
                  : "Local / Non-CBAM Stream"}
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
                    ? "flex flex-col justify-between gap-3 rounded-lg border border-[#B8CBE8] bg-[#E6EEF9] p-4 dark:border-[#274A8A] dark:bg-[#0F1F3D]"
                    : "flex flex-col justify-between gap-3 rounded-lg border border-[#C5D5EC] bg-[#F2F6FC] p-4 dark:border-[#1E3A6E] dark:bg-[#0D1A33]"
                }
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#003399] dark:text-[#FFCC00] ciq-tabular">
                      {batch.batchId}
                    </span>
                    <span
                      className={
                        isLocked
                          ? "rounded bg-[#003399] px-2 py-0.5 text-[11px] font-semibold text-[#FFCC00]"
                          : "rounded bg-[#FFF4D6] px-2 py-0.5 text-[11px] font-semibold text-[#8A5A00] dark:bg-[#3A2B0A] dark:text-[#FFCC00]"
                      }
                    >
                      {isLocked ? "Gate + Hub Locked" : "Awaiting Hub Lock"}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-[#0B1B36] dark:text-white">
                    {batch.materialStream}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#0044B8] dark:text-[#9FC1FF]">
                    {batch.scopeTag}
                  </p>
                  <div className="mt-3 text-sm font-semibold text-[#003399] dark:text-white ciq-tabular">
                    {batch.massKg.toFixed(1)} kg
                  </div>
                  <p className="mt-1 text-[11px] text-[#475A78] dark:text-[#A9BCD6]">
                    {batch.verifierStatus}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleWeighbridge(batch.batchId)}
                  className={
                    isCbam
                      ? "w-full rounded-md bg-[#003399] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#001F5C] dark:bg-[#0044B8] dark:hover:bg-[#003399]"
                      : "w-full rounded-md bg-[#1E3A6E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#003399]"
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
