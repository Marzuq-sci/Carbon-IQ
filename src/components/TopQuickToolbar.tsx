"use client";

import React from "react";
import { ActionIcon } from "@/components/ActionIcons";
import TapToSpeakToggle from "@/components/TapToSpeakToggle";
import ChronicHospitalUber from "@/components/ChronicHospitalUber";
import RegistryFaultBoundary from "@/components/RegistryFaultBoundary";

export default function TopQuickToolbar() {
  return (
    <div className="ciq-toolbar" role="region" aria-label="CarbonIQ Quick Controls">
      <div className="ciq-toolbar-brand">
        <span className="ciq-badge-locked">★ CarbonIQ EU–Ghana Suite</span>
        <span className="ciq-note">Zero-Custody · Offline Ready</span>
      </div>
      <div className="ciq-toolbar-actions">
        <RegistryFaultBoundary
          moduleName="Nearest Hospital Uber"
          storageKeysToClear={["carboniq_chronic_care_tag_v1", "carboniq_chronic_care_logs_v1"]}
        >
          <ChronicHospitalUber />
        </RegistryFaultBoundary>
        <TapToSpeakToggle />
        <button
          type="button"
          className="ciq-btn-sos-quiet"
          onClick={() => {
            if (typeof window !== "undefined") {
              window.dispatchEvent(new Event("ciq-open-sos"));
            }
          }}
        >
          <ActionIcon name="SOS" />
          <span>SOS Save Me</span>
        </button>
        <button
          type="button"
          className="ciq-btn-outline"
          onClick={() => {
            const el = document.getElementById("ciq-features-compliance-card");
            if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        >
          <ActionIcon name="COMPLIANCE" />
          <span>Features &amp; Regulations</span>
          <ActionIcon name="SCROLL_DOWN" />
        </button>
      </div>
    </div>
  );
}
