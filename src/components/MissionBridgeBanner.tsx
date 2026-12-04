"use client";

import React, { useEffect, useState } from "react";
import { useI18n, type TranslationDict } from "../lib/i18n";

type PillarKey = "citizens" | "bridge" | "policymakers";
type SdgNum = 13 | 11 | 7 | 12 | 3 | 17;

interface SdgSpec {
  num: SdgNum;
  hex: string;
  ink: string;
  targets: string;
  citizenAction: string;
  policyLever: string;
  moduleName: string;
}

const TARGETED_SDGS: SdgSpec[] = [
  {
    num: 13,
    hex: "#3F7E44",
    ink: "#FFFFFF",
    targets: "Targets 13.2 & 13.3",
    citizenAction:
      "Cuts CO2, landfill methane (CH4), and black carbon (PM2.5) across everyday commuting, cooking, waste, and power choices.",
    policyLever:
      "Connects Copernicus CAMS & Climate TRACE telemetry with verified citizen reductions to guide national climate policy and carbon offsets.",
    moduleName: "Global Coordinate Engine · QUBO Optimizer · Offset MRV",
  },
  {
    num: 11,
    hex: "#FD9D24",
    ink: "#111827",
    targets: "Targets 11.2 & 11.6",
    citizenAction:
      "Promotes zero-emission public transit, rail, cycling corridors, and real-time urban air-quality awareness.",
    policyLever:
      "Equips municipal planners with low-emission corridor routing and anonymized citywide PM2.5 and waste recovery metrics.",
    moduleName: "Cross-Corridor Switcher · Google Maps Clean-Air Corridors",
  },
  {
    num: 7,
    hex: "#FCC30B",
    ink: "#111827",
    targets: "Targets 7.2 & 7.3",
    citizenAction:
      "Shifts flexible household appliances into midday solar windows and verifies clean-cooking transitions (LPG / induction).",
    policyLever:
      "Models Virtual Power Plant (VPP) evening fossil-peak shaving and tracks clean-energy subsidy impact.",
    moduleName: "30-Qubit VPP Scheduler · Clean-Cooking MRV",
  },
  {
    num: 12,
    hex: "#BF8B2E",
    ink: "#111827",
    targets: "Target 12.5",
    citizenAction:
      "Diverts recyclables and organic food waste from open dumps into verified recycling and Black Soldier Fly (BSF) hubs.",
    policyLever:
      "Enforces two-stage Gate + Hub weighbridge locks and structures pre-audit secondary metal provenance (EU/UK CBAM scope).",
    moduleName: "Two-Stage Verification Ledger · CBAM Provenance",
  },
  {
    num: 3,
    hex: "#4C9F38",
    ink: "#FFFFFF",
    targets: "Target 3.9",
    citizenAction:
      "Alerts citizens to hazardous PM2.5 soot, NOx smog, and indoor smoke exposure with actionable cleaner alternatives.",
    policyLever:
      "Maps regional particulate hot spots to support public-health clean-air zones and respiratory risk reduction.",
    moduleName: "Satellite Exposure Classifier · Home/Street Air Telemetry",
  },
  {
    num: 17,
    hex: "#19486A",
    ink: "#FFFFFF",
    targets: "Target 17.17",
    citizenAction:
      "Brings everyday citizens, informal collectors, and researchers together across 8 languages with offline-first access.",
    policyLever:
      "Provides privacy-preserving, verifiable evidence linking grassroots climate action with policymakers and climate finance.",
    moduleName: "8-Language PWA · Role-Scoped Governance & Pitch Deck",
  },
];

function getSdgTitle(num: SdgNum, t: TranslationDict): string {
  if (num === 13) return t.sdg13Title;
  if (num === 11) return t.sdg11Title;
  if (num === 7) return t.sdg7Title;
  if (num === 12) return t.sdg12Title;
  if (num === 3) return t.sdg3Title;
  return t.sdg17Title;
}

export default function MissionBridgeBanner() {
  const { t, dir, locale } = useI18n();
  const [activePillar, setActivePillar] = useState<PillarKey>("bridge");
  const [selectedSdg, setSelectedSdg] = useState<SdgNum>(13);
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(false);
  const [collapsed, setCollapsed] = useState<boolean>(false);

  useEffect(() => {
    const syncHash = () => {
      setIsAdminRoute(
        typeof window !== "undefined" &&
          window.location.hash.toLowerCase() === "#admin"
      );
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  if (isAdminRoute) return null;

  const pillars: Array<{
    key: PillarKey;
    tag: string;
    title: string;
    body: string;
  }> = [
    {
      key: "citizens",
      tag: t.missionCitizenTag,
      title: t.missionCitizenTitle,
      body: t.missionCitizenBody,
    },
    {
      key: "bridge",
      tag: t.missionBridgeTag,
      title: t.missionBridgeTitle,
      body: t.missionBridgeBody,
    },
    {
      key: "policymakers",
      tag: t.missionPolicyTag,
      title: t.missionPolicyTitle,
      body: t.missionPolicyBody,
    },
  ];

  const activeSdg =
    TARGETED_SDGS.find((s) => s.num === selectedSdg) || TARGETED_SDGS[0];

  return (
    <section
      dir={dir}
      aria-label={t.missionTitle}
      data-ciq-mission-banner="true"
      style={{
        maxWidth: 1180,
        margin: "16px auto 8px",
        padding: "0 16px",
      }}
    >
      <div
        style={{
          background: "var(--ciq-surface, #fffdf8)",
          color: "var(--ciq-ink, #1c1917)",
          borderColor: "var(--ciq-accent, #b45309)",
        }}
        className="rounded-xl border-2 p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div style={{ maxWidth: 860 }}>
            <div
              style={{ color: "var(--ciq-signal, #15803d)" }}
              className="text-[11px] font-bold uppercase tracking-wider"
            >
              {t.missionKicker}
            </div>
            <h1 className="mt-1 text-xl font-extrabold leading-tight sm:text-2xl">
              {t.missionTitle}
            </h1>
            <p
              style={{ color: "var(--ciq-muted, #57534e)" }}
              className="mt-1.5 text-xs leading-relaxed sm:text-sm"
            >
              {t.missionSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            style={{
              background: "var(--ciq-surface-alt, #ede5d6)",
              color: "var(--ciq-ink, #1c1917)",
              borderColor: "var(--ciq-border, #d6cbb8)",
            }}
            className="min-h-[36px] shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold"
          >
            {collapsed ? t.missionExpand : t.missionCollapse}
          </button>
        </div>

        {/* Always-visible UN SDG Target Pill Strip */}
        <div
          data-ciq-sdg-strip="true"
          style={{
            borderColor: "var(--ciq-border, #d6cbb8)",
          }}
          className="mt-4 border-t pt-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              style={{ color: "var(--ciq-accent, #b45309)" }}
              className="text-[11px] font-bold uppercase tracking-wider"
            >
              {t.sdgKicker}
            </span>
            <span
              style={{ color: "var(--ciq-muted, #57534e)" }}
              className="text-[11px]"
            >
              {t.sdgDisclaimer}
            </span>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-2" role="tablist" aria-label={t.sdgKicker}>
            {TARGETED_SDGS.map((sdg) => {
              const active = sdg.num === selectedSdg;
              return (
                <button
                  key={sdg.num}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedSdg(sdg.num);
                    if (collapsed) setCollapsed(false);
                  }}
                  style={{
                    background: sdg.hex,
                    color: sdg.ink,
                    boxShadow: active
                      ? "0 0 0 2px var(--ciq-surface, #fffdf8), 0 0 0 4px var(--ciq-ink, #1c1917)"
                      : "none",
                    opacity: active ? 1 : 0.88,
                  }}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition hover:opacity-100"
                >
                  <span className="font-mono">SDG {sdg.num}</span>
                  <span className="hidden sm:inline">· {getSdgTitle(sdg.num, t)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {!collapsed && (
          <>
            {/* Active SDG Detail Panel */}
            <div
              role="tabpanel"
              style={{
                background: "var(--ciq-bg, #f6f1e7)",
                borderColor: activeSdg.hex,
              }}
              className="mt-3 rounded-lg border-s-4 p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    style={{ background: activeSdg.hex, color: activeSdg.ink }}
                    className="rounded px-2 py-0.5 font-mono text-xs font-extrabold"
                  >
                    SDG {activeSdg.num}
                  </span>
                  <strong className="text-sm">
                    {getSdgTitle(activeSdg.num, t)}
                  </strong>
                  <span
                    style={{ color: "var(--ciq-muted, #57534e)" }}
                    className="font-mono text-[11px] font-semibold"
                  >
                    ({activeSdg.targets})
                  </span>
                </div>
                <span
                  style={{
                    background: "var(--ciq-surface, #fffdf8)",
                    borderColor: "var(--ciq-border, #d6cbb8)",
                    color: "var(--ciq-muted, #57534e)",
                  }}
                  className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                >
                  {t.sdgModuleLabel}: {activeSdg.moduleName}
                </span>
              </div>

              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                <div
                  style={{
                    background: "var(--ciq-surface, #fffdf8)",
                    borderColor: "var(--ciq-border, #d6cbb8)",
                  }}
                  className="rounded-md border p-2.5 text-xs leading-relaxed"
                >
                  <div
                    style={{ color: "var(--ciq-accent, #b45309)" }}
                    className="text-[10px] font-bold uppercase tracking-wider"
                  >
                    {t.sdgCitizenLabel}
                  </div>
                  <p className="mt-1">{locale === "en" ? activeSdg.citizenAction : t.sdgActionSummary}</p>
                </div>

                <div
                  style={{
                    background: "var(--ciq-surface, #fffdf8)",
                    borderColor: "var(--ciq-border, #d6cbb8)",
                  }}
                  className="rounded-md border p-2.5 text-xs leading-relaxed"
                >
                  <div
                    style={{ color: "var(--ciq-signal, #15803d)" }}
                    className="text-[10px] font-bold uppercase tracking-wider"
                  >
                    {t.sdgPolicyLabel}
                  </div>
                  <p className="mt-1">{locale === "en" ? activeSdg.policyLever : t.sdgPolicySummary}</p>
                </div>
              </div>
            </div>

            {/* Citizenry <-> Verification Bridge <-> Policymakers */}
            <div className="mt-3.5 grid gap-3 md:grid-cols-3">
              {pillars.map((pillar) => {
                const selected = activePillar === pillar.key;
                return (
                  <button
                    key={pillar.key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActivePillar(pillar.key)}
                    style={{
                      background: selected
                        ? "var(--ciq-surface-alt, #ede5d6)"
                        : "var(--ciq-bg, #f6f1e7)",
                      borderColor: selected
                        ? "var(--ciq-accent, #b45309)"
                        : "var(--ciq-border, #d6cbb8)",
                      borderWidth: selected ? 2 : 1,
                    }}
                    className="rounded-lg p-3.5 text-left transition"
                  >
                    <div
                      style={{
                        color:
                          pillar.key === "bridge"
                            ? "var(--ciq-signal, #15803d)"
                            : "var(--ciq-accent, #b45309)",
                      }}
                      className="text-[10px] font-bold uppercase tracking-wider"
                    >
                      {pillar.tag}
                    </div>
                    <div className="mt-1 text-sm font-bold">{pillar.title}</div>
                    <p
                      style={{ color: "var(--ciq-muted, #57534e)" }}
                      className="mt-1 text-xs leading-relaxed"
                    >
                      {pillar.body}
                    </p>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
