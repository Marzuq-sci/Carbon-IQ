import type { Metadata, Viewport } from "next";
import { Noto_Sans } from "next/font/google";
import "./globals.css";
import GlobalCorridorPortability from "@/components/GlobalCorridorPortability";
import EuCbamProvenancePanel from "@/components/EuCbamProvenancePanel";
import FeaturesComplianceHub from "@/components/FeaturesComplianceHub";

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
      <body className="bg-[#F2F6FC] text-[#0B1B36] antialiased">{children}
        <div data-ciq-eu-global-shell="true" className="mx-auto max-w-6xl space-y-6 px-4 pb-10 pt-2">
          <FeaturesComplianceHub />
          <GlobalCorridorPortability />
          <EuCbamProvenancePanel />
        </div></body>
    </html>
  );
}