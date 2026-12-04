"use client";

import React, { useEffect, useMemo, useState } from "react";

export type UserRole =
  | "COMMUTER"
  | "RESEARCHER"
  | "OPERATOR"
  | "EXPORTER"
  | "REGULATOR";

export type NeedId =
  | "corridors"
  | "sos_offline"
  | "qubo_mcmc"
  | "zenodo_tokens"
  | "weighbridge_mrv"
  | "vpp_solar"
  | "cbam_provenance"
  | "act987_pqc";

interface NeedOption {
  id: NeedId;
  label: string;
  detail: string;
  actionStep: string;
}

interface RoleProfile {
  id: UserRole;
  title: string;
  shortLabel: string;
  badge: string;
  summary: string;
  recommendedNeeds: NeedId[];
  defaultSteps: string[];
}

const SEEN_KEY = "ciq_onboarding_seen_v2";
const ROLE_KEY = "ciq_onboarding_role_v2";
const LEGACY_ROLE_KEY = "ciq_onboarding_role_v1";
const NEEDS_KEY = "ciq_onboarding_needs_v2";
const CHECKS_KEY = "ciq_onboarding_checks_v2";

const NEED_CATALOG: Record<NeedId, NeedOption> = {
  corridors: {
    id: "corridors",
    label: "Cross-Corridor Transit & Air Quality",
    detail: "Compare Accra/Ghana Rail (GHS), UK Oyster (GBP), Flights, and PM2.5 zones.",
    actionStep:
      "Open the Cross-Corridor Switcher to compare low-emission urban transit, rail, and flight lanes separately.",
  },
  sos_offline: {
    id: "sos_offline",
    label: "Offline Field & Stranded-Traveler SOS",
    detail: "Run Airplane-Mode PWA caching, SOS beacon checklists, and Global Satellite Hub guidance.",
    actionStep:
      "Test offline resilience and locate the Stranded-Traveler SOS Beacon and local emergency directory.",
  },
  qubo_mcmc: {
    id: "qubo_mcmc",
    label: "QUBO, VPP Annealing & Monte Carlo Lab",
    detail: "Inspect exact 2^8 = 256 routing states, 30-qubit VPP solvers, and chunked MCMC exports.",
    actionStep:
      "Launch the Quantum & Optimization Lab to run exact 8-qubit routing or chunked antithetic Monte Carlo exports (.json, .csv, .py, .qasm).",
  },
  zenodo_tokens: {
    id: "zenodo_tokens",
    label: "Preprints & Signed CIQ1 Pass Activation",
    detail: "Review Zenodo mathematical physics archives or redeem an offline ECDSA P-256 batch voucher.",
    actionStep:
      "In Global Calc Checkout, paste a pre-minted CIQ1 institutional voucher for instant offline pass activation or create a pending order.",
  },
  weighbridge_mrv: {
    id: "weighbridge_mrv",
    label: "Two-Stage Gate + Hub Weighbridge Lock",
    detail: "Verify waste pickup logs against Black Soldier Fly (BSF) hub weighbridge confirmations.",
    actionStep:
      "Review the Two-Stage Verification Ledger to trace how Gate pickup logs stay pending until Hub weighbridge matching.",
  },
  vpp_solar: {
    id: "vpp_solar",
    label: "Clean Kitchens & Solar Peak Shifting",
    detail: "Shift heavy appliance loads out of evening fossil peaks into midday solar windows.",
    actionStep:
      "Inspect the Virtual Power Plant (VPP) schedule comparing evening fossil-peak shaving against midday solar windows.",
  },
  cbam_provenance: {
    id: "cbam_provenance",
    label: "EU/UK CBAM Pre-Audit Provenance Scope",
    detail: "Isolate secondary iron, steel, and aluminium records from municipal packaging telemetry.",
    actionStep:
      "Open the Vault & CBAM Provenance module to inspect pre-audit secondary metal streams kept distinct from municipal air and packaging data.",
  },
  act987_pqc: {
    id: "act987_pqc",
    label: "Act 987, CISD 2026 & Hybrid PQC Posture",
    detail: "Audit non-custodial boundaries, zero credential collection, and hybrid PQC envelopes.",
    actionStep:
      "Open Features & Regulations (bottom-right) and the Pitch Deck (top-right) to audit Act 987 non-custodial boundaries and hybrid PQC envelopes.",
  },
};

const ROLE_PROFILES: Record<UserRole, RoleProfile> = {
  COMMUTER: {
    id: "COMMUTER",
    title: "Commuter & Traveler",
    shortLabel: "Commuter",
    badge: "Accra · Rail · UK · SOS",
    summary:
      "Compare low-emission urban and international corridors, monitor local PM2.5 zones, and keep offline traveler safety tools ready.",
    recommendedNeeds: ["corridors", "sos_offline", "vpp_solar"],
    defaultSteps: [
      "Switch between Harmattan Bone, Obsidian Instrument, and Savanna Pine themes in the top bar for daylight or night legibility.",
    ],
  },
  RESEARCHER: {
    id: "RESEARCHER",
    title: "Researcher & Optimizer",
    shortLabel: "Researcher",
    badge: "QUBO · MCMC · Zenodo",
    summary:
      "Run exact 2^8 = 256 Accra routing evaluations, 30-qubit VPP annealing, chunked antithetic Monte Carlo draws, and reproducible code exports.",
    recommendedNeeds: ["qubo_mcmc", "zenodo_tokens", "act987_pqc"],
    defaultSteps: [
      "Verify compute boundaries: exact statevector evaluation runs for 8-qubit routing while larger 30-qubit and 10k-1M runs use classical annealing and MCMC.",
    ],
  },
  OPERATOR: {
    id: "OPERATOR",
    title: "Collector & Hub Operator",
    shortLabel: "Operator",
    badge: "Weighbridge · BSF · VPP",
    summary:
      "Manage two-stage Gate + Hub weighbridge anti-fraud locks, solar appliance load shifting, and offline-first edge synchronization.",
    recommendedNeeds: ["weighbridge_mrv", "vpp_solar", "sos_offline"],
    defaultSteps: [
      "Confirm deterministic event_uuid queuing so field pickups logged offline sync without duplicate ledger entries upon reconnect.",
    ],
  },
  EXPORTER: {
    id: "EXPORTER",
    title: "Industrial & CBAM Exporter",
    shortLabel: "Exporter",
    badge: "Metals · Pre-Audit MRV",
    summary:
      "Organize secondary iron, steel, and aluminium provenance records for EU/UK CBAM pre-audit readiness without mixing non-CBAM streams.",
    recommendedNeeds: ["cbam_provenance", "weighbridge_mrv", "act987_pqc"],
    defaultSteps: [
      "Keep all CarbonIQ outputs labeled as pre-audit provenance documentation rather than accredited third-party verification certificates.",
    ],
  },
  REGULATOR: {
    id: "REGULATOR",
    title: "Regulator & Policymaker",
    shortLabel: "Regulator",
    badge: "Act 987 · CISD 2026 · PQC",
    summary:
      "Review non-custodial compliance boundaries, zero credential surfaces, swarm-safe telemetry posture, and anonymized municipal impact metrics.",
    recommendedNeeds: ["act987_pqc", "cbam_provenance", "corridors"],
    defaultSteps: [
      "Launch the top-bar Pitch Deck (keyboard arrows supported) for an executive walkthrough of Act 987, FICSOC resilience, and ECDSA/PQC custody.",
    ],
  },
};

const ROLE_ORDER: UserRole[] = [
  "COMMUTER",
  "RESEARCHER",
  "OPERATOR",
  "EXPORTER",
  "REGULATOR",
];

function safeGet(key: string): string | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(key, value);
  } catch {
    // Graceful in-memory fallback for restricted WebViews
  }
}

function isUserRole(val: string | null): val is UserRole {
  return (
    val === "COMMUTER" ||
    val === "RESEARCHER" ||
    val === "OPERATOR" ||
    val === "EXPORTER" ||
    val === "REGULATOR"
  );
}

export default function NewUserOnboarding() {
  const [hydrated, setHydrated] = useState(false);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [role, setRole] = useState<UserRole>("RESEARCHER");
  const [selectedNeeds, setSelectedNeeds] = useState<NeedId[]>(
    ROLE_PROFILES.RESEARCHER.recommendedNeeds.slice(0, 2)
  );
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const savedRole = safeGet(ROLE_KEY) || safeGet(LEGACY_ROLE_KEY);
    if (isUserRole(savedRole)) {
      setRole(savedRole);
      setSelectedNeeds(ROLE_PROFILES[savedRole].recommendedNeeds.slice(0, 2));
    }

    const savedNeedsRaw = safeGet(NEEDS_KEY);
    if (savedNeedsRaw) {
      try {
        const parsed = JSON.parse(savedNeedsRaw) as NeedId[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSelectedNeeds(parsed.filter((id) => id in NEED_CATALOG));
        }
      } catch {
        // Ignore malformed local state
      }
    }

    const savedChecksRaw = safeGet(CHECKS_KEY);
    if (savedChecksRaw) {
      try {
        const parsed = JSON.parse(savedChecksRaw) as Record<string, boolean>;
        if (parsed && typeof parsed === "object") {
          setCompletedSteps(parsed);
        }
      } catch {
        // Ignore malformed local state
      }
    }

    const alreadySeen = safeGet(SEEN_KEY);
    const isAdminHash =
      typeof window !== "undefined" &&
      window.location.hash.toLowerCase() === "#admin";
    if (!alreadySeen && !isAdminHash) {
      setOpen(true);
    }
    setHydrated(true);
  }, []);

  const totalSteps = 4;

  const persistSelection = (nextRole: UserRole, nextNeeds: NeedId[]) => {
    safeSet(ROLE_KEY, nextRole);
    if (nextRole === "COMMUTER" || nextRole === "RESEARCHER" || nextRole === "OPERATOR") {
      safeSet(LEGACY_ROLE_KEY, nextRole);
    }
    safeSet(NEEDS_KEY, JSON.stringify(nextNeeds));
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("ciq:onboarding-profile", {
          detail: { role: nextRole, needs: nextNeeds },
        })
      );
    }
  };

  const handleSelectRole = (nextRole: UserRole) => {
    const defaults = ROLE_PROFILES[nextRole].recommendedNeeds.slice(0, 2);
    setRole(nextRole);
    setSelectedNeeds(defaults);
    persistSelection(nextRole, defaults);
  };

  const handleToggleNeed = (needId: NeedId) => {
    setSelectedNeeds((prev) => {
      const exists = prev.includes(needId);
      const next = exists
        ? prev.length > 1
          ? prev.filter((id) => id !== needId)
          : prev
        : [...prev, needId].slice(-3);
      persistSelection(role, next);
      return next;
    });
  };

  const handleToggleChecklistItem = (itemKey: string) => {
    setCompletedSteps((prev) => {
      const next = { ...prev, [itemKey]: !prev[itemKey] };
      safeSet(CHECKS_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleFinish = () => {
    safeSet(SEEN_KEY, "1");
    persistSelection(role, selectedNeeds);
    setOpen(false);
    setStep(0);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        safeSet(SEEN_KEY, "1");
        setOpen(false);
      } else if (e.key === "ArrowRight") {
        setStep((s) => Math.min(totalSteps - 1, s + 1));
      } else if (e.key === "ArrowLeft") {
        setStep((s) => Math.max(0, s - 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const activeProfile = ROLE_PROFILES[role];

  const personalizedChecklist = useMemo(() => {
    const needTasks = selectedNeeds.map((id) => ({
      key: `${role}:${id}`,
      label: NEED_CATALOG[id].label,
      text: NEED_CATALOG[id].actionStep,
    }));
    const roleTasks = activeProfile.defaultSteps.map((text, idx) => ({
      key: `${role}:base:${idx}`,
      label: `${activeProfile.shortLabel} Workspace Setup`,
      text,
    }));
    return [...needTasks, ...roleTasks];
  }, [role, selectedNeeds, activeProfile]);

  const completedCount = personalizedChecklist.filter(
    (item) => completedSteps[item.key]
  ).length;

  const allNeedsOrdered = useMemo(() => {
    const rec = activeProfile.recommendedNeeds;
    const rest = (Object.keys(NEED_CATALOG) as NeedId[]).filter(
      (id) => !rec.includes(id)
    );
    return [...rec, ...rest];
  }, [activeProfile]);

  return (
    <>
      {/* Bottom-left role-aware guide launcher (opposite bottom-right Features & Regulations) */}
      <button
        type="button"
        onClick={() => {
          setStep(0);
          setOpen(true);
        }}
        style={{
          background: "var(--ciq-surface, #001F5C)",
          color: "var(--ciq-ink, #FFFFFF)",
          borderColor: "var(--ciq-accent, #FFCC00)",
        }}
        className="fixed bottom-5 left-5 z-40 flex min-h-[44px] items-center gap-2 rounded-full border-2 px-4 py-2 text-xs font-semibold shadow-lg transition hover:opacity-95"
        aria-label="Open Role-Based First-Time User Onboarding Guide"
      >
        <span
          aria-hidden="true"
          style={{ color: "var(--ciq-accent, #FFCC00)" }}
        >
          ★
        </span>
        <span>
          {hydrated
            ? `${activeProfile.shortLabel} Guide (${completedCount}/${personalizedChecklist.length})`
            : "First-Time Guide"}
        </span>
      </button>

      {hydrated && open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ciq-onboarding-title"
          onClick={handleFinish}
        >
          <div
            style={{
              background: "var(--ciq-surface, #ffffff)",
              color: "var(--ciq-ink, #1c1917)",
              borderColor: "var(--ciq-border, #d6cbb8)",
            }}
            className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-xl border shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              style={{
                background: "var(--ciq-surface-alt, #ede5d6)",
                borderColor: "var(--ciq-border, #d6cbb8)",
              }}
              className="flex items-start justify-between gap-3 border-b px-5 py-4"
            >
              <div>
                <div
                  style={{ color: "var(--ciq-accent, #b45309)" }}
                  className="text-[11px] font-bold uppercase tracking-wider"
                >
                  CarbonIQ · Guided Onboarding · Step {step + 1} of {totalSteps}
                </div>
                <h2
                  id="ciq-onboarding-title"
                  className="mt-1 text-base font-bold"
                >
                  Tailor Your CarbonIQ Workspace
                </h2>
              </div>
              <button
                type="button"
                onClick={handleFinish}
                aria-label="Skip and close onboarding"
                style={{
                  background: "var(--ciq-surface, #ffffff)",
                  color: "var(--ciq-ink, #1c1917)",
                  borderColor: "var(--ciq-border, #d6cbb8)",
                }}
                className="min-h-[36px] rounded-md border px-3 py-1.5 text-xs font-semibold"
              >
                Skip ✕
              </button>
            </div>

            {/* Step progress indicator */}
            <div
              style={{ background: "var(--ciq-bg, #f6f1e7)" }}
              className="grid grid-cols-4 gap-1.5 px-5 py-2.5"
            >
              {[0, 1, 2, 3].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStep(idx)}
                  aria-label={`Jump to onboarding step ${idx + 1}`}
                  style={{
                    background:
                      idx <= step
                        ? "var(--ciq-accent, #b45309)"
                        : "var(--ciq-border, #d6cbb8)",
                  }}
                  className="h-2 rounded-full transition-colors"
                />
              ))}
            </div>

            {/* Step body */}
            <div className="max-h-[calc(90vh-200px)] overflow-y-auto p-5">
              {step === 0 && (
                <div>
                  <h3 className="text-sm font-bold">
                    1. Who Are You Using CarbonIQ As Today?
                  </h3>
                  <p
                    style={{ color: "var(--ciq-muted, #57534e)" }}
                    className="mt-1 text-xs leading-relaxed"
                  >
                    Pick the role that best fits your work. All modules remain open, and you can
                    switch roles anytime from the bottom-left guide pill.
                  </p>

                  <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
                    {ROLE_ORDER.map((roleId) => {
                      const profile = ROLE_PROFILES[roleId];
                      const selected = role === roleId;
                      return (
                        <button
                          key={roleId}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => handleSelectRole(roleId)}
                          style={{
                            background: selected
                              ? "var(--ciq-surface-alt, #ede5d6)"
                              : "var(--ciq-bg, #f6f1e7)",
                            borderColor: selected
                              ? "var(--ciq-accent, #b45309)"
                              : "var(--ciq-border, #d6cbb8)",
                            borderWidth: selected ? 2 : 1,
                          }}
                          className="rounded-lg p-3 text-left transition"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="text-xs font-bold">
                              {profile.title}
                            </span>
                            <span
                              style={{
                                background: selected
                                  ? "var(--ciq-accent, #b45309)"
                                  : "var(--ciq-surface, #ffffff)",
                                color: selected
                                  ? "#ffffff"
                                  : "var(--ciq-muted, #57534e)",
                                borderColor: "var(--ciq-border, #d6cbb8)",
                              }}
                              className="rounded-full border px-2 py-0.5 text-[10px] font-semibold"
                            >
                              {profile.badge}
                            </span>
                          </div>
                          <p
                            style={{ color: "var(--ciq-muted, #57534e)" }}
                            className="mt-1.5 text-[11px] leading-relaxed"
                          >
                            {profile.summary}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div>
                  <h3 className="text-sm font-bold">
                    2. Select Your Immediate Needs ({activeProfile.title})
                  </h3>
                  <p
                    style={{ color: "var(--ciq-muted, #57534e)" }}
                    className="mt-1 text-xs leading-relaxed"
                  >
                    Choose up to 3 focus areas. Recommended options for{" "}
                    <strong>{activeProfile.title}</strong> appear first and tailor your launch
                    checklist.
                  </p>

                  <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
                    {allNeedsOrdered.map((needId) => {
                      const need = NEED_CATALOG[needId];
                      const active = selectedNeeds.includes(needId);
                      const isRecommended =
                        activeProfile.recommendedNeeds.includes(needId);
                      return (
                        <button
                          key={needId}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleToggleNeed(needId)}
                          style={{
                            background: active
                              ? "var(--ciq-surface-alt, #ede5d6)"
                              : "var(--ciq-bg, #f6f1e7)",
                            borderColor: active
                              ? "var(--ciq-accent, #b45309)"
                              : "var(--ciq-border, #d6cbb8)",
                            borderWidth: active ? 2 : 1,
                          }}
                          className="rounded-lg p-3 text-left transition"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-bold">
                              {active ? "✓ " : "+ "}
                              {need.label}
                            </span>
                            {isRecommended && (
                              <span
                                style={{ color: "var(--ciq-signal, #15803d)" }}
                                className="shrink-0 text-[10px] font-bold uppercase"
                              >
                                Suggested
                              </span>
                            )}
                          </div>
                          <p
                            style={{ color: "var(--ciq-muted, #57534e)" }}
                            className="mt-1 text-[11px] leading-relaxed"
                          >
                            {need.detail}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h3 className="text-sm font-bold">
                    3. Zero-Custody, Offline &amp; Settlement Boundaries
                  </h3>
                  <p
                    style={{ color: "var(--ciq-muted, #57534e)" }}
                    className="mt-1 text-xs leading-relaxed"
                  >
                    Before running calculations or logging passes, note how CarbonIQ enforces
                    regulatory honesty and offline resilience:
                  </p>

                  <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                    <div
                      style={{
                        background: "var(--ciq-bg, #f6f1e7)",
                        borderColor: "var(--ciq-border, #d6cbb8)",
                      }}
                      className="rounded-lg border p-3.5"
                    >
                      <div
                        style={{ color: "var(--ciq-accent, #b45309)" }}
                        className="text-xs font-bold"
                      >
                        Act 987 Zero-Credential Boundary
                      </div>
                      <p className="mt-1 text-xs leading-relaxed">
                        CarbonIQ is non-custodial. No form ever collects wallet passcodes, banking
                        passwords, or card credentials. Public treasury labels stay masked (
                        <code>****2322</code> / <code>****1742</code>).
                      </p>
                    </div>

                    <div
                      style={{
                        background: "var(--ciq-bg, #f6f1e7)",
                        borderColor: "var(--ciq-border, #d6cbb8)",
                      }}
                      className="rounded-lg border p-3.5"
                    >
                      <div
                        style={{ color: "var(--ciq-accent, #b45309)" }}
                        className="text-xs font-bold"
                      >
                        Signed CIQ1 Vouchers &amp; 24h SLA
                      </div>
                      <p className="mt-1 text-xs leading-relaxed">
                        Direct checkout orders stay in <code>PENDING_VERIFICATION</code> until
                        treasury credit clears (within 24h GMT). Pre-minted institutional{" "}
                        <code>CIQ1</code> vouchers verify offline via ECDSA P-256 and unlock
                        immediately.
                      </p>
                    </div>

                    <div
                      style={{
                        background: "var(--ciq-bg, #f6f1e7)",
                        borderColor: "var(--ciq-border, #d6cbb8)",
                      }}
                      className="rounded-lg border p-3.5"
                    >
                      <div
                        style={{ color: "var(--ciq-accent, #b45309)" }}
                        className="text-xs font-bold"
                      >
                        Offline-First PWA &amp; Hybrid PQC
                      </div>
                      <p className="mt-1 text-xs leading-relaxed">
                        Core bundles cache for Airplane Mode with deterministic{" "}
                        <code>event_uuid</code> replay, while payout envelopes use RSA-2048 OAEP +
                        ML-KEM-768 + AES-256-GCM with offline private keys.
                      </p>
                    </div>

                    <div
                      style={{
                        background: "var(--ciq-bg, #f6f1e7)",
                        borderColor: "var(--ciq-border, #d6cbb8)",
                      }}
                      className="rounded-lg border p-3.5"
                    >
                      <div
                        style={{ color: "var(--ciq-accent, #b45309)" }}
                        className="text-xs font-bold"
                      >
                        Honest Compute &amp; Scope Lanes
                      </div>
                      <p className="mt-1 text-xs leading-relaxed">
                        8-qubit Accra routing evaluates all 2^8 = 256 states exactly; larger 30-qubit
                        and 10k-1M runs use classical annealing and MCMC. Secondary metals stay
                        strictly separated for EU/UK CBAM pre-audit readiness.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold">
                      4. Your Tailored First-Run Checklist — {activeProfile.title}
                    </h3>
                    <span
                      style={{ color: "var(--ciq-signal, #15803d)" }}
                      className="text-xs font-bold"
                    >
                      {completedCount} / {personalizedChecklist.length} Completed
                    </span>
                  </div>
                  <p
                    style={{ color: "var(--ciq-muted, #57534e)" }}
                    className="mt-1 text-xs leading-relaxed"
                  >
                    Check off tasks as you explore. Your progress and role preference stay saved on
                    this device.
                  </p>

                  <div className="mt-3.5 space-y-2.5">
                    {personalizedChecklist.map((item, idx) => {
                      const done = Boolean(completedSteps[item.key]);
                      return (
                        <button
                          key={item.key}
                          type="button"
                          aria-pressed={done}
                          onClick={() => handleToggleChecklistItem(item.key)}
                          style={{
                            background: done
                              ? "var(--ciq-surface-alt, #ede5d6)"
                              : "var(--ciq-bg, #f6f1e7)",
                            borderColor: done
                              ? "var(--ciq-signal, #15803d)"
                              : "var(--ciq-border, #d6cbb8)",
                          }}
                          className="flex w-full items-start gap-3 rounded-lg border p-3 text-left transition"
                        >
                          <span
                            style={{
                              background: done
                                ? "var(--ciq-signal, #15803d)"
                                : "var(--ciq-accent, #b45309)",
                              color: "#ffffff",
                            }}
                            className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                          >
                            {done ? "✓" : idx + 1}
                          </span>
                          <div className="text-xs leading-relaxed">
                            <div className="font-bold">
                              {item.label}
                            </div>
                            <div
                              style={{ color: "var(--ciq-muted, #57534e)" }}
                              className={done ? "mt-0.5 line-through opacity-75" : "mt-0.5"}
                            >
                              {item.text}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Footer navigation */}
            <div
              style={{
                background: "var(--ciq-surface-alt, #ede5d6)",
                borderColor: "var(--ciq-border, #d6cbb8)",
              }}
              className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3.5"
            >
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                style={{
                  background: "var(--ciq-surface, #ffffff)",
                  color: "var(--ciq-ink, #1c1917)",
                  borderColor: "var(--ciq-border, #d6cbb8)",
                }}
                className="min-h-[38px] rounded-md border px-3.5 py-2 text-xs font-semibold disabled:opacity-40"
              >
                ← Back
              </button>

              <span
                style={{ color: "var(--ciq-muted, #57534e)" }}
                className="hidden text-[11px] sm:inline"
              >
                Use ← / → arrows · Esc to close
              </span>

              <div className="flex items-center gap-2">
                {step < totalSteps - 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
                    style={{
                      background: "var(--ciq-accent, #b45309)",
                      color: "#ffffff",
                    }}
                    className="min-h-[38px] rounded-md px-4 py-2 text-xs font-semibold"
                  >
                    Next Step →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinish}
                    style={{
                      background: "var(--ciq-signal, #15803d)",
                      color: "#ffffff",
                    }}
                    className="min-h-[38px] rounded-md px-4 py-2 text-xs font-semibold"
                  >
                    Enter {activeProfile.shortLabel} Workspace ✓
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
