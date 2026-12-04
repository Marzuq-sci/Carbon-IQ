"use client";

import React, { useEffect, useState } from "react";
import { useI18n } from "../lib/i18n";

type PillarKey = "citizens" | "bridge" | "policymakers";

export default function MissionBridgeBanner() {
  const { t, dir } = useI18n();
  const [activePillar, setActivePillar] = useState<PillarKey>("bridge");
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

        {!collapsed && (
          <div className="mt-4 grid gap-3 md:grid-cols-3">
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
        )}
      </div>
    </section>
  );
}
