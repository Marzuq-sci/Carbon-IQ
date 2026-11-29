import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

// 1. Fix package.json: keep core/android/cli on ^8.6.3, restore @capacitor/assets to ^3.0.5
const pkgPath = path.join(root, "package.json");
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));

for (const section of ["dependencies", "devDependencies", "optionalDependencies", "overrides", "resolutions"]) {
  if (!pkg[section] || typeof pkg[section] !== "object") continue;
  for (const key of ["@capacitor/core", "@capacitor/android", "@capacitor/cli"]) {
    if (pkg[section][key]) {
      pkg[section][key] = "^8.6.3";
    }
  }
  if (pkg[section]["@capacitor/assets"]) {
    console.log(`[package.json] ${section}["@capacitor/assets"]: ${pkg[section]["@capacitor/assets"]} -> ^3.0.5`);
    pkg[section]["@capacitor/assets"] = "^3.0.5";
  }
}
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n", "utf8");
console.log("Fixed Capacitor versions in package.json.");

// 2. Rewrite src/components/TopQuickToolbar.tsx cleanly
const toolbarTsx = `"use client";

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
`;
fs.writeFileSync(path.join(root, "src", "components", "TopQuickToolbar.tsx"), toolbarTsx, "utf8");
console.log("Rewrote src/components/TopQuickToolbar.tsx cleanly.");

// 3. Fix EuCbamProvenancePanel.tsx quoted JSX ternary (matches with or without space before />)
const cbamPath = path.join(root, "src", "components", "EuCbamProvenancePanel.tsx");
if (fs.existsSync(cbamPath)) {
  let cbam = fs.readFileSync(cbamPath, "utf8");
  cbam = cbam.replace(
    /"<ActionIcon name="UNLOCK"\s*\/>\s*Reset Hub Weighbridge Lock"/g,
    '(<><ActionIcon name="UNLOCK" /> Reset Hub Weighbridge Lock</>)'
  );
  cbam = cbam.replace(
    /"<ActionIcon name="LOCK"\s*\/>\s*Confirm Hub Weighbridge Lock"/g,
    '(<><ActionIcon name="LOCK" /> Confirm Hub Weighbridge Lock</>)'
  );
  fs.writeFileSync(cbamPath, cbam, "utf8");
  console.log("Fixed quoted JSX ternary in src/components/EuCbamProvenancePanel.tsx.");
}