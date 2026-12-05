"use client";

import React, { useEffect, useState } from "react";
import { useI18n } from "../lib/i18n";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export default function AppAccessDrawer() {
  const { dir } = useI18n();
  const [open, setOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [statusNote, setStatusNote] = useState<string>("");
  const [isStandalone, setIsStandalone] = useState<boolean>(false);
  const [hasSw, setHasSw] = useState<boolean>(false);

  useEffect(() => {
    const standalone =
      window.matchMedia?.("(display-mode: standalone)")?.matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsStandalone(Boolean(standalone));

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => setHasSw(regs.length > 0))
        .catch(() => setHasSw(false));
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
      setStatusNote("App installed on this device.");
    };
    const onOpen = () => {
      setStatusNote("");
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("ciq:open-app-access", onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("ciq:open-app-access", onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  if (!open) return null;

  const triggerInstall = async () => {
    if (!deferredPrompt) {
      setStatusNote(
        "Browser install prompt is not queued yet. In Chrome/Edge use the address-bar Install icon or browser menu -> Install/Add to Home Screen."
      );
      return;
    }
    await deferredPrompt.prompt();
    const res = await deferredPrompt.userChoice;
    if (res.outcome === "accepted") {
      setDeferredPrompt(null);
      setStatusNote("Installed to your device.");
    } else {
      setStatusNote("Install prompt closed.");
    }
  };

  return (
    <div
      dir={dir}
      className="ciq-cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ciq-app-download-title"
      onClick={() => setOpen(false)}
    >
      <div className="ciq-cmd-modal" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            background: "var(--ciq-surface-alt)",
            borderBottom: "1px solid var(--ciq-border)",
            padding: "14px 18px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div>
            <div className="ciq-app-card-kicker">APP INSTALL &amp; ANDROID APK</div>
            <h2 id="ciq-app-download-title" className="ciq-app-card-title">
              Get CarbonIQ on Desktop or Android
            </h2>
          </div>
          <button type="button" onClick={() => setOpen(false)} className="ciq-inline-btn">
            Close
          </button>
        </div>

        <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ fontSize: 12.5, lineHeight: 1.55, color: "var(--ciq-muted)" }}>
            <strong>Mode:</strong> {isStandalone ? "Standalone App" : "Browser"} ·{" "}
            <strong>Service Worker:</strong> {hasSw ? "Active" : "Not registered yet"}
          </div>

          <div
            style={{
              background: "var(--ciq-bg)",
              border: "1px solid var(--ciq-border)",
              borderRadius: 8,
              padding: 14,
            }}
          >
            <div style={{ fontSize: 13.5, fontWeight: 700 }}>Install Web App (PWA)</div>
            <p style={{ margin: "6px 0 10px", fontSize: 12.5, lineHeight: 1.5, color: "var(--ciq-muted)" }}>
              Adds CarbonIQ to your desktop or mobile home screen so pages load from local cache.
            </p>
            <button type="button" onClick={() => void triggerInstall()} className="ciq-pay-primary-btn">
              {deferredPrompt ? "Install App" : "Check Install Prompt"}
            </button>
          </div>

          <div
            style={{
              background: "var(--ciq-bg)",
              border: "1px solid var(--ciq-border)",
              borderRadius: 8,
              padding: 14,
            }}
          >
            <div style={{ fontSize: 13.5, fontWeight: 700 }}>Android APK (.apk)</div>
            <p style={{ margin: "6px 0 10px", fontSize: 12.5, lineHeight: 1.5, color: "var(--ciq-muted)" }}>
              Static GitHub Pages does not host a direct .apk file inside the web bundle. Open GitHub
              Actions, click the latest green <strong>Build CarbonIQ Android APK</strong> workflow run, and
              download the <strong>carboniq-android-apk</strong> artifact.
            </p>
            <a
              href="https://github.com/Marzuq-sci/Carbon-IQ/actions"
              target="_blank"
              rel="noopener noreferrer"
              className="ciq-inline-btn"
              style={{ textDecoration: "none" }}
            >
              Open GitHub Actions APK Builds
            </a>
          </div>

          {statusNote && (
            <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--ciq-accent)" }}>
              {statusNote}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
