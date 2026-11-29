"use client";

import React, { useEffect, useState } from "react";

type UserRole = "COMMUTER" | "RESEARCHER" | "OPERATOR";

interface RoleGuide {
  id: UserRole;
  title: string;
  badge: string;
  summary: string;
  firstSteps: string[];
}

const STORAGE_KEY = "ciq_onboarding_seen_v1";
const ROLE_KEY = "ciq_onboarding_role_v1";

const ROLE_GUIDES: Record<UserRole, RoleGuide> = {
  COMMUTER: {
    id: "COMMUTER",
    title: "Commuter & Corridor User",
    badge: "Accra · Rail · UK · Flight",
    summary:
      "Track low-emission urban transit, compare Accra corridors, and keep separate emission lanes for rail, urban trips, and international flights.",
    firstSteps: [
      "Open the Cross-Corridor Switcher to toggle between Accra & Ghana Rail (GHS), UK Oyster (GBP), Flights, and EU corridors.",
      "Review local PM2.5 and post-Styrofoam zone indicators without sharing raw personal trip histories.",
      "Test offline resilience anytime: cached views and local queues continue working in Airplane Mode.",
    ],
  },
  RESEARCHER: {
    id: "RESEARCHER",
    title: "Researcher & Optimizer",
    badge: "QUBO · MCMC · Global Calc",
    summary:
      "Run exact 8-qubit Accra routing QUBO optimization, 30-qubit VPP annealing, chunked antithetic Monte Carlo runs, and downloadable exports.",
    firstSteps: [
      "Open the Quantum & Optimization Lab to inspect exact 2^8 = 256 Accra routing states and 30-qubit VPP annealing.",
      "Run chunked antithetic Welford Monte Carlo draws and export .json, .csv, .py, or OpenQASM 3.0 (.qasm) outputs.",
      "In Global Calc, log local researcher passes or unlock the Zenodo Riemann Hypothesis guide (record 24608640).",
    ],
  },
  OPERATOR: {
    id: "OPERATOR",
    title: "Collector, Hub & Regulator",
    badge: "Weighbridge · Provenance · MRV",
    summary:
      "Use two-stage Gate + Hub weighbridge records for secondary metals (EU CBAM pre-audit scope) and anonymized zone summaries.",
    firstSteps: [
      "Inspect the Two-Stage Verification Ledger for secondary iron, steel, and aluminium provenance records.",
      "Keep municipal packaging and ambient air telemetry strictly separated from EU CBAM metal streams.",
      "Open Features & Regulations (bottom-right) anytime to verify scope boundaries and zero-custody rules.",
    ],
  },
};

function safeReadStorage(key: string): string | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWriteStorage(key: string, value: string): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(key, value);
  } catch {
    // Fallback cleanly to in-memory state if WebView storage is restricted
  }
}

export default function NewUserOnboarding() {
  const [open, setOpen] = useState<boolean>(false);
  const [step, setStep] = useState<number>(0);
  const [role, setRole] = useState<UserRole>("RESEARCHER");
  const [hydrated, setHydrated] = useState<boolean>(false);

  useEffect(() => {
    const savedRole = safeReadStorage(ROLE_KEY);
    if (savedRole === "COMMUTER" || savedRole === "RESEARCHER" || savedRole === "OPERATOR") {
      setRole(savedRole);
    }
    const alreadySeen = safeReadStorage(STORAGE_KEY);
    if (!alreadySeen) {
      setOpen(true);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        safeWriteStorage(STORAGE_KEY, "1");
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleSelectRole = (nextRole: UserRole) => {
    setRole(nextRole);
    safeWriteStorage(ROLE_KEY, nextRole);
  };

  const handleFinish = () => {
    safeWriteStorage(STORAGE_KEY, "1");
    safeWriteStorage(ROLE_KEY, role);
    setOpen(false);
    setStep(0);
  };

  const activeGuide = ROLE_GUIDES[role];
  const totalSteps = 4;

  return (
    <>
      {/* Bottom-left launcher (placed opposite the bottom-right Features & Regulations button) */}
      <button
        type="button"
        onClick={() => {
          setStep(0);
          setOpen(true);
        }}
        className="fixed bottom-5 left-5 z-40 flex min-h-[44px] items-center gap-2 rounded-full border-2 border-[#FFCC00] bg-[#001F5C] px-4 py-2.5 text-xs font-semibold text-white shadow-lg hover:bg-[#003399]"
        aria-label="Open New User Onboarding Guide"
      >
        <span className="text-[#FFCC00]" aria-hidden="true">
          ★
        </span>
        <span>New User Guide</span>
      </button>

      {hydrated && open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#091326]/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ciq-onboarding-title"
          onClick={handleFinish}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-xl border border-[#FFCC00]/70 bg-white text-[#0B1B36] shadow-2xl dark:bg-[#091326] dark:text-[#EAF1FB]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="ciq-eu-banner flex items-start justify-between gap-3 px-5 py-4">
              <div>
                <span className="ciq-eu-pill">
                  ★ Welcome to CarbonIQ · Step {step + 1} of {totalSteps}
                </span>
                <h2
                  id="ciq-onboarding-title"
                  className="mt-1.5 text-base font-semibold text-white"
                >
                  New User Quick-Start Onboarding
                </h2>
              </div>
              <button
                type="button"
                onClick={handleFinish}
                aria-label="Skip and close onboarding"
                className="min-h-[38px] rounded-md border border-[#FFCC00]/70 bg-[#001F5C] px-3 py-1.5 text-xs font-semibold text-[#FFCC00] hover:bg-[#0044B8] hover:text-white"
              >
                Skip ✕
              </button>
            </div>

            {/* Step progress bar */}
            <div className="grid grid-cols-4 gap-1 bg-[#E6EEF9] px-5 py-2 dark:bg-[#0F1F3D]">
              {[0, 1, 2, 3].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStep(idx)}
                  aria-label={`Go to onboarding step ${idx + 1}`}
                  className={
                    idx <= step
                      ? "h-2 rounded-full bg-[#003399] dark:bg-[#FFCC00]"
                      : "h-2 rounded-full bg-[#C5D5EC] dark:bg-[#24437A]"
                  }
                />
              ))}
            </div>

            {/* Body */}
            <div className="max-h-[calc(90vh-190px)] overflow-y-auto p-5">
              {step === 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-[#003399] dark:text-[#FFCC00]">
                    1. Choose Your Starting Role
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#475A78] dark:text-[#C5D5EC]">
                    Select how you plan to use CarbonIQ today. You can explore every module
                    regardless of your choice and reopen this guide anytime.
                  </p>
                  <div className="mt-3.5 grid gap-3">
                    {(Object.keys(ROLE_GUIDES) as UserRole[]).map((roleKey) => {
                      const item = ROLE_GUIDES[roleKey];
                      const selected = role === roleKey;
                      return (
                        <button
                          key={roleKey}
                          type="button"
                          onClick={() => handleSelectRole(roleKey)}
                          className={
                            selected
                              ? "rounded-lg border-2 border-[#003399] bg-[#E6EEF9] p-3.5 text-left dark:border-[#FFCC00] dark:bg-[#13264B]"
                              : "rounded-lg border border-[#C5D5EC] bg-[#F2F6FC] p-3.5 text-left hover:bg-[#E6EEF9] dark:border-[#24437A] dark:bg-[#0F1F3D] dark:hover:bg-[#172C54]"
                          }
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[#003399] dark:text-white">
                              {item.title}
                            </span>
                            <span className="rounded-full bg-[#003399] px-2.5 py-0.5 text-[11px] font-semibold text-[#FFCC00]">
                              {item.badge}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#475A78] dark:text-[#C5D5EC]">
                            {item.summary}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div>
                  <h3 className="text-sm font-semibold text-[#003399] dark:text-[#FFCC00]">
                    2. Offline-First &amp; Zero-Custody by Design
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#475A78] dark:text-[#C5D5EC]">
                    CarbonIQ runs as a static PWA and Android bundle built to survive spotty mobile
                    connections without risking personal credentials.
                  </p>
                  <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-[#C5D5EC] bg-[#F2F6FC] p-3.5 dark:border-[#24437A] dark:bg-[#0F1F3D]">
                      <div className="text-xs font-semibold text-[#003399] dark:text-[#FFCC00]">
                        Offline PWA &amp; Deterministic Sync
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#0B1B36] dark:text-[#DCE7FA]">
                        A same-origin Service Worker caches core assets for Airplane Mode, while
                        deterministic <code>event_uuid</code> IDs prevent duplicate ledger entries
                        after reconnect.
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#C5D5EC] bg-[#F2F6FC] p-3.5 dark:border-[#24437A] dark:bg-[#0F1F3D]">
                      <div className="text-xs font-semibold text-[#003399] dark:text-[#FFCC00]">
                        Hybrid Post-Quantum Protection
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#0B1B36] dark:text-[#DCE7FA]">
                        Payout envelopes use Web Crypto RSA-2048 OAEP + ML-KEM-768 + AES-256-GCM.
                        Private decryption keys never live in browser code or Git.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h3 className="text-sm font-semibold text-[#003399] dark:text-[#FFCC00]">
                    3. Honest Payment &amp; Compute Boundaries
                  </h3>
                  <div className="mt-3 space-y-3">
                    <div className="rounded-lg border border-[#C5D5EC] bg-[#F2F6FC] p-3.5 dark:border-[#24437A] dark:bg-[#0F1F3D]">
                      <div className="text-xs font-semibold text-[#003399] dark:text-[#FFCC00]">
                        MTN MoMo (*170#) &amp; Bank Transfer (GHS)
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#0B1B36] dark:text-[#DCE7FA]">
                        Organization MoMo payee is <strong>MARZUQ YUSSIF ETSIE ADAM</strong> (
                        <code>0597212322</code> · MTN MoMo Ghana). Never type wallet PINs, banking
                        credentials, or card numbers into web forms. Static builds cannot check live
                        wallet balances, so local passes stay explicitly marked{" "}
                        <code>LOCAL_UNVERIFIED_FULFILLED</code> until a backend webhook verifies
                        settlement.
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#C5D5EC] bg-[#F2F6FC] p-3.5 dark:border-[#24437A] dark:bg-[#0F1F3D]">
                      <div className="text-xs font-semibold text-[#003399] dark:text-[#FFCC00]">
                        Compute Realism
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#0B1B36] dark:text-[#DCE7FA]">
                        Accra routing runs an exact 2^8 = 256 statevector evaluation in the browser.
                        Larger 30-qubit VPP, 10k-1M unit global optimization, and chunked antithetic
                        Monte Carlo runs use classical annealing, MCMC, and variational solvers
                        rather than live quantum hardware.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <h3 className="text-sm font-semibold text-[#003399] dark:text-[#FFCC00]">
                    4. Your Quick-Start Checklist — {activeGuide.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#475A78] dark:text-[#C5D5EC]">
                    {activeGuide.summary}
                  </p>
                  <ol className="mt-3.5 space-y-2.5 text-xs text-[#0B1B36] dark:text-[#EAF1FB]">
                    {activeGuide.firstSteps.map((item, idx) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 rounded-lg border border-[#C5D5EC] bg-[#F2F6FC] p-3 dark:border-[#24437A] dark:bg-[#0F1F3D]"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#003399] text-[11px] font-bold text-[#FFCC00]">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>

            {/* Footer navigation */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#C5D5EC] bg-[#F2F6FC] px-5 py-3.5 dark:border-[#1E3A6E] dark:bg-[#0F1F3D]">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="min-h-[40px] rounded-md border border-[#C5D5EC] bg-white px-3.5 py-2 text-xs font-semibold text-[#003399] hover:bg-[#E6EEF9] disabled:opacity-40 dark:border-[#24437A] dark:bg-[#091326] dark:text-[#DCE7FA]"
              >
                ← Back
              </button>

              <div className="flex items-center gap-2">
                {step < totalSteps - 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
                    className="min-h-[40px] rounded-md bg-[#003399] px-4 py-2 text-xs font-semibold text-[#FFCC00] ring-1 ring-[#FFCC00] hover:bg-[#0044B8]"
                  >
                    Next Step →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinish}
                    className="min-h-[40px] rounded-md bg-[#003399] px-4 py-2 text-xs font-semibold text-[#FFCC00] ring-1 ring-[#FFCC00] hover:bg-[#0044B8]"
                  >
                    Start Using CarbonIQ ✓
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}