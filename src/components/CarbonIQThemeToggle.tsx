"use client";

import React, { useEffect, useState } from "react";
import { useShellI18n } from "@/lib/i18nShell";

const MODE_STORAGE_KEY = "ciq_light_dark_mode_v1";

function applyGlobalMode(mode: "light" | "dark") {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-ciq-mode", mode);
  root.setAttribute("data-theme", mode);
  root.setAttribute("data-ciq-theme", mode === "light" ? "harmattan" : "obsidian");
  root.classList.toggle("dark", mode === "dark");

  const frame = document.querySelector<HTMLElement>(".ciq-app-frame");
  if (frame) {
    frame.setAttribute("data-ciq-mode", mode);
  }
}

export default function CarbonIQThemeToggle() {
  const { t } = useShellI18n();
  const [mode, setMode] = useState<"light" | "dark">("dark");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(MODE_STORAGE_KEY);
      if (saved === "light" || saved === "dark") {
        setMode(saved);
        applyGlobalMode(saved);
        return;
      }
    } catch {
      // Ignore storage restrictions
    }
    const prefersLight =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: light)").matches;
    const initial: "light" | "dark" = prefersLight ? "light" : "dark";
    setMode(initial);
    applyGlobalMode(initial);
  }, []);

  const toggle = () => {
    const next: "light" | "dark" = mode === "dark" ? "light" : "dark";
    setMode(next);
    applyGlobalMode(next);
    try {
      window.localStorage.setItem(MODE_STORAGE_KEY, next);
    } catch {
      // Ignore storage restrictions
    }
    window.dispatchEvent(new CustomEvent("ciq-mode-change", { detail: { mode: next } }));
  };

  const label = mode === "dark" ? t.themeSwitchLight : t.themeSwitchDark;

  return (
    <button
      type="button"
      onClick={toggle}
      className="ciq-inline-btn ciq-theme-toggle-btn"
      aria-label={label}
      title={label}
    >
      <span aria-hidden="true">{mode === "dark" ? "\u2600" : "\u263E"}</span>
      <span>{mode === "dark" ? t.themeLight : t.themeDark}</span>
    </button>
  );
}
