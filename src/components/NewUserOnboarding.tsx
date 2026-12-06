"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useI18n } from "../lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";

export type AudienceRole = "CLIMATE_RESEARCHER" | "POLICYMAKER";
export type OnboardingTab = "tour" | "role" | "playbooks" | "checklist" | "rules";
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
      "Compare GWP20 vs. GWP100 warming impacts (CO2, CH4, Black Carbon, NOx), calibrate coastal RH optical drift, and export reproducible JSON/Python scripts.",
  },
  {
    id: "qubo_custom",
    role: "CLIMATE_RESEARCHER",
    title: "Custom Mitigation QUBO & Exact Solver Benchmark",
    targetTab: "lab",
    actionLabel: "Open QUBO Studio",
    instruction:
      "Test custom mitigation QUBO matrices (exact enumeration up to n = 12), compare against Simulated Annealing and Greedy, and export OpenQASM 3.0 or LaTeX.",
  },
  {
    id: "csv_audit",
    role: "BOTH",
    title: "5-Page CSV Inventory & 500-Draw Monte Carlo Studio",
    targetTab: "csv",
    actionLabel: "Open CSV Studio",
    instruction:
      "Upload any .csv dataset, inspect columns, preview 500-draw P10/P50/P90 uncertainty bands, log pending references, or redeem a signed CIQ1 voucher.",
  },
  {
    id: "cbam_workbench",
    role: "POLICYMAKER",
    title: "EU 2026 & UK 2027 CBAM Pre-Audit Provenance",
    targetTab: "corridors",
    actionLabel: "Open CBAM Workbench",
    instruction:
      "Evaluate EU 50t and UK £50k thresholds, Article 9 / HMRC foreign carbon price deductions, and two-stage Gate + Hub weighbridge locks.",
  },
  {
    id: "earth_precision",
    role: "BOTH",
    title: "3D Earth Globe, Z22 Flat Map & 8-Decimal GPS",
    targetTab: "map",
    actionLabel: "Open 3D Earth",
    instruction:
      "Inspect 3D Globe and Zoom-22 Flat Web Mercator views with 8-decimal coordinates and live air/weather snapshots.",
  },
  {
    id: "weather_sdg",
    role: "POLICYMAKER",
    title: "4-Model Weather Consensus & UN SDG Policy Map",
    targetTab: "mission",
    actionLabel: "Open Mission & SDGs",
    instruction:
      "Connect verified GHG/SLCP and grid-electrification metrics with UN SDGs 13, 11, 7, 12, 3, and 17.",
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
  const [activeTab, setActiveTab] = useState<OnboardingTab>("tour");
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
      setActiveTab("tour");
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
      setActiveTab(custom.detail?.tab || "tour");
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
    setOpen(false);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent<NavTab>("ciq:navigate-tab", { detail: target }));
    }
  };

  const handleClose = () => {
    if (suppressAuto) safeSet(SEEN_KEY, "1");
    setOpen(false);
  };

  const relevantPlaybooks = useMemo(
    () => PLAYBOOKS.filter((p) => p.role === "BOTH" || p.role === role),
    [role]
  );
  const doneCount = relevantPlaybooks.filter((p) => completed[`${role}:${p.id}`]).length;

  if (!hydrated || !open) return null;

  return (
    <div
      dir={dir}
      data-ciq-onboarding-hub="true"
      className="ciq-cmd-backdrop"
      role="dialog" data-ciq-quickstart="true"
      aria-modal="true"
      aria-labelledby="ciq-onboarding-title"
      onClick={handleClose}
    >
      <div
        className="ciq-cmd-modal"
        style={{ maxWidth: 740, maxHeight: "90vh", display: "flex", flexDirection: "column" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            background: "var(--ciq-surface-alt)",
            borderBottom: "1px solid var(--ciq-border)",
            padding: "16px 20px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div>
            <div className="ciq-app-card-kicker">
              ONBOARDING &amp; WORKFLOW GUIDE · FOR ALL USERS (NEW &amp; RETURNING)
            </div>
            <h2 id="ciq-onboarding-title" style={{ margin: "3px 0 0", fontSize: 17, fontWeight: 750 }}>
              {t.onbTitle}
            </h2>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <LanguageSwitcher compact />
            <button type="button" onClick={handleClose} className="ciq-inline-btn">
              {t.closeEsc}
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div
          style={{
            background: "var(--ciq-surface)",
            borderBottom: "1px solid var(--ciq-border)",
            padding: "4px 20px 0",
            display: "flex",
            flexWrap: "wrap",
            gap: 6,
          }}
          role="tablist"
        >
          {(
            [
              { id: "tour", label: "1. Quick Orientation" },
              { id: "role", label: "2. Role & Language" },
              { id: "playbooks", label: "3. Module Playbooks" },
              { id: "checklist", label: `4. Checklist (${doneCount}/${relevantPlaybooks.length})` },
              { id: "rules", label: "5. Security & Scope" },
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
                  appearance: "none",
                  background: "transparent",
                  border: "none",
                  borderBottom: active ? "2px solid var(--ciq-accent)" : "2px solid transparent",
                  color: active ? "var(--ciq-ink)" : "var(--ciq-muted)",
                  padding: "9px 10px",
                  fontSize: 12.5,
                  fontWeight: active ? 750 : 600,
                  cursor: "pointer",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Body */}
        <div style={{ padding: 20, overflowY: "auto", flex: 1 }}>
          {activeTab === "tour" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: "var(--ciq-ink)" }}>
                Whether this is your first visit or you are returning for a new study or policy review, use
                this guide anytime to pick your lens, jump into any instrument, or track recurring checks.
              </p>

              <div className="grid gap-3 sm:grid-cols-3">
                <div
                  style={{
                    background: "var(--ciq-bg)",
                    border: "1px solid var(--ciq-border)",
                    borderRadius: 8,
                    padding: 14,
                  }}
                >
                  <div className="ciq-app-card-kicker">STEP 1 · PICK YOUR LENS</div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 4 }}>
                    Researcher or Policymaker
                  </div>
                  <p style={{ margin: "6px 0 0", fontSize: 12.5, lineHeight: 1.5, color: "var(--ciq-muted)" }}>
                    Tailors checklists and workflows to climate science/QUBO modeling or CBAM/NDC policy.
                  </p>
                </div>

                <div
                  style={{
                    background: "var(--ciq-bg)",
                    border: "1px solid var(--ciq-border)",
                    borderRadius: 8,
                    padding: 14,
                  }}
                >
                  <div className="ciq-app-card-kicker">STEP 2 · RUN &amp; AUDIT</div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 4 }}>
                    Earth, Climate Lab &amp; CSV Studio
                  </div>
                  <p style={{ margin: "6px 0 0", fontSize: 12.5, lineHeight: 1.5, color: "var(--ciq-muted)" }}>
                    Inspect 8-decimal coordinates, radiative forcing, RH drift, QUBO benchmarks, or upload CSVs.
                  </p>
                </div>

                <div
                  style={{
                    background: "var(--ciq-bg)",
                    border: "1px solid var(--ciq-border)",
                    borderRadius: 8,
                    padding: 14,
                  }}
                >
                  <div className="ciq-app-card-kicker">STEP 3 · VERIFY &amp; EXPORT</div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 4 }}>
                    Pending Locks &amp; CIQ1 Vouchers
                  </div>
                  <p style={{ margin: "6px 0 0", fontSize: 12.5, lineHeight: 1.5, color: "var(--ciq-muted)" }}>
                    Unverified references stay pending; signed CIQ1 vouchers unlock exports offline via ECDSA P-256.
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <button type="button" onClick={() => setActiveTab("role")} className="ciq-pay-primary-btn">
                  Choose Role &amp; Language →
                </button>
                <button type="button" onClick={() => setActiveTab("playbooks")} className="ciq-inline-btn">
                  Browse Module Playbooks
                </button>
                <button type="button" onClick={() => handleJumpToModule("csv")} className="ciq-inline-btn">
                  Go to CSV Studio
                </button>
              </div>
            </div>
          )}

          {activeTab === "role" && (
            <div>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 750 }}>{t.onbStep1Title}</h3>
                <LanguageSwitcher />
              </div>
              <p style={{ margin: "6px 0 0", fontSize: 13, lineHeight: 1.55, color: "var(--ciq-muted)" }}>
                {t.onbStep1Sub} You can switch between both lenses at any time.
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  aria-pressed={role === "CLIMATE_RESEARCHER"}
                  onClick={() => handleSelectRole("CLIMATE_RESEARCHER")}
                  style={{
                    background: role === "CLIMATE_RESEARCHER" ? "var(--ciq-accent-soft)" : "var(--ciq-bg)",
                    border:
                      role === "CLIMATE_RESEARCHER"
                        ? "1.5px solid var(--ciq-accent)"
                        : "1px solid var(--ciq-border)",
                    borderRadius: 8,
                    padding: 15,
                    textAlign: "start",
                    color: "var(--ciq-ink)",
                    cursor: "pointer",
                  }}
                >
                  <div className="ciq-app-card-kicker">01 · CLIMATE SCIENCE &amp; OPTIMIZATION</div>
                  <div style={{ fontSize: 14, fontWeight: 750, marginTop: 4 }}>Climate Researcher</div>
                  <p style={{ margin: "6px 0 0", fontSize: 12.5, lineHeight: 1.5, color: "var(--ciq-muted)" }}>
                    GHG/SLCP radiative forcing, hygroscopic optical PM2.5 calibration, custom QUBO benchmarks,
                    and 500-draw Monte Carlo uncertainty exports.
                  </p>
                </button>

                <button
                  type="button"
                  aria-pressed={role === "POLICYMAKER"}
                  onClick={() => handleSelectRole("POLICYMAKER")}
                  style={{
                    background: role === "POLICYMAKER" ? "var(--ciq-accent-soft)" : "var(--ciq-bg)",
                    border:
                      role === "POLICYMAKER"
                        ? "1.5px solid var(--ciq-accent)"
                        : "1px solid var(--ciq-border)",
                    borderRadius: 8,
                    padding: 15,
                    textAlign: "start",
                    color: "var(--ciq-ink)",
                    cursor: "pointer",
                  }}
                >
                  <div className="ciq-app-card-kicker">02 · GOVERNANCE, NDC &amp; TRADE POLICY</div>
                  <div style={{ fontSize: 14, fontWeight: 750, marginTop: 4 }}>Policymaker &amp; Regulator</div>
                  <p style={{ margin: "6px 0 0", fontSize: 12.5, lineHeight: 1.5, color: "var(--ciq-muted)" }}>
                    EU 2026 / UK 2027 CBAM thresholds, verified scrap provenance, anonymized air telemetry,
                    and UN SDG 13/11/7/12/3/17 reporting.
                  </p>
                </button>
              </div>
            </div>
          )}

          {activeTab === "playbooks" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 750 }}>
                Module Playbooks ({role === "CLIMATE_RESEARCHER" ? "Climate Researcher" : "Policymaker"})
              </h3>
              {relevantPlaybooks.map((pb) => (
                <div
                  key={pb.id}
                  style={{
                    background: "var(--ciq-bg)",
                    border: "1px solid var(--ciq-border)",
                    borderRadius: 8,
                    padding: 14,
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div style={{ maxWidth: 470 }}>
                    <div style={{ fontSize: 13, fontWeight: 750 }}>{pb.title}</div>
                    <p style={{ margin: "4px 0 0", fontSize: 12, lineHeight: 1.5, color: "var(--ciq-muted)" }}>
                      {pb.instruction}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleJumpToModule(pb.targetTab)}
                    className="ciq-pay-primary-btn"
                  >
                    {pb.actionLabel} →
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === "checklist" && (
            <div>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 750 }}>
                  Recurring Checklist ({doneCount}/{relevantPlaybooks.length} {t.onbCompleted})
                </h3>
                <button type="button" onClick={handleResetChecklist} className="ciq-inline-btn">
                  Reset Checklist
                </button>
              </div>
              <div className="mt-3" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {relevantPlaybooks.map((item, idx) => {
                  const done = Boolean(completed[`${role}:${item.id}`]);
                  return (
                    <div
                      key={item.id}
                      style={{
                        background: done ? "var(--ciq-accent-soft)" : "var(--ciq-bg)",
                        border: done ? "1px solid var(--ciq-signal)" : "1px solid var(--ciq-border)",
                        borderRadius: 8,
                        padding: 12,
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        gap: 10,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleCheck(item.id)}
                        style={{
                          appearance: "none",
                          border: "none",
                          background: "transparent",
                          color: "var(--ciq-ink)",
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 10,
                          textAlign: "start",
                          cursor: "pointer",
                          flex: 1,
                        }}
                      >
                        <span className="ciq-check-box">{done ? "✓" : idx + 1}</span>
                        <span>
                          <span style={{ display: "block", fontSize: 12.5, fontWeight: 700, textDecoration: done ? "line-through" : "none" }}>
                            {item.title}
                          </span>
                          <span style={{ display: "block", fontSize: 12, color: "var(--ciq-muted)", marginTop: 2 }}>
                            {item.instruction}
                          </span>
                        </span>
                      </button>
                      <button type="button" onClick={() => handleJumpToModule(item.targetTab)} className="ciq-inline-btn">
                        Open →
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "rules" && (
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { title: t.onbRule1Title, body: t.onbRule1Body },
                { title: t.onbRule2Title, body: t.onbRule2Body },
                { title: t.onbRule3Title, body: t.onbRule3Body },
                { title: t.onbRule4Title, body: t.onbRule4Body },
              ].map((rule) => (
                <div
                  key={rule.title}
                  style={{
                    background: "var(--ciq-bg)",
                    border: "1px solid var(--ciq-border)",
                    borderRadius: 8,
                    padding: 14,
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 750, color: "var(--ciq-accent)" }}>
                    {rule.title}
                  </div>
                  <p style={{ margin: "6px 0 0", fontSize: 12, lineHeight: 1.55, color: "var(--ciq-muted)" }}>
                    {rule.body}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            background: "var(--ciq-surface-alt)",
            borderTop: "1px solid var(--ciq-border)",
            padding: "12px 20px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={suppressAuto}
              onChange={(e) => {
                const v = e.target.checked;
                setSuppressAuto(v);
                safeSet(SEEN_KEY, v ? "1" : "0");
              }}
            />
            <span>Don&apos;t pop up automatically on startup (always open anytime via Onboarding)</span>
          </label>

          <button type="button" onClick={handleClose} className="ciq-pay-primary-btn">
            {t.onbEnterWorkspace}
          </button>
        </div>
      </div>
    </div>
  );
}
