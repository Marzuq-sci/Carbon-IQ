"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useI18n, type TranslationDict } from "../lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";

export type UserRole = "COMMUTER" | "RESEARCHER" | "OPERATOR" | "EXPORTER" | "REGULATOR";
export type NeedId = "corridors" | "weather" | "qubo" | "weighbridge" | "cbam" | "policy";

const SEEN_KEY = "ciq_onboarding_seen_v3";
const ROLE_KEY = "ciq_onboarding_role_v2";
const NEEDS_KEY = "ciq_onboarding_needs_v3";
const CHECKS_KEY = "ciq_onboarding_checks_v3";

const ROLE_ORDER: UserRole[] = ["COMMUTER", "RESEARCHER", "OPERATOR", "EXPORTER", "REGULATOR"];
const ROLE_DEFAULT_NEEDS: Record<UserRole, NeedId[]> = {
  COMMUTER: ["corridors", "weather", "policy"],
  RESEARCHER: ["qubo", "weather", "corridors"],
  OPERATOR: ["weighbridge", "corridors", "weather"],
  EXPORTER: ["cbam", "weighbridge", "policy"],
  REGULATOR: ["policy", "cbam", "weather"],
};
const ALL_NEEDS: NeedId[] = ["corridors", "weather", "qubo", "weighbridge", "cbam", "policy"];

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

function isRole(v: string | null): v is UserRole {
  return v === "COMMUTER" || v === "RESEARCHER" || v === "OPERATOR" || v === "EXPORTER" || v === "REGULATOR";
}

function getRoleCopy(role: UserRole, t: TranslationDict): { title: string; desc: string } {
  if (role === "COMMUTER") return { title: t.roleCommuter, desc: t.roleCommuterDesc };
  if (role === "RESEARCHER") return { title: t.roleResearcher, desc: t.roleResearcherDesc };
  if (role === "OPERATOR") return { title: t.roleOperator, desc: t.roleOperatorDesc };
  if (role === "EXPORTER") return { title: t.roleExporter, desc: t.roleExporterDesc };
  return { title: t.roleRegulator, desc: t.roleRegulatorDesc };
}

function getNeedCopy(id: NeedId, t: TranslationDict): { label: string; inst: string } {
  if (id === "corridors") return { label: t.needCorridorsLabel, inst: t.needCorridorsInst };
  if (id === "weather") return { label: t.needWeatherLabel, inst: t.needWeatherInst };
  if (id === "qubo") return { label: t.needQuboLabel, inst: t.needQuboInst };
  if (id === "weighbridge") return { label: t.needWeighbridgeLabel, inst: t.needWeighbridgeInst };
  if (id === "cbam") return { label: t.needCbamLabel, inst: t.needCbamInst };
  return { label: t.needPolicyLabel, inst: t.needPolicyInst };
}

export default function NewUserOnboarding() {
  const { t, dir } = useI18n();
  const [hydrated, setHydrated] = useState(false);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [role, setRole] = useState<UserRole>("RESEARCHER");
  const [selectedNeeds, setSelectedNeeds] = useState<NeedId[]>(["qubo", "weather"]);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const savedRole = safeGet(ROLE_KEY);
    if (isRole(savedRole)) {
      setRole(savedRole);
      setSelectedNeeds(ROLE_DEFAULT_NEEDS[savedRole].slice(0, 2));
    }
    const savedNeeds = safeGet(NEEDS_KEY);
    if (savedNeeds) {
      try {
        const parsed = JSON.parse(savedNeeds) as NeedId[];
        const clean = Array.isArray(parsed) ? parsed.filter((id) => ALL_NEEDS.includes(id)) : [];
        if (clean.length > 0) setSelectedNeeds(clean);
      } catch {
        // Ignore malformed cache
      }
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
    const seen = safeGet(SEEN_KEY);
    const isAdmin = typeof window !== "undefined" && window.location.hash.toLowerCase() === "#admin";
    if (!seen && !isAdmin) setOpen(true);
    setHydrated(true);
  }, []);

  const totalSteps = 4;

  const handleSelectRole = (next: UserRole) => {
    const defaults = ROLE_DEFAULT_NEEDS[next].slice(0, 2);
    setRole(next);
    setSelectedNeeds(defaults);
    safeSet(ROLE_KEY, next);
    safeSet(NEEDS_KEY, JSON.stringify(defaults));
  };

  const handleToggleNeed = (id: NeedId) => {
    setSelectedNeeds((prev) => {
      const next = prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : [...prev, id].slice(-3);
      safeSet(NEEDS_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleToggleCheck = (key: string) => {
    setCompleted((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      safeSet(CHECKS_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleFinish = () => {
    safeSet(SEEN_KEY, "1");
    safeSet(ROLE_KEY, role);
    safeSet(NEEDS_KEY, JSON.stringify(selectedNeeds));
    setOpen(false);
    setStep(0);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        safeSet(SEEN_KEY, "1");
        setOpen(false);
      } else if (e.key === "ArrowRight") {
        setStep((s) => Math.min(totalSteps - 1, s + 1));
      } else if (e.key === "ArrowLeft") {
        setStep((s) => Math.max(0, s - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const checklist = useMemo(
    () =>
      selectedNeeds.map((id) => ({
        key: `${role}:${id}`,
        ...getNeedCopy(id, t),
      })),
    [role, selectedNeeds, t]
  );

  const doneCount = checklist.filter((c) => completed[c.key]).length;
  const activeRoleCopy = getRoleCopy(role, t);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setStep(0);
          setOpen(true);
        }}
        style={{
          background: "linear-gradient(135deg, var(--ciq-accent, #0f766e), var(--ciq-accent-2, #1d4ed8))",
          color: "#ffffff",
          borderColor: "rgba(255,255,255,0.3)",
        }}
        className="fixed bottom-5 left-5 z-40 flex min-h-[42px] items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold shadow-xl transition hover:opacity-95"
        aria-label={t.onbTitle}
      >
        <span aria-hidden="true">★</span>
        <span>
          {hydrated ? `${t.onbGuideLabel} (${doneCount}/${checklist.length})` : t.onbGuideLabel}
        </span>
      </button>

      {hydrated && open && (
        <div
          dir={dir}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ciq-onboarding-title"
          onClick={handleFinish}
        >
          <div
            style={{
              background: "var(--ciq-surface, #ffffff)",
              color: "var(--ciq-ink, #0b1324)",
              borderColor: "var(--ciq-border, #d8e2ee)",
            }}
            className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-2xl border shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              style={{
                background: "var(--ciq-surface-alt, #f1f5f9)",
                borderColor: "var(--ciq-border, #d8e2ee)",
              }}
              className="flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4"
            >
              <div>
                <div
                  style={{ color: "var(--ciq-accent, #0f766e)" }}
                  className="text-[11px] font-bold uppercase tracking-wider"
                >
                  {t.onbBadge} · {step + 1} / {totalSteps}
                </div>
                <h2 id="ciq-onboarding-title" className="mt-1 text-base font-extrabold">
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
                    color: "var(--ciq-ink, #0b1324)",
                    borderColor: "var(--ciq-border, #d8e2ee)",
                  }}
                  className="min-h-[34px] rounded-lg border px-3 py-1 text-xs font-bold"
                >
                  {t.onbSkip}
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div style={{ background: "var(--ciq-bg, #eef2f7)" }} className="grid grid-cols-4 gap-1.5 px-5 py-2.5">
              {[0, 1, 2, 3].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStep(idx)}
                  aria-label={`${idx + 1}`}
                  style={{
                    background: idx <= step ? "var(--ciq-accent, #0f766e)" : "var(--ciq-border, #d8e2ee)",
                  }}
                  className="h-1.5 rounded-full transition-colors"
                />
              ))}
            </div>

            {/* Body */}
            <div className="max-h-[calc(90vh-205px)] overflow-y-auto p-5">
              {step === 0 && (
                <div>
                  <div
                    data-ciq-onb-mission="true"
                    style={{
                      background: "var(--ciq-bg, #eef2f7)",
                      borderInlineStart: "4px solid var(--ciq-signal, #15803d)",
                    }}
                    className="mb-4 rounded-xl p-3.5"
                  >
                    <div
                      style={{ color: "var(--ciq-signal, #15803d)" }}
                      className="text-xs font-extrabold"
                    >
                      {t.missionTitle}
                    </div>
                    <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-1 text-xs leading-relaxed">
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
                    <h3 className="text-sm font-extrabold">{t.onbStep1Title}</h3>
                    <LanguageSwitcher />
                  </div>
                  <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-1 text-xs leading-relaxed">
                    {t.onbStep1Sub}
                  </p>

                  <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
                    {ROLE_ORDER.map((r) => {
                      const info = getRoleCopy(r, t);
                      const active = role === r;
                      return (
                        <button
                          key={r}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSelectRole(r)}
                          style={{
                            background: active ? "var(--ciq-accent-soft)" : "var(--ciq-bg, #eef2f7)",
                            borderColor: active ? "var(--ciq-accent, #0f766e)" : "var(--ciq-border, #d8e2ee)",
                            borderWidth: active ? 2 : 1,
                          }}
                          className="rounded-xl p-3 text-start transition"
                        >
                          <div className="text-xs font-extrabold">{info.title}</div>
                          <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-1 text-[11px] leading-relaxed">
                            {info.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div>
                  <h3 className="text-sm font-extrabold">
                    {t.onbStep2Title} ({activeRoleCopy.title})
                  </h3>
                  <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-1 text-xs leading-relaxed">
                    {t.onbStep2Sub}
                  </p>
                  <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
                    {ALL_NEEDS.map((id) => {
                      const copy = getNeedCopy(id, t);
                      const active = selectedNeeds.includes(id);
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleToggleNeed(id)}
                          style={{
                            background: active ? "var(--ciq-accent-soft)" : "var(--ciq-bg, #eef2f7)",
                            borderColor: active ? "var(--ciq-accent, #0f766e)" : "var(--ciq-border, #d8e2ee)",
                            borderWidth: active ? 2 : 1,
                          }}
                          className="rounded-xl p-3 text-start transition"
                        >
                          <div className="text-xs font-extrabold">
                            {active ? "✓ " : "+ "}
                            {copy.label}
                          </div>
                          <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-1 text-[11px] leading-relaxed">
                            {copy.inst}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h3 className="text-sm font-extrabold">{t.onbStep3Title}</h3>
                  <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-1 text-xs leading-relaxed">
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
                          background: "var(--ciq-bg, #eef2f7)",
                          borderColor: "var(--ciq-border, #d8e2ee)",
                        }}
                        className="rounded-xl border p-3.5"
                      >
                        <div style={{ color: "var(--ciq-accent, #0f766e)" }} className="text-xs font-extrabold">
                          {rule.title}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed opacity-90">{rule.body}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold">
                      {t.onbStep4Title} — {activeRoleCopy.title}
                    </h3>
                    <span style={{ color: "var(--ciq-signal, #15803d)" }} className="text-xs font-extrabold">
                      {doneCount} / {checklist.length} {t.onbCompleted}
                    </span>
                  </div>
                  <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-1 text-xs leading-relaxed">
                    {t.onbStep4Sub}
                  </p>
                  <div className="mt-3.5 space-y-2.5">
                    {checklist.map((item, idx) => {
                      const done = Boolean(completed[item.key]);
                      return (
                        <button
                          key={item.key}
                          type="button"
                          aria-pressed={done}
                          onClick={() => handleToggleCheck(item.key)}
                          style={{
                            background: done ? "var(--ciq-accent-soft)" : "var(--ciq-bg, #eef2f7)",
                            borderColor: done ? "var(--ciq-signal, #15803d)" : "var(--ciq-border, #d8e2ee)",
                          }}
                          className="flex w-full items-start gap-3 rounded-xl border p-3.5 text-start transition"
                        >
                          <span
                            style={{
                              background: done ? "var(--ciq-signal, #15803d)" : "var(--ciq-accent, #0f766e)",
                              color: "#ffffff",
                            }}
                            className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold"
                          >
                            {done ? "✓" : idx + 1}
                          </span>
                          <div className="text-xs leading-relaxed">
                            <div className="font-extrabold">{item.label}</div>
                            <div
                              style={{ color: "var(--ciq-muted, #475569)" }}
                              className={done ? "mt-0.5 line-through opacity-75" : "mt-0.5"}
                            >
                              {item.inst}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div
              style={{
                background: "var(--ciq-surface-alt, #f1f5f9)",
                borderColor: "var(--ciq-border, #d8e2ee)",
              }}
              className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3.5"
            >
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                style={{
                  background: "var(--ciq-surface, #ffffff)",
                  color: "var(--ciq-ink, #0b1324)",
                  borderColor: "var(--ciq-border, #d8e2ee)",
                }}
                className="min-h-[36px] rounded-lg border px-3.5 py-1.5 text-xs font-bold disabled:opacity-40"
              >
                {t.onbBack}
              </button>

              <span style={{ color: "var(--ciq-muted, #475569)" }} className="hidden text-[11px] sm:inline">
                {t.onbKbHint}
              </span>

              <div className="flex items-center gap-2">
                {step < totalSteps - 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
                    style={{
                      background: "linear-gradient(135deg, var(--ciq-accent, #0f766e), var(--ciq-accent-2, #1d4ed8))",
                      color: "#ffffff",
                    }}
                    className="min-h-[36px] rounded-lg px-4 py-1.5 text-xs font-bold"
                  >
                    {t.onbNext}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinish}
                    style={{ background: "var(--ciq-signal, #15803d)", color: "#ffffff" }}
                    className="min-h-[36px] rounded-lg px-4 py-1.5 text-xs font-bold"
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
