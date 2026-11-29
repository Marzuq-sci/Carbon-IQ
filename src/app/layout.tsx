import type { Metadata, Viewport } from "next";
import { Noto_Sans } from "next/font/google";
import "./globals.css";
import GlobalCorridorPortability from "@/components/GlobalCorridorPortability";
import EuCbamProvenancePanel from "@/components/EuCbamProvenancePanel";
import FeaturesComplianceHub from "@/components/FeaturesComplianceHub";
import RegistryFaultBoundary from "@/components/RegistryFaultBoundary";
import BulletproofRegistryMonitor from "@/components/BulletproofRegistryMonitor";
import { ActionIcon } from "@/components/ActionIcons";
import TapToSpeakToggle from "@/components/TapToSpeakToggle";
import ChronicHospitalUber from "@/components/ChronicHospitalUber";

const notoSans = Noto_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-noto",
});

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  title: "CarbonIQ | Multipurpose Mobility, EV, Rail & PQC Civic OS",
  description:
    "Frugal twin-transition platform for Accra commuters, Uber/Bolt/Yango drivers, EV charging & swap hubs, Ghana Rail, and civic regulators with Shor-resistant RSA-2048 + ML-KEM-768 security.",
  manifest: `${basePath}/manifest.json`,
  referrer: "no-referrer",
};

export const viewport: Viewport = {
  themeColor: "#003399",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={notoSans.variable}>
      <body className="bg-[#F2F6FC] text-[#0B1B36] antialiased"><RegistryFaultBoundary moduleName="CarbonIQ Main Workspace">{children}</RegistryFaultBoundary>
        <div data-ciq-eu-global-shell="true" className="ciq-shell">
          <div className="ciq-toolbar" role="region" aria-label="CarbonIQ Quick Controls">
            <div className="ciq-toolbar-brand">
              <span className="ciq-badge-locked">★ CarbonIQ EU–Ghana Suite</span>
              <span className="ciq-note">Zero-Custody · Offline Ready</span>
            </div>
            <div className="ciq-toolbar-actions">`n                  <RegistryFaultBoundary moduleName="Nearest Hospital Uber" storageKeysToClear={["carboniq_chronic_care_tag_v1", "carboniq_chronic_care_logs_v1"]}><ChronicHospitalUber /></RegistryFaultBoundary>`n                  <TapToSpeakToggle />
              <button
                type="button"
                className="ciq-btn-sos-quiet"
                onClick={() => {
                  const btn = document.querySelector('[aria-label*="One-tap safety save"]') as HTMLButtonElement | null;
                  if (btn) btn.click();
                }}
              >
                <ActionIcon name="SOS" /> SOS Save Me
              </button>
              <button
                type="button"
                className="ciq-btn-outline"
                onClick={() => {
                  const el = document.getElementById("ciq-features-compliance-card");
                  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
              >
                <ActionIcon name="COMPLIANCE" /> Features &amp; Regulations <ActionIcon name="SCROLL_DOWN" />
              </button>
            </div>
          </div>
          <RegistryFaultBoundary moduleName="Features & Compliance Hub"><FeaturesComplianceHub /></RegistryFaultBoundary>
          <RegistryFaultBoundary moduleName="Global Corridor Switcher" storageKeysToClear={["carboniq_active_corridor_v1", "carboniq_active_currency_v1"]}><GlobalCorridorPortability /></RegistryFaultBoundary>
          <RegistryFaultBoundary moduleName="EU CBAM Provenance Ledger" storageKeysToClear={["carboniq_eu_cbam_batches_v1"]}><EuCbamProvenancePanel /></RegistryFaultBoundary>
          <RegistryFaultBoundary moduleName="Bulletproof Registry Monitor"><BulletproofRegistryMonitor /></RegistryFaultBoundary>
        </div></body>
    </html>
  );
}