import NewUserOnboarding from "@/components/NewUserOnboarding";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import GlobalCoordinateEngine from "@/components/GlobalCoordinateEngine";

export const metadata: Metadata = {
  title: "CarbonIQ â€” Offline-First Urban Mobility, Stranded SOS & Dual-PQC MRV",
  description:
    "Grounded on Accra streets and built for travelers crossing time zones. Offline-first SOS, Global Corridor arrival guide, Dual-PQC MRV, and Tier-3 QUBO.",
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
        {children}
        <GlobalCoordinateEngine />
</body>
    </html>
  );
}