"use client";

import React, { useEffect, useState } from "react";
import { ActionIcon } from "@/components/ActionIcons";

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
    <section className="ciq-card">
      <div className="ciq-header">
        <div className="ciq-header-row">
          <div>
            <div className="ciq-pills-row">
              <span className="ciq-pill-gold">★ EU CBAM &amp; DPP Data Provenance</span>
              <span className="ciq-pill-glass">Simulated Demo Ledger</span>
            </div>
            <h2 className="ciq-title">Chain-of-Custody &amp; Two-Stage Verification Ledger</h2>
            <p className="ciq-subtitle">
              Separates EU CBAM secondary metals (iron, steel, aluminium) from non-CBAM local packaging &amp; air telemetry without replacing accredited EU verifiers.
            </p>
          </div>
          <div className="ciq-stat-box">
            <div className="ciq-stat-label">Two-Stage Locks Active</div>
            <div className="ciq-stat-value">
              {lockedCount} / {batches.length} batches
            </div>
          </div>
        </div>
      </div>

      <div className="ciq-body">
        <div className="ciq-tabs" role="tablist" aria-label="Stream Scope Filter">
          {(["ALL", "CBAM", "LOCAL"] as const).map((tab) => {
            const active = selectedScope === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedScope(tab)}
                className={active ? "ciq-tab ciq-tab-active" : "ciq-tab"}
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

        <div className="ciq-grid-3">
          {filtered.map((batch) => {
            const isCbam = batch.scopeTag === "EU CBAM Metal Scope";
            const isLocked = batch.gateVerified && batch.hubWeighbridgeVerified;
            return (
              <article
                key={batch.batchId}
                className={isCbam ? "ciq-tile ciq-tile-cbam" : "ciq-tile"}
              >
                <div>
                  <div className="ciq-batch-top">
                    <span className="ciq-mono-id">{batch.batchId}</span>
                    <span className={isLocked ? "ciq-badge-locked" : "ciq-badge-pending"}>
                      {isLocked ? "Gate + Hub Locked" : "Awaiting Hub Lock"}
                    </span>
                  </div>
                  <h3 className="ciq-batch-title">{batch.materialStream}</h3>
                  <div className="ciq-value-sub">{batch.scopeTag}</div>
                  <div className="ciq-mass">{batch.massKg.toFixed(1)} kg</div>
                  <p className="ciq-note" style={{ marginTop: 4 }}>{batch.verifierStatus}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleWeighbridge(batch.batchId)}
                  className="ciq-btn-primary"
                >
                  {batch.hubWeighbridgeVerified
                    ? (<><ActionIcon name="UNLOCK" /> Reset Hub Weighbridge Lock</>)
                    : (<><ActionIcon name="LOCK" /> Confirm Hub Weighbridge Lock</>)}
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
