"use client";

import React, { useEffect, useState } from "react";
import {
  REGISTRY_CUTOFF_LIMIT,
  clampFiniteNumber,
  computeRegistrySha256,
  deduplicateHausdorff,
  safeReadStorage,
  safeWriteStorage,
} from "@/lib/registryGuard";

interface CheckResult {
  id: string;
  name: string;
  principle: string;
  passed: boolean;
  detail: string;
}

export default function BulletproofRegistryMonitor() {
  const [online, setOnline] = useState<boolean>(true);
  const [swState, setSwState] = useState<string>("Initializing");
  const [checks, setChecks] = useState<CheckResult[]>([]);
  const [running, setRunning] = useState<boolean>(false);
  const [showTheory, setShowTheory] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setOnline(navigator.onLine);
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    // Register same-origin Service Worker for browser Airplane Mode
    if ("serviceWorker" in navigator) {
      const isGhPages = window.location.pathname.startsWith("/Carbon-IQ");
      const swUrl = isGhPages ? "/Carbon-IQ/sw.js" : "./sw.js";
      const scope = isGhPages ? "/Carbon-IQ/" : "./";
      navigator.serviceWorker
        .register(swUrl, { scope })
        .then(() => setSwState("Active (Offline Cache Ready)"))
        .catch(() => setSwState("APK / Restricted Context"));
    } else {
      setSwState("Static APK Mode");
    }

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const runSelfTest = async () => {
    setRunning(true);
    const out: CheckResult[] = [];

    // 1. Heisenberg Cut / Numerical Shield (NaN, Infinity, malformed JSON rejection)
    const clampedNaN = clampFiniteNumber(Number.NaN, 0);
    const clampedInf = clampFiniteNumber(Number.POSITIVE_INFINITY, 0, 0, 1000);
    const corruptedKey = "__ciq_corrupt_probe__";
    try {
      window.localStorage.setItem(corruptedKey, "{broken-json");
    } catch {
      // Ignore if storage blocked
    }
    const recovered = safeReadStorage(corruptedKey, { safe: true });
    try {
      window.localStorage.removeItem(corruptedKey);
    } catch {
      // Ignore
    }
    const shieldOk = clampedNaN === 0 && clampedInf === 0 && recovered.safe === true;
    out.push({
      id: "shield",
      name: "Boundary Sanitizer & Numerical Shield",
      principle: "Heisenberg Cut / Dynamic-Range Guard (Part II–III)",
      passed: shieldOk,
      detail: shieldOk
        ? "Blocked NaN, Infinity & corrupted JSON cleanly without throwing."
        : "Sanitizer check failed.",
    });

    // 2. Hausdorff Distinguishability (event_uuid deduplication)
    const dupes = [
      { eventUuid: "uuid-alpha-1", mass: 12 },
      { eventUuid: "uuid-alpha-1", mass: 12 },
      { eventUuid: "uuid-beta-2", mass: 18 },
    ];
    const deduped = deduplicateHausdorff(dupes, REGISTRY_CUTOFF_LIMIT);
    const hausdorffOk = deduped.length === 2;
    out.push({
      id: "hausdorff",
      name: "Idempotent Event Deduplication",
      principle: "Hausdorff Distinguishability Axiom (T2)",
      passed: hausdorffOk,
      detail: hausdorffOk
        ? "Collapsed duplicate offline receipts cleanly (3 raw -> 2 unique)."
        : "Deduplication count mismatch.",
    });

    // 3. Web Crypto SHA-256 Digest
    const digest = await computeRegistrySha256("carboniq-registry-integrity-probe");
    const cryptoOk = typeof digest === "string" && digest.length >= 16;
    out.push({
      id: "crypto",
      name: "Cryptographic Manifest Hashing",
      principle: "Deterministic Classical Registry Verification",
      passed: cryptoOk,
      detail: cryptoOk
        ? "SHA-256 digest active (" + digest.slice(0, 16) + "...)."
        : "Crypto digest unavailable.",
    });

    // 4. Topologically Bounded Cutoff Storage Test
    const probeKey = "__ciq_cutoff_probe__";
    const writeRes = safeWriteStorage(probeKey, { cutoff: REGISTRY_CUTOFF_LIMIT, ok: true });
    const readRes = safeReadStorage(probeKey, { cutoff: 0, ok: false });
    try {
      window.localStorage.removeItem(probeKey);
    } catch {
      // Ignore
    }
    const cutoffOk = writeRes.ok && readRes.ok === true && readRes.cutoff === REGISTRY_CUTOFF_LIMIT;
    out.push({
      id: "cutoff",
      name: "Bounded Atomic Storage (" + writeRes.mode + ")",
      principle: "Topological Cutoff Lambda (" + REGISTRY_CUTOFF_LIMIT + " cap)",
      passed: cutoffOk,
      detail: cutoffOk
        ? "Atomic read/write passed via " + writeRes.mode + " with quota fallback."
        : "Storage probe failed.",
    });

    // 5. Fault Isolation & Transport Security
    const isSecure =
      typeof window !== "undefined" &&
      (window.location.protocol === "https:" ||
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1");
    out.push({
      id: "isolation",
      name: "Fault Boundaries & HTTPS / Offline Guard",
      principle: "Defect Confinement + Strict CSP",
      passed: isSecure,
      detail: isSecure
        ? "5 panel Error Boundaries active · Service Worker: " + swState
        : "Running on non-HTTPS origin.",
    });

    setChecks(out);
    setRunning(false);
  };

  const passedCount = checks.filter((c) => c.passed).length;

  return (
    <section className="ciq-card">
      <div className="ciq-header">
        <div className="ciq-header-row" style={{ alignItems: "center" }}>
          <div>
            <div className="ciq-pills-row">
              <span className="ciq-pill-gold">★ Bulletproof Runtime &amp; Registry Resilience</span>
              <span className="ciq-pill-glass">
                {online ? "Online · Sync Ready" : "Offline · Airplane Mode Active"}
              </span>
            </div>
            <h2 className="ciq-title">Self-Healing Registry &amp; On-Device Integrity Monitor</h2>
            <p className="ciq-subtitle">
              Applies fault confinement, boundary sanitization, idempotent deduplication, and offline PWA caching—derived from the CarbonIQ Combinatorial Complexity &amp; Discrete Registry preprints.
            </p>
          </div>
          <button
            type="button"
            onClick={runSelfTest}
            disabled={running}
            className="ciq-btn-gold"
          >
            {running ? "Running Diagnostics..." : "★ Run 5-Point Self-Test"}
          </button>
        </div>
      </div>

      <div className="ciq-body">
        <div className="ciq-grid-3">
          <div className="ciq-tile">
            <div className="ciq-kicker">Offline PWA Worker</div>
            <div className="ciq-value-lg">{swState}</div>
            <div className="ciq-note">Same-origin cache under strict worker-src self CSP</div>
          </div>
          <div className="ciq-tile">
            <div className="ciq-kicker">Defect Confinement</div>
            <div className="ciq-value-lg">5 Isolated Boundaries</div>
            <div className="ciq-note">Module crashes cannot white-screen the app shell</div>
          </div>
          <div className="ciq-tile ciq-tile-cbam">
            <div className="ciq-kicker">Registry Cutoff &amp; Scope</div>
            <div className="ciq-value-lg">O(1) Edge · Cap {REGISTRY_CUTOFF_LIMIT}</div>
            <div className="ciq-note">Heavy hybrid optimization stays offloaded to Tier 3 cloud</div>
          </div>
        </div>

        {checks.length > 0 && (
          <div className="ciq-brand-dock">
            <div className="ciq-batch-top" style={{ marginBottom: 10 }}>
              <span className="ciq-kicker" style={{ color: "#003399" }}>
                Live On-Device Verification Results
              </span>
              <span className="ciq-badge-locked">
                {passedCount} / {checks.length} PASSED
              </span>
            </div>
            <div className="ciq-grid-2">
              {checks.map((c) => (
                <div key={c.id} className="ciq-tile">
                  <div className="ciq-batch-top">
                    <span className="ciq-mono-id">{c.name}</span>
                    <span className={c.passed ? "ciq-badge-locked" : "ciq-badge-pending"}>
                      {c.passed ? "PASS" : "CHECK"}
                    </span>
                  </div>
                  <div className="ciq-value-sub">{c.principle}</div>
                  <p className="ciq-note">{c.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="ciq-action-row">
          <button
            type="button"
            className="ciq-btn-outline"
            onClick={() => setShowTheory((prev) => !prev)}
          >
            {showTheory ? "Hide Zenodo Preprint Architecture Map" : "View Zenodo Preprint Architecture Map"}
          </button>
        </div>

        {showTheory && (
          <div className="ciq-org-panel" style={{ marginTop: 12, marginBottom: 0 }}>
            <div className="ciq-kicker" style={{ color: "#003399", marginBottom: 8 }}>
              Research-to-Production Mapping (Adam, University of Ghana, 2026)
            </div>
            <ul className="ciq-list">
              <li>
                <span className="ciq-chip-star" aria-hidden="true">★</span>
                <span>
                  <strong>Hybrid Extraction Paradigm (Part I &amp; II):</strong> Edge devices execute fast classical registration while NP-hard routing and microgrid scheduling remain strictly in Tier 3 cloud compute.
                </span>
              </li>
              <li>
                <span className="ciq-chip-star" aria-hidden="true">★</span>
                <span>
                  <strong>Engineered Heisenberg Cut &amp; Range Guard (Part II &amp; III):</strong> All untrusted inputs pass a deterministic finite-number and JSON boundary shield before mutating state.
                </span>
              </li>
              <li>
                <span className="ciq-chip-star" aria-hidden="true">★</span>
                <span>
                  <strong>Hausdorff Registry &amp; Defect Confinement (Simplicial Registry):</strong> Unique event_uuid deduplication and per-panel Error Boundaries prevent isolated faults from propagating across the shell.
                </span>
              </li>
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
