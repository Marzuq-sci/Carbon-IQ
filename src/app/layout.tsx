import NewUserOnboarding from "@/components/NewUserOnboarding";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import "../styles/carboniq-shell-fix.css";
import "@/styles/carboniq-ev-ops-375.css";
import "../styles/carboniq-apple-pro.css";
import CarbonIQTabbedWorkspace from "@/components/CarbonIQTabbedWorkspace";

export const metadata: Metadata = {
  title: "CarbonIQ - Climate, Mobility & Optimization Workspace",
  description: "Interactive 3D Earth exploration, EV operations, client-side CSV analysis, and climate/QUBO modeling tools.",
  manifest: "./manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "CarbonIQ",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased font-sans">
        <NewUserOnboarding />
        <CarbonIQTabbedWorkspace>{children}</CarbonIQTabbedWorkspace>
      </body>
    </html>
  );
}