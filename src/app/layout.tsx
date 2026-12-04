import NewUserOnboarding from "@/components/NewUserOnboarding";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import GlobalCoordinateEngine from "@/components/GlobalCoordinateEngine";
import MissionBridgeBanner from "@/components/MissionBridgeBanner";
import HighPrecisionWeatherEngine from "@/components/HighPrecisionWeatherEngine";
import CarbonIQMapsCanvas from "@/components/CarbonIQMapsCanvas";

export const metadata: Metadata = {
  title: "CarbonIQ â€” Offline-First Urban Mobility, Stranded SOS & Dual-PQC MRV",
  description: "Global platform to reduce and offset carbon emissions by uniting everyday citizens and key policymakers through verifiable satellite telemetry, clean-mobility optimization, and transparent MRV.",
  manifest: "./manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "CarbonIQ",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#04070E",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased font-sans"><NewUserOnboarding />
                <MissionBridgeBanner />
        <CarbonIQMapsCanvas />
        {children}
        <GlobalCoordinateEngine />
        <HighPrecisionWeatherEngine />
</body>
    </html>
  );
}