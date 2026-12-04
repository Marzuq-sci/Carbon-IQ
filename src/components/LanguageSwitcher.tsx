"use client";

import React from "react";
import { useI18n, type LocaleCode } from "../lib/i18n";

export default function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, locales, t } = useI18n();

  return (
    <label
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: compact ? "3px 8px" : "4px 10px",
        borderRadius: 8,
        border: "1px solid var(--ciq-border, #d6cbb8)",
        background: "var(--ciq-surface-alt, #ede5d6)",
        color: "var(--ciq-ink, #1c1917)",
        fontSize: 12,
        fontWeight: 600,
      }}
    >
      <span aria-hidden="true">🌐</span>
      {!compact && <span style={{ fontSize: 11, color: "var(--ciq-muted, #57534e)" }}>{t.langLabel}:</span>}
      <select
        aria-label={t.langLabel}
        value={locale}
        onChange={(e) => setLocale(e.target.value as LocaleCode)}
        style={{
          background: "transparent",
          color: "var(--ciq-ink, #1c1917)",
          border: "none",
          outline: "none",
          fontSize: 12,
          fontWeight: 700,
          cursor: "pointer",
        }}
      >
        {locales.map((item) => (
          <option
            key={item.code}
            value={item.code}
            style={{ background: "#ffffff", color: "#111827" }}
          >
            {item.nativeName}
          </option>
        ))}
      </select>
    </label>
  );
}
