"use client";

import React, { useEffect, useState } from "react";
import { useI18n } from "../lib/i18n";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type RuntimeMode = "NATIVE_APK" | "INSTALLED_PWA" | "BROWSER_APP";

export default function AppAccessDrawer() {
  const { dir } = useI18n();
  const [open, setOpen] = useState(false);
  const [runtime, setRuntime] = useState<RuntimeMode>("BROWSER_APP");
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installMsg, setInstallMsg] = useState<string>("");
  const [swReady, setSwReady] = useState<boolean>(false);
  const [online, setOnline] = useState<boolean>(true);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  useEffect(() => {
    const detectRuntime = () => {
      const cap = (
        window as unknown as {
          Capacitor?: { isNativePlatform?: () => boolean };
        }
      ).Capacitor;
      if (cap?.isNativePlatform?.()) {
        setRuntime("NATIVE_APK");
        return;
      }
      const standalone =
        window.matchMedia?.("(display-mode: standalone)")?.matches ||
        (navigator as unknown as { standalone?: boolean }).standalone === true;
      setRuntime(standalone ? "INSTALLED_PWA" : "BROWSER_APP");
    };

    detectRuntime();
    setOnline(navigator.onLine);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistrations().then((regs) => {
        if (regs.length > 0) setSwReady(true);
      }).catch(() => undefined);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setDeferredPrompt(null);
      setRuntime("INSTALLED_PWA");
      setInstallMsg("CarbonIQ is now installed as a standalone app on this device.");
    };
    const onOpen = () => setOpen(true);
    const onNet = () => setOnline(navigator.onLine);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("ciq:open-app-access", onOpen);
    window.addEventListener("online", onNet);
    window.addEventListener("offline", onNet);
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("ciq:open-app-access", onOpen);
      window.removeEventListener("online", onNet);
      window.removeEventListener("offline", onNet);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  if (!open) return null;

  const handleInstallPwa = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setInstallMsg("Installation accepted — CarbonIQ will appear in your app launcher.");
      setDeferredPrompt(null);
    } else {
      setInstallMsg("Install dismissed — you can install anytime from this App Access panel.");
    }
  };

  const handleCopyDeepLink = () => {
    const url = window.location.href;
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(url).then(() => {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      });
    }
  };

  const runtimeLabel =
    runtime === "NATIVE_APK"
      ? "Native Android APK (Capacitor)"
      : runtime === "INSTALLED_PWA"
      ? "Installed Standalone App (PWA)"
      : "Browser App (Ready to Install)";

  return (
    <div
      dir={dir}
      data-ciq-app-access-modal="true"
      className="ciq-cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ciq-app-access-title"
      onClick={() => setOpen(false)}
    >
      <div
        className="ciq-cmd-modal"
        style={{ maxWidth: 620 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            background: "var(--ciq-surface-alt)",
            borderBottom: "1px solid var(--ciq-border)",
            padding: "14px 18px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div>
            <div className="ciq-app-card-kicker">APP ACCESS · PWA · CAPACITOR ANDROID APK</div>
            <h2 id="ciq-app-access-title" className="ciq-app-card-title">
              Install &amp; Run CarbonIQ Everywhere Offline
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="ciq-inline-btn"
          >
            Close (Esc)
          </button>
        </div>

        <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Runtime Telemetry Row */}
          <div className="grid gap-2.5 sm:grid-cols-3 font-mono text-[11px]">
            <div
              style={{
                background: "var(--ciq-bg)",
                border: "1px solid var(--ciq-border)",
                borderRadius: 7,
                padding: 10,
              }}
            >
              <div style={{ color: "var(--ciq-muted)", fontSize: 9.5 }}>CURRENT RUNTIME</div>
              <div className="mt-1 font-bold" style={{ color: "var(--ciq-accent)" }}>
                {runtimeLabel}
              </div>
            </div>
            <div
              style={{
                background: "var(--ciq-bg)",
                border: "1px solid var(--ciq-border)",
                borderRadius: 7,
                padding: 10,
              }}
            >
              <div style={{ color: "var(--ciq-muted)", fontSize: 9.5 }}>OFFLINE ENGINE</div>
              <div className="mt-1 font-bold">
                {swReady || runtime === "NATIVE_APK" ? "Offline Bundle Ready" : online ? "Caching Active" : "Offline Mode"}
              </div>
            </div>
            <div
              style={{
                background: "var(--ciq-bg)",
                border: "1px solid var(--ciq-border)",
                borderRadius: 7,
                padding: 10,
              }}
            >
              <div style={{ color: "var(--ciq-muted)", fontSize: 9.5 }}>SECURITY</div>
              <div className="mt-1 font-bold">Hash CSP · Zero-Custody</div>
            </div>
          </div>

          {/* 1-Click Install / Platform Guides */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div
              style={{
                background: "var(--ciq-bg)",
                border: "1px solid var(--ciq-border)",
                borderRadius: 8,
                padding: 14,
              }}
            >
              <div className="text-xs font-bold">1. Desktop &amp; Mobile Standalone App (PWA)</div>
              <p className="mt-1 text-[11px] leading-relaxed" style={{ color: "var(--ciq-muted)" }}>
                Install CarbonIQ directly onto Windows, macOS, Linux, Android, or iOS with full offline CSV,
                QUBO, and CBAM calculation support.
              </p>
              {deferredPrompt ? (
                <button
                  type="button"
                  onClick={() => void handleInstallPwa()}
                  className="ciq-primary-wide-btn"
                >
                  Install CarbonIQ App Now
                </button>
              ) : runtime === "BROWSER_APP" ? (
                <ul className="mt-2 space-y-1 text-[11px]" style={{ color: "var(--ciq-muted)" }}>
                  <li>• Chrome / Edge: click the install icon in the address bar</li>
                  <li>• iOS Safari: tap Share → Add to Home Screen</li>
                  <li>• Android Chrome: tap Menu (⋮) → Install app</li>
                </ul>
              ) : (
                <div className="mt-2 font-mono text-[11px] font-bold" style={{ color: "var(--ciq-signal)" }}>
                  ✓ Running in dedicated app container
                </div>
              )}
              {installMsg && (
                <p className="mt-2 text-[11px] font-semibold" style={{ color: "var(--ciq-accent)" }}>
                  {installMsg}
                </p>
              )}
            </div>

            <div
              style={{
                background: "var(--ciq-bg)",
                border: "1px solid var(--ciq-border)",
                borderRadius: 8,
                padding: 14,
              }}
            >
              <div className="text-xs font-bold">2. Offline Android APK (Capacitor Build)</div>
              <p className="mt-1 text-[11px] leading-relaxed" style={{ color: "var(--ciq-muted)" }}>
                Built automatically on every verified commit with cleartext HTTP disabled and full static
                offline assets bundled inside Capacitor.
              </p>
              <a
                href="https://github.com/Marzuq-sci/Carbon-IQ/actions"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "block",
                  textAlign: "center",
                  marginTop: 10,
                  padding: "8px 10px",
                  borderRadius: 7,
                  border: "1px solid var(--ciq-border-strong)",
                  background: "var(--ciq-surface)",
                  color: "var(--ciq-ink)",
                  fontSize: 11.5,
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                Download Latest Android APK Artifact ↗
              </a>
              <button
                type="button"
                onClick={handleCopyDeepLink}
                style={{ width: "100%", marginTop: 8, justifyContent: "center" }}
                className="ciq-inline-btn"
              >
                {copiedLink ? "Copied Deep Link ✓" : "Copy Deep Link to Current View"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
