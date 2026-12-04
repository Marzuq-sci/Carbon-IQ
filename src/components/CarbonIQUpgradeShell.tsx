"use client";
import * as React from "react";
import "../styles/carboniq-tokens.css";
import AdminTreasuryConsole from "./AdminTreasuryConsole";
import LanguageSwitcher from "./LanguageSwitcher";
import { useI18n } from "../lib/i18n";

type ThemeKey = "harmattan" | "obsidian" | "savanna";
type WorkspaceMode = "omni" | "legacy" | "admin";

interface CarbonIQUpgradeShellProps {
  LegacyAppComponent: React.ComponentType;
  OmniAppComponent?: React.ComponentType | null;
}

const THEMES: { id: ThemeKey; label: string }[] = [
  { id: "harmattan", label: "Harmattan Bone" },
  { id: "obsidian", label: "Obsidian Instrument" },
  { id: "savanna", label: "Savanna Pine" },
];

const PITCH_SLIDES = [
  {
    kicker: "01 · SOVEREIGN URBAN TELEMETRY",
    title: "CarbonIQ — Global Carbon Economy & Telemetry OS",
    body: "Non-custodial MRV, multi-language planetary satellite telemetry, and microgrid optimization with offline-first edge continuity.",
    metrics: [
      { label: "Routing Optimization", value: "QUBO + ST-GNN" },
      { label: "Preprint Archive", value: "DOI 10.5281/zenodo.24608640" },
      { label: "Edge Sync Model", value: "O(1) Batch Replay" },
    ],
  },
  {
    kicker: "02 · REGULATORY BOUNDARY",
    title: "Act 987 Non-Custodial Posture & Zero Credential Surface",
    body: "Strict separation from licensed deposit takers, e-money issuers, and payment switches under Act 987. Zero wallet passcode, password, or OTP collection.",
    metrics: [
      { label: "Credential Surface", value: "Zero Passcode / 0 OTP" },
      { label: "Treasury Bank", value: "Absa ****1742 (Invoice)" },
      { label: "Treasury MoMo", value: "MTN ****2322 (Invoice)" },
    ],
  },
  {
    kicker: "03 · CYBER & PAYMENT RESILIENCE",
    title: "CISD 2026, FICSOC Telemetry & Swarm-Safe Limits",
    body: "Engineered for agent-swarm containment across ~900 FICSOC-monitored institutions with idempotent transaction references, bounded velocity caps, and Heritage Series Cedi fallbacks.",
    metrics: [
      { label: "FICSOC Scope", value: "~900 Entities" },
      { label: "Fallback Rail", value: "Heritage Cedi + USSD" },
      { label: "CSA Rapid Desk", value: "292 / 0501603111" },
    ],
  },
  {
    kicker: "04 · CRYPTOGRAPHIC AGILITY",
    title: "Hybrid Post-Quantum & ECDSA Treasury Governance",
    body: "Protects long-lived settlement proofs and MRV audit trails with hybrid PQC readiness and offline-signed ECDSA P-256 unlock tokens.",
    metrics: [
      { label: "KEM Readiness", value: "ML-KEM-768 Hybrid" },
      { label: "Token Verification", value: "ECDSA P-256 Offline" },
      { label: "Key Custody", value: "Offline / RAM-Only" },
    ],
  },
  {
    kicker: "05 · MATHEMATICAL VALIDATION & CIRCULAR MRV",
    title: "Theorem 1, Two-Stage Waste Lock & CBAM Provenance",
    body: "Combines verified QUBO + ST-GNN optimization with a two-stage gate-and-weighbridge anti-fraud lock separating secondary metals from local packaging and air telemetry.",
    metrics: [
      { label: "Preprint Archive", value: "DOI 10.5281/zenodo.24608640" },
      { label: "Anti-Fraud Gate", value: "Gate + Hub Weighbridge Lock" },
      { label: "Provenance Scope", value: "EU / UK CBAM Pre-Audit" },
    ],
  },
];

export const CarbonIQUpgradeShell: React.FC<CarbonIQUpgradeShellProps> = ({
  LegacyAppComponent,
  OmniAppComponent,
}) => {
  const { t, dir } = useI18n();
  const defaultPublicMode: WorkspaceMode = OmniAppComponent ? "omni" : "legacy";

  const [theme, setTheme] = React.useState<ThemeKey>(() => {
    if (typeof window === "undefined") return "harmattan";
    const saved = window.localStorage.getItem("ciq_theme") as ThemeKey | null;
    return saved && ["harmattan", "obsidian", "savanna"].includes(saved) ? saved : "harmattan";
  });

  const [mode, setMode] = React.useState<WorkspaceMode>(() => {
    if (typeof window !== "undefined" && window.location.hash.toLowerCase() === "#admin") {
      return "admin";
    }
    return defaultPublicMode;
  });

  const [deckOpen, setDeckOpen] = React.useState(false);
  const [slideIndex, setSlideIndex] = React.useState(0);

  React.useEffect(() => {
    window.localStorage.setItem("ciq_theme", theme);
  }, [theme]);

  const switchMode = React.useCallback((nextMode: WorkspaceMode) => {
    setMode(nextMode);
    if (typeof window !== "undefined") {
      if (nextMode === "admin") {
        window.history.replaceState(null, "", "#admin");
      } else if (window.location.hash.toLowerCase() === "#admin") {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    }
  }, []);

  React.useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash.toLowerCase() === "#admin") {
        setMode("admin");
      } else if (mode === "admin") {
        setMode(defaultPublicMode);
      }
    };
    const onSecretShortcut = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.altKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        switchMode(mode === "admin" ? defaultPublicMode : "admin");
      }
    };
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("keydown", onSecretShortcut);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("keydown", onSecretShortcut);
    };
  }, [mode, defaultPublicMode, switchMode]);

  React.useEffect(() => {
    if (!deckOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        setSlideIndex((i) => Math.min(i + 1, PITCH_SLIDES.length - 1));
      } else if (e.key === "ArrowLeft") {
        setSlideIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Escape") {
        setDeckOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deckOpen]);

  const currentSlide = PITCH_SLIDES[slideIndex];

  return (
    <div className="ciq-shell" data-ciq-theme={theme} dir={dir}>
      <header className="ciq-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              background: "var(--ciq-signal)",
              display: "inline-block",
            }}
          />
          <strong style={{ fontSize: 13, letterSpacing: "0.04em" }}>CARBONIQ · TELEMETRY OS</strong>
          <span className="ciq-mono" style={{ fontSize: 11, color: "var(--ciq-muted)" }}>
            ACT 987 NON-CUSTODIAL · CISD 2026
          </span>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          <LanguageSwitcher compact />

          <div className="ciq-pill-group">
            {OmniAppComponent && (
              <button
                type="button"
                className={`ciq-btn ${mode === "omni" ? "ciq-btn-active" : ""}`}
                onClick={() => switchMode("omni")}
              >
                {t.upgradedOs}
              </button>
            )}
            <button
              type="button"
              className={`ciq-btn ${mode === "legacy" ? "ciq-btn-active" : ""}`}
              onClick={() => switchMode("legacy")}
            >
              {t.originalApp}
            </button>
          </div>

          <div className="ciq-pill-group">
            {THEMES.map((th) => (
              <button
                key={th.id}
                type="button"
                className={`ciq-btn ${theme === th.id ? "ciq-btn-active" : ""}`}
                onClick={() => setTheme(th.id)}
              >
                {th.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="ciq-btn ciq-btn-active"
            onClick={() => {
              setSlideIndex(0);
              setDeckOpen(true);
            }}
          >
            {t.pitchDeck} ({PITCH_SLIDES.length})
          </button>
        </div>
      </header>

      <main>
        <React.Suspense fallback={<div style={{ padding: 32, textAlign: "center" }}>{t.loading}</div>}>
          {mode === "admin" ? (
            <AdminTreasuryConsole onExitAdmin={() => switchMode(defaultPublicMode)} />
          ) : mode === "omni" && OmniAppComponent ? (
            <OmniAppComponent />
          ) : (
            <LegacyAppComponent />
          )}
        </React.Suspense>
      </main>

      {deckOpen && (
        <section className="ciq-deck-overlay" aria-modal="true" role="dialog" dir={dir}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="ciq-mono" style={{ fontSize: 12, color: "var(--ciq-accent)" }}>
              {currentSlide.kicker}
            </span>
            <button type="button" className="ciq-btn" onClick={() => setDeckOpen(false)}>
              {t.closeEsc}
            </button>
          </div>

          <div className="ciq-card" style={{ maxWidth: 960, width: "100%", margin: "0 auto" }}>
            <h1 style={{ fontSize: 32, lineHeight: 1.15, margin: "0 0 14px 0" }}>{currentSlide.title}</h1>
            <p style={{ fontSize: 16, lineHeight: 1.6, color: "var(--ciq-muted)", margin: 0 }}>{currentSlide.body}</p>
            <div className="ciq-kpi-grid">
              {currentSlide.metrics.map((m) => (
                <div key={m.label} className="ciq-kpi">
                  <div style={{ fontSize: 11, color: "var(--ciq-muted)", marginBottom: 4 }}>{m.label}</div>
                  <div className="ciq-mono" style={{ fontSize: 17, fontWeight: 700 }}>{m.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="ciq-mono" style={{ fontSize: 12, color: "var(--ciq-muted)" }}>
              {slideIndex + 1} / {PITCH_SLIDES.length}
            </span>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="ciq-btn"
                disabled={slideIndex === 0}
                onClick={() => setSlideIndex((i) => Math.max(i - 1, 0))}
              >
                {t.previous}
              </button>
              <button
                type="button"
                className="ciq-btn ciq-btn-active"
                disabled={slideIndex === PITCH_SLIDES.length - 1}
                onClick={() => setSlideIndex((i) => Math.min(i + 1, PITCH_SLIDES.length - 1))}
              >
                {t.nextSlide}
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default CarbonIQUpgradeShell;
