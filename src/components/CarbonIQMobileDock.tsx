"use client";

import React, { useEffect, useRef } from "react";
import CarbonIQTabIcon from "./CarbonIQTabIcons";
import { useShellI18n, type ShellMessages } from "@/lib/i18nShell";

export type UnifiedMobileTabId =
  | "home"
  | "map"
  | "csv"
  | "lab"
  | "weather"
  | "corridors"
  | "mission";

interface DockTabSpec {
  id: UnifiedMobileTabId;
  labelKey: keyof ShellMessages;
  titleKey: keyof ShellMessages;
}

const UNIFIED_TABS: readonly DockTabSpec[] = [
  { id: "home", labelKey: "dockHome", titleKey: "dockHomeTitle" },
  { id: "map", labelKey: "dockMap", titleKey: "dockMapTitle" },
  { id: "csv", labelKey: "dockCsv", titleKey: "dockCsvTitle" },
  { id: "lab", labelKey: "dockLab", titleKey: "dockLabTitle" },
  { id: "weather", labelKey: "dockWeather", titleKey: "dockWeatherTitle" },
  { id: "corridors", labelKey: "dockCorridors", titleKey: "dockCorridorsTitle" },
  { id: "mission", labelKey: "dockMission", titleKey: "dockMissionTitle" },
];

export interface CarbonIQMobileDockProps {
  activeTab: string;
  onSelect: (tab: UnifiedMobileTabId) => void;
}

export default function CarbonIQMobileDock({
  activeTab,
  onSelect,
}: CarbonIQMobileDockProps) {
  const { dir, t } = useShellI18n();
  const activeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (activeBtnRef.current) {
      activeBtnRef.current.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [activeTab]);

  useEffect(() => {
    const tagLegacyBars = () => {
      const candidates = document.querySelectorAll<HTMLElement>("nav, div, footer");
      candidates.forEach((el) => {
        if (el.closest(".ciq-unified-mobile-dock")) return;
        const txt = (el.textContent || "").trim();
        if (txt.includes("Street") && txt.includes("Vault") && txt.length < 120) {
          const style = window.getComputedStyle(el);
          if (style.position === "fixed" || el.className.includes("fixed")) {
            el.setAttribute("data-ciq-legacy-bottom-nav", "true");
          }
        }
      });
    };

    tagLegacyBars();
    const timer = window.setTimeout(tagLegacyBars, 450);
    return () => window.clearTimeout(timer);
  }, [activeTab]);

  const handleTap = (id: UnifiedMobileTabId) => {
    onSelect(id);
    if (typeof window !== "undefined") {
      const nextHash = `#view=${id}`;
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, "", nextHash);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <nav
      dir={dir}
      className="ciq-unified-mobile-dock"
      aria-label={t.dockAria}
    >
      <div className="ciq-unified-dock-track">
        {UNIFIED_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              ref={isActive ? activeBtnRef : null}
              type="button"
              data-tab={tab.id}
              data-active={isActive ? "true" : "false"}
              aria-current={isActive ? "page" : undefined}
              title={t[tab.titleKey]}
              onClick={() => handleTap(tab.id)}
              className="ciq-unified-dock-btn"
            >
              <span className="ciq-tab-medallion ciq-dock-medallion">
                <CarbonIQTabIcon id={tab.id} size={17} />
              </span>
              <span className="ciq-dock-label">{t[tab.labelKey]}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
