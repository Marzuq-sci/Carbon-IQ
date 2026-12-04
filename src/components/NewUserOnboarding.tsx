"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useI18n } from "../lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";

export type UserRole = "COMMUTER" | "RESEARCHER" | "OPERATOR" | "EXPORTER" | "REGULATOR";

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
    label: "Global Satellite Air & Corridors",
    detail: "Query any GPS coordinate via CAMS satellite, Google Maps Satellite, and transit corridors.",
    actionStep:
      "Search your city or tap Use My GPS in the Global Coordinate Engine to inspect live CAMS PM2.5/CO2 readings.",
  },
  sos_offline: {
    id: "sos_offline",
    label: "Offline Field & Traveler Safety SOS",
    detail: "Airplane-Mode PWA caching, 1-tap GPS safety snapshots, and emergency handoff.",
    actionStep:
      "Test offline resilience and verify the SOS safety shield captures timestamped GPS coordinates locally.",
  },
  qubo_mcmc: {
    id: "qubo_mcmc",
    label: "QUBO, VPP Annealing & Monte Carlo Lab",
    detail: "Inspect exact 2^8 = 256 routing states, 30-qubit VPP solvers, and chunked MCMC exports.",
    actionStep:
      "Launch the Quantum & Optimization Lab to run exact 8-qubit routing or chunked antithetic Monte Carlo exports.",
  },
  zenodo_tokens: {
    id: "zenodo_tokens",
    label: "Preprints & Signed CIQ1 Pass Activation",
    detail: "Review Zenodo archives or redeem an offline ECDSA P-256 institutional voucher.",
    actionStep:
      "In Global Calc Checkout, paste a pre-minted CIQ1 voucher for instant offline activation or log a pending order.",
  },
  weighbridge_mrv: {
    id: "weighbridge_mrv",
    label: "Two-Stage Gate + Hub Weighbridge Lock",
    detail: "Match field collection logs against independent hub weighbridge confirmations.",
    actionStep:
      "Review the Two-Stage Verification Ledger to trace how pickup logs stay pending until Hub weighbridge matching.",
  },
  vpp_solar: {
    id: "vpp_solar",
    label: "Clean Kitchens & Solar Peak Shifting",
    detail: "Shift heavy appliance loads out of evening fossil peaks into midday solar windows.",
    actionStep:
      "Inspect the Virtual Power Plant (VPP) schedule comparing evening peak shaving against midday solar windows.",
  },
  cbam_provenance: {
    id: "cbam_provenance",
    label: "EU/UK CBAM Pre-Audit Provenance Scope",
    detail: "Isolate secondary iron, steel, and aluminium records from municipal packaging telemetry.",
    actionStep:
      "Open the Vault & CBAM Provenance module to inspect pre-audit secondary metal streams.",
  },
  act987_pqc: {
    id: "act987_pqc",
    label: "Act 987, CISD 2026 & Hybrid PQC Posture",
    detail: "Audit non-custodial boundaries, zero credential collection, and hybrid PQC envelopes.",
    actionStep:
      "Open Features & Regulations and the Pitch Deck to audit non-custodial boundaries and hybrid PQC envelopes.",
  },
};

const ROLE_PROFILES: Record<UserRole, RoleProfile> = {
  COMMUTER: {
    id: "COMMUTER",
    badge: "GPS · Satellite · Transit · SOS",
    summary:
      "Check live satellite air quality for any city, launch low-emission Google Maps corridors, and keep offline SOS tools ready.",
    recommendedNeeds: ["corridors", "sos_offline", "vpp_solar"],
    defaultSteps: [
      "Switch between Harmattan Bone, Obsidian Instrument, and Savanna Pine themes in the top bar for day or night legibility.",
    ],
  },
  RESEARCHER: {
    id: "RESEARCHER",
    badge: "QUBO · MCMC · Zenodo",
    summary:
      "Run exact 2^8 = 256 routing evaluations, 30-qubit VPP annealing, chunked antithetic Monte Carlo draws, and code exports.",
    recommendedNeeds: ["qubo_mcmc", "zenodo_tokens", "act987_pqc"],
    defaultSteps: [
      "Verify compute boundaries: exact statevector runs for 8-qubit routing; larger 30-qubit and 10k-1M runs use classical annealing and MCMC.",
    ],
  },
  OPERATOR: {
    id: "OPERATOR",
    badge: "Weighbridge · Hub · VPP",
    summary:
      "Manage two-stage Gate + Hub weighbridge anti-fraud locks, solar load shifting, and offline-first edge synchronization.",
    recommendedNeeds: ["weighbridge_mrv", "vpp_solar", "sos_offline"],
    defaultSteps: [
      "Confirm deterministic event_uuid queuing so field pickups logged offline sync without duplicate ledger entries.",
    ],
  },
  EXPORTER: {
    id: "EXPORTER",
    badge: "Metals · Pre-Audit MRV",
    summary:
      "Organize secondary iron, steel, and aluminium provenance records for EU/UK CBAM pre-audit readiness.",
    recommendedNeeds: ["cbam_provenance", "weighbridge_mrv", "act987_pqc"],
    defaultSteps: [
      "Keep all outputs labeled as structured pre-audit provenance rather than accredited third-party verification certificates.",
    ],
  },
  REGULATOR: {
    id: "REGULATOR",
    badge: "Act 987 · CISD 2026 · PQC",
    summary:
      "Review non-custodial compliance boundaries, zero credential surfaces, and anonymized regional/global telemetry.",
    recommendedNeeds: ["act987_pqc", "cbam_provenance", "corridors"],
    defaultSteps: [
      "Launch the top-bar Pitch Deck for an executive walkthrough of Act 987, FICSOC resilience, and ECDSA/PQC custody.",
    ],
  },
};

const ROLE_ORDER: UserRole[] = ["COMMUTER", "RESEARCHER", "OPERATOR", "EXPORTER", "REGULATOR"];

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
    // Fallback cleanly in restricted WebViews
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
  const { t, dir } = useI18n();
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
        if (parsed && typeof parsed === "object") setCompletedSteps(parsed);
      } catch {
        // Ignore malformed local state
      }
    }

    const alreadySeen = safeGet(SEEN_KEY);
    const isAdminHash =
      typeof window !== "undefined" && window.location.hash.toLowerCase() === "#admin";
    if (!alreadySeen && !isAdminHash) setOpen(true);
    setHydrated(true);
  }, []);

  const totalSteps = 4;

  const getRoleTitle = (r: UserRole): string => {
    if (r === "COMMUTER") return t.roleCommuter;
    if (r === "RESEARCHER") return t.roleResearcher;
    if (r === "OPERATOR") return t.roleOperator;
    if (r === "EXPORTER") return t.roleExporter;
    return t.roleRegulator;
  };

  const persistSelection = (nextRole: UserRole, nextNeeds: NeedId[]) => {
    safeSet(ROLE_KEY, nextRole);
    if (nextRole === "COMMUTER" || nextRole === "RESEARCHER" || nextRole === "OPERATOR") {
      safeSet(LEGACY_ROLE_KEY, nextRole);
    }
    safeSet(NEEDS_KEY, JSON.stringify(nextNeeds));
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
      label: getRoleTitle(role),
      text,
    }));
    return [...needTasks, ...roleTasks];
  }, [role, selectedNeeds, activeProfile, t]);

  const completedCount = personalizedChecklist.filter((item) => completedSteps[item.key]).length;

  const allNeedsOrdered = useMemo(() => {
    const rec = activeProfile.recommendedNeeds;
    const rest = (Object.keys(NEED_CATALOG) as NeedId[]).filter((id) => !rec.includes(id));
    return [...rec, ...rest];
  }, [activeProfile]);

  return (
    <>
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
        aria-label={t.onbTitle}
      >
        <span aria-hidden="true" style={{ color: "var(--ciq-accent, #FFCC00)" }}>
          ★
        </span>
        <span>
          {hydrated
            ? `${t.onbGuideLabel} (${completedCount}/${personalizedChecklist.length})`
            : t.onbGuideLabel}
        </span>
      </button>

      {hydrated && open && (
        <div
          dir={dir}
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
            <div
              style={{
                background: "var(--ciq-surface-alt, #ede5d6)",
                borderColor: "var(--ciq-border, #d6cbb8)",
              }}
              className="flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4"
            >
              <div>
                <div
                  style={{ color: "var(--ciq-accent, #b45309)" }}
                  className="text-[11px] font-bold uppercase tracking-wider"
                >
                  {t.onbBadge} · {step + 1} / {totalSteps}
                </div>
                <h2 id="ciq-onboarding-title" className="mt-1 text-base font-bold">
                  {t.onbTitle}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <LanguageSwitcher compact />
                <button
                  type="button"
                  onClick={handleFinish}
                  aria-label={t.onbSkip}
                  style={{
                    background: "var(--ciq-surface, #ffffff)",
                    color: "var(--ciq-ink, #1c1917)",
                    borderColor: "var(--ciq-border, #d6cbb8)",
                  }}
                  className="min-h-[36px] rounded-md border px-3 py-1.5 text-xs font-semibold"
                >
                  {t.onbSkip}
                </button>
              </div>
            </div>

            <div
              style={{ background: "var(--ciq-bg, #f6f1e7)" }}
              className="grid grid-cols-4 gap-1.5 px-5 py-2.5"
            >
              {[0, 1, 2, 3].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStep(idx)}
                  aria-label={`Step ${idx + 1}`}
                  style={{
                    background:
                      idx <= step ? "var(--ciq-accent, #b45309)" : "var(--ciq-border, #d6cbb8)",
                  }}
                  className="h-2 rounded-full transition-colors"
                />
              ))}
            </div>

            <div className="max-h-[calc(90vh-200px)] overflow-y-auto p-5">
              {step === 0 && (
                <div>
                  <div
                    data-ciq-onb-mission="true"
                    style={{
                      background: "var(--ciq-bg, #f6f1e7)",
                      borderColor: "var(--ciq-signal, #15803d)",
                    }}
                    className="mb-3.5 rounded-lg border-l-4 p-3"
                  >
                    <div
                      style={{ color: "var(--ciq-signal, #15803d)" }}
                      className="text-[11px] font-bold uppercase tracking-wider"
                    >
                      {t.missionTitle}
                    </div>
                    <p
                      style={{ color: "var(--ciq-muted, #57534e)" }}
                      className="mt-1 text-xs leading-relaxed"
                    >
                      {t.missionSubtitle}
                    </p>
                    <div data-ciq-onb-sdgs="true" className="mt-2 flex flex-wrap gap-1.5">
                      {[
                        { label: "SDG 13", bg: "#3F7E44", fg: "#FFFFFF" },
                        { label: "SDG 11", bg: "#FD9D24", fg: "#111827" },
                        { label: "SDG 7", bg: "#FCC30B", fg: "#111827" },
                        { label: "SDG 12", bg: "#BF8B2E", fg: "#111827" },
                        { label: "SDG 3", bg: "#4C9F38", fg: "#FFFFFF" },
                        { label: "SDG 17", bg: "#19486A", fg: "#FFFFFF" },
                      ].map((g) => (
                        <span
                          key={g.label}
                          style={{ background: g.bg, color: g.fg }}
                          className="rounded px-2 py-0.5 font-mono text-[10px] font-extrabold"
                        >
                          {g.label}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold">{t.onbStep1Title}</h3>
                    <LanguageSwitcher />
                  </div>
                  <p style={{ color: "var(--ciq-muted, #57534e)" }} className="mt-1 text-xs leading-relaxed">
                    {t.onbStep1Sub}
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
                            <span className="text-xs font-bold">{getRoleTitle(roleId)}</span>
                            <span
                              style={{
                                background: selected
                                  ? "var(--ciq-accent, #b45309)"
                                  : "var(--ciq-surface, #ffffff)",
                                color: selected ? "#ffffff" : "var(--ciq-muted, #57534e)",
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
                    {t.onbStep2Title} ({getRoleTitle(role)})
                  </h3>
                  <p style={{ color: "var(--ciq-muted, #57534e)" }} className="mt-1 text-xs leading-relaxed">
                    {t.onbStep2Sub}
                  </p>

                  <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
                    {allNeedsOrdered.map((needId) => {
                      const need = NEED_CATALOG[needId];
                      const active = selectedNeeds.includes(needId);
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
                          <div className="text-xs font-bold">
                            {active ? "✓ " : "+ "}
                            {need.label}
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
                  <h3 className="text-sm font-bold">{t.onbStep3Title}</h3>
                  <p style={{ color: "var(--ciq-muted, #57534e)" }} className="mt-1 text-xs leading-relaxed">
                    {t.onbStep3Sub}
                  </p>
                  <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                    <div
                      style={{ background: "var(--ciq-bg, #f6f1e7)", borderColor: "var(--ciq-border, #d6cbb8)" }}
                      className="rounded-lg border p-3.5"
                    >
                      <div style={{ color: "var(--ciq-accent, #b45309)" }} className="text-xs font-bold">
                        Act 987 Zero-Credential Boundary
                      </div>
                      <p className="mt-1 text-xs leading-relaxed">
                        Non-custodial architecture: no web form collects wallet passcodes, banking passwords, or card
                        credentials. Public treasury labels remain masked (<code>****2322</code> / <code>****1742</code>).
                      </p>
                    </div>
                    <div
                      style={{ background: "var(--ciq-bg, #f6f1e7)", borderColor: "var(--ciq-border, #d6cbb8)" }}
                      className="rounded-lg border p-3.5"
                    >
                      <div style={{ color: "var(--ciq-accent, #b45309)" }} className="text-xs font-bold">
                        Signed CIQ1 Vouchers &amp; 24h SLA
                      </div>
                      <p className="mt-1 text-xs leading-relaxed">
                        Direct checkout stays in <code>PENDING_VERIFICATION</code> until credit clears (within 24h GMT).
                        Pre-minted <code>CIQ1</code> vouchers verify offline via ECDSA P-256 immediately.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold">
                      {t.onbStep4Title} — {getRoleTitle(role)}
                    </h3>
                    <span style={{ color: "var(--ciq-signal, #15803d)" }} className="text-xs font-bold">
                      {completedCount} / {personalizedChecklist.length} {t.onbCompleted}
                    </span>
                  </div>
                  <p style={{ color: "var(--ciq-muted, #57534e)" }} className="mt-1 text-xs leading-relaxed">
                    {t.onbStep4Sub}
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
                            <div className="font-bold">{item.label}</div>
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
                {t.onbBack}
              </button>

              <div className="flex items-center gap-2">
                {step < totalSteps - 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
                    style={{ background: "var(--ciq-accent, #b45309)", color: "#ffffff" }}
                    className="min-h-[38px] rounded-md px-4 py-2 text-xs font-semibold"
                  >
                    {t.onbNext}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinish}
                    style={{ background: "var(--ciq-signal, #15803d)", color: "#ffffff" }}
                    className="min-h-[38px] rounded-md px-4 py-2 text-xs font-semibold"
                  >
                    {t.onbEnterWorkspace}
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
