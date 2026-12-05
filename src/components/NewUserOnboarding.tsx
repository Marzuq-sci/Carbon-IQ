"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useI18n } from "../lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";

export type AudienceRole = "CLIMATE_RESEARCHER" | "POLICYMAKER";
export type OnboardingTab = "role" | "playbooks" | "checklist" | "rules";
type NavTab = "home" | "map" | "csv" | "weather" | "lab" | "corridors" | "mission";

const SEEN_KEY = "ciq_onboarding_seen_v5";
const ROLE_KEY = "ciq_audience_role_v4";
const CHECKS_KEY = "ciq_audience_checks_v5";
const AUDIENCE_EVENT = "ciq:audience-change";
const NAV_EVENT = "ciq:navigate-tab";
const OPEN_ONBOARDING_EVENT = "ciq:open-onboarding";

interface PlaybookItem {
  id: string;
  role: "BOTH" | AudienceRole;
  title: string;
  targetTab: NavTab;
  actionLabel: string;
  instruction: string;
}

const PLAYBOOKS: PlaybookItem[] = [
  {
    id: "climate_forcing",
    role: "CLIMATE_RESEARCHER",
    title: "Radiative Forcing & SLCP Hygroscopic Calibration",
    targetTab: "lab",
    actionLabel: "Open Climate Lab",
    instruction:
      "Compare GWP20 vs. GWP100 warming impacts (CO2, CH4, Black Carbon, NOx), tune coastal RH aerosol swelling, and export reproducible JSON/Python calibration scripts.",
  },
  {
    id: "qubo_custom",
    role: "CLIMATE_RESEARCHER",
    title: "Custom Mitigation QUBO & Exact Solver Benchmark",
    targetTab: "lab",
    actionLabel: "Open QUBO Studio",
    instruction:
      "Paste or edit a climate mitigation QUBO matrix (n <= 12 exact enumeration), benchmark against Simulated Annealing and Greedy, and export OpenQASM 3.0 or LaTeX tables.",
  },
  {
    id: "csv_audit",
    role: "BOTH",
    title: "5-Page CSV Inventory & 500-Draw Monte Carlo Studio",
    targetTab: "csv",
    actionLabel: "Open CSV Studio",
    instruction:
      "Upload any fleet, utility, or metal-batch CSV, inspect detected numeric columns, preview P10/P50/P90 confidence bands, and download auditable CSV, JSON, and Markdown reports.",
  },
  {
    id: "cbam_workbench",
    role: "POLICYMAKER",
    title: "EU 2026 & UK 2027 CBAM Pre-Audit Provenance",
    targetTab: "corridors",
    actionLabel: "Open CBAM Workbench",
    instruction:
      "Monitor EU 50-tonne mass and UK £50k value thresholds, test two-stage Gate + Hub weighbridge locks, and export verifier-ready JSON/CSV registers.",
  },
  {
    id: "earth_precision",
    role: "BOTH",
    title: "3D Earth Globe, Flat Web Mercator & 8-Decimal GPS",
    targetTab: "map",
    actionLabel: "Open 3D Earth",
    instruction:
      "Switch between 3D Globe and Zoom-22 Flat Web Mercator to pinpoint monitoring stations to 8 decimal places (cm/px scale) with live CAMS air telemetry.",
  },
  {
    id: "weather_sdg",
    role: "POLICYMAKER",
    title: "4-Model Weather Consensus & UN SDG Policy Mapping",
    targetTab: "mission",
    actionLabel: "Open Mission & SDGs",
    instruction:
      "Align verified urban air-quality and grid-electrification evidence with UN SDGs 13, 11, 7, 12, 3, and 17 ahead of national NDC and Global Stocktake reviews.",
  },
];

function safeGet(key: string): string | null {
  try {
    return typeof window !== "undefined" ? window.localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    if (typeof window !== "undefined") window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage limits
  }
}

export default function NewUserOnboarding() {
  const { t, dir } = useI18n();
  const [hydrated, setHydrated] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<OnboardingTab>("playbooks");
  const [role, setRole] = useState<AudienceRole>("CLIMATE_RESEARCHER");
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [suppressAuto, setSuppressAuto] = useState(false);

  useEffect(() => {
    const savedRole = safeGet(ROLE_KEY);
    if (savedRole === "CLIMATE_RESEARCHER" || savedRole === "POLICYMAKER") {
      setRole(savedRole);
    }
    const savedChecks = safeGet(CHECKS_KEY);
    if (savedChecks) {
      try {
        const parsed = JSON.parse(savedChecks) as Record<string, boolean>;
        if (parsed && typeof parsed === "object") setCompleted(parsed);
      } catch {
        // Ignore malformed cache
      }
    }
    const seen = safeGet(SEEN_KEY) === "1";
    setSuppressAuto(seen);
    const isAdmin = typeof window !== "undefined" && window.location.hash.toLowerCase() === "#admin";
    if (!seen && !isAdmin) {
      setActiveTab("role");
      setOpen(true);
    }
    setHydrated(true);

    const onAudience = (e: Event) => {
      const custom = e as CustomEvent<AudienceRole>;
      if (custom.detail === "CLIMATE_RESEARCHER" || custom.detail === "POLICYMAKER") {
        setRole(custom.detail);
      }
    };
    const onOpenReq = (e: Event) => {
      const custom = e as CustomEvent<{ tab?: OnboardingTab } | undefined>;
      if (custom.detail?.tab) {
        setActiveTab(custom.detail.tab);
      } else {
        setActiveTab("playbooks");
      }
      setOpen(true);
    };

    window.addEventListener(AUDIENCE_EVENT, onAudience);
    window.addEventListener(OPEN_ONBOARDING_EVENT, onOpenReq);
    return () => {
      window.removeEventListener(AUDIENCE_EVENT, onAudience);
      window.removeEventListener(OPEN_ONBOARDING_EVENT, onOpenReq);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        safeSet(SEEN_KEY, "1");
        setSuppressAuto(true);
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const handleSelectRole = (next: AudienceRole) => {
    setRole(next);
    safeSet(ROLE_KEY, next);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent<AudienceRole>(AUDIENCE_EVENT, { detail: next }));
    }
  };

  const handleToggleCheck = (id: string) => {
    const key = `${role}:${id}`;
    setCompleted((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      safeSet(CHECKS_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleResetChecklist = () => {
    setCompleted({});
    safeSet(CHECKS_KEY, JSON.stringify({}));
  };

  const handleJumpToModule = (target: NavTab) => {
    safeSet(SEEN_KEY, "1");
    setSuppressAuto(true);
    setOpen(false);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent<NavTab>(NAV_EVENT, { detail: target }));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleClose = () => {
    safeSet(SEEN_KEY, "1");
    setSuppressAuto(true);
    setOpen(false);
  };

  const relevantPlaybooks = useMemo(
    () => PLAYBOOKS.filter((p) => p.role === "BOTH" || p.role === role),
    [role]
  );

  const doneCount = relevantPlaybooks.filter((p) => completed[`${role}:${p.id}`]).length;

  return (
    <>
      {/* Subtle Always-Available Launcher for New & Returning Users */}
      <button
        type="button"
        onClick={() => {
          setActiveTab("playbooks");
          setOpen(true);
        }}
        style={{
          background: "var(--ciq-surface, #ffffff)",
          color: "var(--ciq-ink, #111418)",
          borderColor: "var(--ciq-border-strong, #c7ccd4)",
        }}
        className="fixed bottom-5 left-5 z-40 flex min-h-[36px] items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-semibold shadow-sm transition hover:opacity-95"
        aria-label="Open CarbonIQ Onboarding and Workflow Guide"
      >
        <span
          aria-hidden="true"
          style={{
            width: 6,
            height: 6,
            borderRadius: 999,
            background: "var(--ciq-signal, #166534)",
            display: "inline-block",
          }}
        />
        <span>
          {hydrated
            ? `${t.onbGuideLabel} (${doneCount}/${relevantPlaybooks.length})`
            : t.onbGuideLabel}
        </span>
      </button>

      {hydrated && open && (
        <div
          dir={dir}
          data-ciq-onboarding-hub="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ciq-onboarding-title"
          onClick={handleClose}
        >
          <div
            style={{
              background: "var(--ciq-surface, #ffffff)",
              color: "var(--ciq-ink, #111418)",
              borderColor: "var(--ciq-border, #dfe2e6)",
              borderRadius: 10,
            }}
            className="max-h-[90vh] w-full max-w-2xl overflow-hidden border shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              style={{
                background: "var(--ciq-surface-alt, #f0f1ee)",
                borderColor: "var(--ciq-border, #dfe2e6)",
              }}
              className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4"
            >
              <div>
                <div
                  style={{ color: "var(--ciq-accent, #0f4c3a)" }}
                  className="font-mono text-[10.5px] font-semibold uppercase tracking-wider"
                >
                  All-User Onboarding &amp; Workflow Hub · New &amp; Returning Users
                </div>
                <h2 id="ciq-onboarding-title" className="mt-0.5 text-base font-bold">
                  {t.onbTitle}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <LanguageSwitcher compact />
                <button
                  type="button"
                  onClick={handleClose}
                  style={{
                    background: "var(--ciq-surface, #ffffff)",
                    color: "var(--ciq-ink, #111418)",
                    borderColor: "var(--ciq-border, #dfe2e6)",
                  }}
                  className="min-h-[32px] rounded-md border px-3 py-1 text-xs font-semibold"
                >
                  {t.closeEsc}
                </button>
              </div>
            </div>

            {/* Non-Linear Hub Navigation Bar (Returning Users Can Jump Straight to Any Section) */}
            <div
              style={{
                background: "var(--ciq-surface, #ffffff)",
                borderColor: "var(--ciq-border, #dfe2e6)",
              }}
              className="flex flex-wrap gap-1 border-b px-5 pt-2"
              role="tablist"
            >
              {(
                [
                  { id: "role", label: "1. Role & Language" },
                  { id: "playbooks", label: "2. Module Playbooks" },
                  { id: "checklist", label: `3. Sprint Checklist (${doneCount}/${relevantPlaybooks.length})` },
                  { id: "rules", label: "4. Security & Scope" },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      borderBottom: active
                        ? "2px solid var(--ciq-accent, #0f4c3a)"
                        : "2px solid transparent",
                      color: active ? "var(--ciq-ink, #111418)" : "var(--ciq-muted, #555c68)",
                    }}
                    className="px-3 py-2 text-xs font-semibold transition"
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Body */}
            <div className="max-h-[calc(90vh-210px)] overflow-y-auto p-5">
              {activeTab === "role" && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold">{t.onbStep1Title}</h3>
                    <LanguageSwitcher />
                  </div>
                  <p style={{ color: "var(--ciq-muted, #555c68)" }} className="mt-1 text-xs leading-relaxed">
                    {t.onbStep1Sub} Switch roles anytime as your work moves between scientific modeling and policy
                    review.
                  </p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      aria-pressed={role === "CLIMATE_RESEARCHER"}
                      onClick={() => handleSelectRole("CLIMATE_RESEARCHER")}
                      style={{
                        background:
                          role === "CLIMATE_RESEARCHER"
                            ? "var(--ciq-accent-soft)"
                            : "var(--ciq-bg, #f6f6f4)",
                        borderColor:
                          role === "CLIMATE_RESEARCHER"
                            ? "var(--ciq-accent, #0f4c3a)"
                            : "var(--ciq-border, #dfe2e6)",
                      }}
                      className="rounded-lg border p-4 text-start transition"
                    >
                      <div
                        style={{ color: "var(--ciq-accent, #0f4c3a)" }}
                        className="font-mono text-[10px] font-semibold uppercase"
                      >
                        01 · Climate Science &amp; Optimization
                      </div>
                      <div className="mt-1 text-sm font-bold">Climate Researcher</div>
                      <p style={{ color: "var(--ciq-muted, #555c68)" }} className="mt-1 text-xs leading-relaxed">
                        GHG/SLCP radiative forcing, hygroscopic optical PM2.5 calibration, custom QUBO benchmarks,
                        and 500-draw Monte Carlo uncertainty exports.
                      </p>
                    </button>

                    <button
                      type="button"
                      aria-pressed={role === "POLICYMAKER"}
                      onClick={() => handleSelectRole("POLICYMAKER")}
                      style={{
                        background:
                          role === "POLICYMAKER" ? "var(--ciq-accent-soft)" : "var(--ciq-bg, #f6f6f4)",
                        borderColor:
                          role === "POLICYMAKER"
                            ? "var(--ciq-accent, #0f4c3a)"
                            : "var(--ciq-border, #dfe2e6)",
                      }}
                      className="rounded-lg border p-4 text-start transition"
                    >
                      <div
                        style={{ color: "var(--ciq-accent, #0f4c3a)" }}
                        className="font-mono text-[10px] font-semibold uppercase"
                      >
                        02 · Governance, NDC &amp; Trade Policy
                      </div>
                      <div className="mt-1 text-sm font-bold">Policymaker &amp; Regulator</div>
                      <p style={{ color: "var(--ciq-muted, #555c68)" }} className="mt-1 text-xs leading-relaxed">
                        EU 2026 / UK 2027 CBAM thresholds, verified scrap provenance, anonymized corridor air
                        telemetry, and UN SDG 13/11/7/12/3/17 reporting.
                      </p>
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "playbooks" && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold">
                      Direct Module Playbooks ({role === "CLIMATE_RESEARCHER" ? "Climate Researcher" : "Policymaker"})
                    </h3>
                    <span style={{ color: "var(--ciq-muted, #555c68)" }} className="text-[11px]">
                      Click any action to jump straight into that tool
                    </span>
                  </div>

                  <div className="mt-3.5 space-y-2.5">
                    {relevantPlaybooks.map((pb) => (
                      <div
                        key={pb.id}
                        style={{
                          background: "var(--ciq-bg, #f6f6f4)",
                          borderColor: "var(--ciq-border, #dfe2e6)",
                        }}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3.5"
                      >
                        <div style={{ maxWidth: 440 }}>
                          <div className="text-xs font-bold">{pb.title}</div>
                          <p
                            style={{ color: "var(--ciq-muted, #555c68)" }}
                            className="mt-1 text-[11px] leading-relaxed"
                          >
                            {pb.instruction}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleJumpToModule(pb.targetTab)}
                          style={{
                            background: "var(--ciq-btn-primary, #0f4c3a)",
                            color: "#ffffff",
                          }}
                          className="min-h-[32px] shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold"
                        >
                          {pb.actionLabel} →
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "checklist" && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold">
                        Interactive Sprint Checklist ({doneCount}/{relevantPlaybooks.length} {t.onbCompleted})
                      </h3>
                      <p style={{ color: "var(--ciq-muted, #555c68)" }} className="mt-0.5 text-xs">
                        Track recurring research or policy audits on this device and reset anytime for a new cycle.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleResetChecklist}
                      style={{
                        background: "var(--ciq-surface-alt, #f0f1ee)",
                        borderColor: "var(--ciq-border, #dfe2e6)",
                      }}
                      className="rounded-md border px-2.5 py-1 text-[11px] font-semibold"
                    >
                      Reset Checklist
                    </button>
                  </div>

                  <div className="mt-3.5 space-y-2">
                    {relevantPlaybooks.map((item, idx) => {
                      const done = Boolean(completed[`${role}:${item.id}`]);
                      return (
                        <div
                          key={item.id}
                          style={{
                            background: done ? "var(--ciq-accent-soft)" : "var(--ciq-bg, #f6f6f4)",
                            borderColor: done
                              ? "var(--ciq-signal, #166534)"
                              : "var(--ciq-border, #dfe2e6)",
                          }}
                          className="flex items-start justify-between gap-3 rounded-lg border p-3"
                        >
                          <button
                            type="button"
                            aria-pressed={done}
                            onClick={() => handleToggleCheck(item.id)}
                            className="flex flex-1 items-start gap-3 text-start"
                          >
                            <span
                              style={{
                                background: done
                                  ? "var(--ciq-signal, #166534)"
                                  : "var(--ciq-surface, #ffffff)",
                                color: done ? "#ffffff" : "var(--ciq-ink, #111418)",
                                border: "1px solid var(--ciq-border-strong, #c7ccd4)",
                              }}
                              className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded text-[11px] font-bold"
                            >
                              {done ? "✓" : idx + 1}
                            </span>
                            <div className="text-xs leading-relaxed">
                              <div className={done ? "font-bold line-through opacity-75" : "font-bold"}>
                                {item.title}
                              </div>
                              <div style={{ color: "var(--ciq-muted, #555c68)" }} className="mt-0.5 text-[11px]">
                                {item.instruction}
                              </div>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleJumpToModule(item.targetTab)}
                            style={{ color: "var(--ciq-accent, #0f4c3a)" }}
                            className="shrink-0 text-[11px] font-semibold underline"
                          >
                            Open →
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === "rules" && (
                <div>
                  <h3 className="text-sm font-bold">{t.onbStep3Title}</h3>
                  <p style={{ color: "var(--ciq-muted, #555c68)" }} className="mt-1 text-xs leading-relaxed">
                    {t.onbStep3Sub}
                  </p>
                  <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                    {[
                      { title: t.onbRule1Title, body: t.onbRule1Body },
                      { title: t.onbRule2Title, body: t.onbRule2Body },
                      { title: t.onbRule3Title, body: t.onbRule3Body },
                      { title: t.onbRule4Title, body: t.onbRule4Body },
                    ].map((rule) => (
                      <div
                        key={rule.title}
                        style={{
                          background: "var(--ciq-bg, #f6f6f4)",
                          borderColor: "var(--ciq-border, #dfe2e6)",
                        }}
                        className="rounded-lg border p-3.5"
                      >
                        <div style={{ color: "var(--ciq-accent, #0f4c3a)" }} className="text-xs font-bold">
                          {rule.title}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed opacity-90">{rule.body}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div
              style={{
                background: "var(--ciq-surface-alt, #f0f1ee)",
                borderColor: "var(--ciq-border, #dfe2e6)",
              }}
              className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3"
            >
              <label className="flex items-center gap-2 text-[11px] font-medium">
                <input
                  type="checkbox"
                  checked={suppressAuto}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setSuppressAuto(checked);
                    safeSet(SEEN_KEY, checked ? "1" : "0");
                  }}
                />
                <span>Don&apos;t auto-open on startup (always accessible via top Guide button)</span>
              </label>

              <button
                type="button"
                onClick={handleClose}
                style={{ background: "var(--ciq-btn-primary, #0f4c3a)", color: "#ffffff" }}
                className="min-h-[34px] rounded-md px-4 py-1.5 text-xs font-semibold"
              >
                {t.onbEnterWorkspace}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
