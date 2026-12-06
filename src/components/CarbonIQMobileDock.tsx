"use client";

import React, { useEffect, useRef } from "react";
import CarbonIQTabIcon from "./CarbonIQTabIcons";

export type UnifiedMobileTabId =
  | "home"
  | "map"
  | "csv"
  | "lab"
  | "weather"
  | "corridors"
  | "mission";

interface DockTabItem {
  id: UnifiedMobileTabId;
  label: string;
  fullTitle: string;
}

const UNIFIED_TABS: DockTabItem[] = [
  { id: "home", label: "Home", fullTitle: "Home Dashboard & EcoCycle Directory" },
  { id: "map", label: "Earth", fullTitle: "3D Earth Globe & Z22 Map" },
  { id: "csv", label: "CSV", fullTitle: "Worldwide CSV Audit Studio" },
  { id: "lab", label: "Lab", fullTitle: "Climate Science, QUBO & Monte Carlo Lab" },
  { id: "weather", label: "Weather", fullTitle: "4-Model Weather Engine" },
  { id: "corridors", label: "CBAM", fullTitle: "Global CBAM & Corridor Ledger" },
  { id: "mission", label: "SDGs", fullTitle: "UN SDGs & Policy Mission" },
];

interface CarbonIQMobileDockProps {
  activeTab: string;
  onSelect: (tab: UnifiedMobileTabId) => void;
}

export default function CarbonIQMobileDock({
  activeTab,
  onSelect,
}: CarbonIQMobileDockProps) {
  const activeBtnRef = useRef<HTMLButtonElement | null>(null);

  // Keep active tab centered inside the swipeable mobile dock
  useEffect(() => {
    if (activeBtnRef.current) {
      activeBtnRef.current.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [activeTab]);

  // Safely hide any legacy fixed-bottom "Street | Travel | Vault | Labs" bar from older page shells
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
      className="ciq-unified-mobile-dock"
      aria-label="CarbonIQ 7-tab mobile navigation"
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
              title={tab.fullTitle}
              onClick={() => handleTap(tab.id)}
              className="ciq-unified-dock-btn"
            >
              <span className="ciq-tab-medallion ciq-dock-medallion">
                <CarbonIQTabIcon id={tab.id} size={17} />
              </span>
              <span className="ciq-dock-label">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
