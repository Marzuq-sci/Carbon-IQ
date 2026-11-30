import MomoUberWorkspace from "@/components/MomoUberWorkspace";
import type { Metadata, Viewport } from "next";
import { Noto_Sans } from "next/font/google";
import "./globals.css";
import GlobalCorridorPortability from "@/components/GlobalCorridorPortability";
import EuCbamProvenancePanel from "@/components/EuCbamProvenancePanel";
import FeaturesComplianceHub from "@/components/FeaturesComplianceHub";
import RegistryFaultBoundary from "@/components/RegistryFaultBoundary";
import BulletproofRegistryMonitor from "@/components/BulletproofRegistryMonitor";
import TopQuickToolbar from "@/components/TopQuickToolbar";
import QuantumCarbonOptimizer from "@/components/QuantumCarbonOptimizer";
import NewUserOnboarding from "@/components/NewUserOnboarding";
import ExecutiveImpactBrief from "@/components/ExecutiveImpactBrief";
import ClimateResearchExperiments from "@/components/ClimateResearchExperiments";
import RsaShorResearchLab from "@/components/RsaShorResearchLab";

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
      <body className="bg-[#F2F6FC] text-[#0B1B36] antialiased"><RegistryFaultBoundary moduleName="CarbonIQ Main Workspace">{children}
        <MomoUberWorkspace />
</RegistryFaultBoundary>
        <div data-ciq-eu-global-shell="true" className="ciq-shell">
          <TopQuickToolbar/>
          <RegistryFaultBoundary moduleName="Features & Compliance Hub"><RegistryFaultBoundary moduleName="Quantum Carbon Optimizer"><QuantumCarbonOptimizer /></RegistryFaultBoundary>
          <NewUserOnboarding />
          <div className="mb-6">
            <RsaShorResearchLab />
          </div>
          <div className="mb-6">
            <ClimateResearchExperiments />
          </div>
          <div className="mb-6">
            <ExecutiveImpactBrief />
          </div>
          <FeaturesComplianceHub /></RegistryFaultBoundary>
          <RegistryFaultBoundary moduleName="Global Corridor Switcher" storageKeysToClear={["carboniq_active_corridor_v1", "carboniq_active_currency_v1"]}><GlobalCorridorPortability /></RegistryFaultBoundary>
          <RegistryFaultBoundary moduleName="EU CBAM Provenance Ledger" storageKeysToClear={["carboniq_eu_cbam_batches_v1"]}><EuCbamProvenancePanel /></RegistryFaultBoundary>
          <RegistryFaultBoundary moduleName="Bulletproof Registry Monitor"><BulletproofRegistryMonitor /></RegistryFaultBoundary>
        </div></body>
    </html>
  );
}