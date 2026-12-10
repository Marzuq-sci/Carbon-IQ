"use client";

import React, { useState } from "react";
import SosStrandedDrawer from "@/components/v5/SosStrandedDrawer";
import MobileAppDownloadModal from "@/components/v5/MobileAppDownloadModal";
import MultipurposeProofView from "@/components/v5/MultipurposeProofView";
import StreetCoverView from "@/components/v5/StreetCoverView";
import MobilityGroundTruthView, { MoveSheet } from "@/components/v5/MobilityGroundTruthView";
import VaultAndCbamView from "@/components/v5/VaultAndCbamView";
import LabsAndDocsView, { LabSheet } from "@/components/v5/LabsAndDocsView";
import {
  BookDocsIcon,
  DownloadPhoneIcon,
  GlobeTravelIcon,
  LabFlaskIcon,
  SosIcon,
  StreetNavIcon,
  SunMoonIcon,
  VaultIcon,
} from "@/components/v5/V5Icons";
import GlobalCorridorPortability from "@/components/GlobalCorridorPortability";
import EuCbamProvenancePanel from "@/components/EuCbamProvenancePanel";
import QuantumCarbonOptimizer from "@/components/QuantumCarbonOptimizer";
import RsaShorResearchLab from "@/components/RsaShorResearchLab";
import MomoCheckoutFulfillment from "@/components/MomoCheckoutFulfillment";
import { useWave2I18n } from "@/lib/i18nWave2";

type NavTab = "street" | "move" | "vault" | "labs";

type ToastState =
  | { kind: "default" }
  | { kind: "travel" }
  | { kind: "docs" }
  | { kind: "night" }
  | { kind: "day" }
  | { kind: "module"; tab: NavTab }
  | { kind: "custom"; text: string };

export default function CarbonIqAppShell() {
  const { dir, t } = useWave2I18n();
  const [tab, setTab] = useState<NavTab>("street");
  const [moveSheet, setMoveSheet] = useState<MoveSheet>("travel");
  const [labSheet, setLabSheet] = useState<LabSheet>("docs");
  const [nightMode, setNightMode] = useState<boolean>(true);
  const [sosOpen, setSosOpen] = useState<boolean>(false);
  const [appModalOpen, setAppModalOpen] = useState<boolean>(false);
  const [proofOpen, setProofOpen] = useState<boolean>(false);
  const [toastState, setToastState] = useState<ToastState>({ kind: "default" });

  const notifyCustom = (text: string) => setToastState({ kind: "custom", text });

  const tabLabel = (id: NavTab): string => {
    if (id === "street") return t.v5NavStreet;
    if (id === "move") return t.v5NavMove;
    if (id === "vault") return t.v5NavVault;
    return t.v5NavLabs;
  };

  const toastText = (() => {
    switch (toastState.kind) {
      case "default":
        return t.v5ToastDefault;
      case "travel":
        return t.v5ToastTravel;
      case "docs":
        return t.v5ToastDocs;
      case "night":
        return t.v5ToastNight;
      case "day":
        return t.v5ToastDay;
      case "module":
        return `${t.v5ToastActiveModule}: ${tabLabel(toastState.tab)}`;
      case "custom":
        return toastState.text;
    }
  })();

  const openTravelFinland = () => {
    setTab("move");
    setMoveSheet("travel");
    setToastState({ kind: "travel" });
  };

  const openFullDocs = () => {
    setTab("labs");
    setLabSheet("docs");
    setToastState({ kind: "docs" });
  };

  const bgMain = nightMode ? "bg-[#050B14] text-slate-100" : "bg-[#F4F6FA] text-[#0A1628]";
  const muted = nightMode ? "text-slate-400" : "text-slate-600";

  return (
    <div dir={dir} className={`min-h-screen pb-28 transition-colors duration-200 ${bgMain}`}>
      {/* INSTITUTIONAL TOP BAR */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          nightMode ? "border-[#16233A] bg-[#050B14]/95" : "border-slate-200 bg-white/95"
        }`}
      >
        <div className="ciq-gold-hairline h-0.5 w-full" />
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2.5 sm:px-5 sm:py-3">
          <button
            type="button"
            onClick={() => setTab("street")}
            className="flex min-w-0 items-center gap-2.5 text-start"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#D4AF37]/60 bg-[#0A1628] text-xs font-black text-[#E8C55A] shadow-sm">
              CQ
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-black tracking-tight sm:text-base">
                  CarbonIQ
                </span>
                <span className="hidden rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2 py-0.5 text-[10px] font-bold text-[#E8C55A] sm:inline-block">
                  {t.v5InstBadge}
                </span>
              </div>
              <p className={`truncate text-[11px] ${muted}`}>{toastText}</p>
            </div>
          </button>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSosOpen((v) => !v)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-red-600 px-2.5 text-xs font-black text-white shadow-xs transition hover:bg-red-500"
            >
              <SosIcon size={15} className="h-3.5 w-3.5" />
              <span>{t.v5BtnSos}</span>
            </button>
            <button
              type="button"
              onClick={openTravelFinland}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#D4AF37] px-2.5 text-xs font-black text-[#060D1A] shadow-xs transition hover:bg-[#E5C14B]"
            >
              <GlobeTravelIcon size={15} className="h-3.5 w-3.5" />
              <span>{t.v5BtnTravel}</span>
            </button>
            <button
              type="button"
              onClick={() => setAppModalOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#D4AF37]/50 bg-[#0B1E3D] px-2.5 text-xs font-black text-[#E8C55A] shadow-xs transition hover:bg-[#112A54]"
            >
              <DownloadPhoneIcon size={15} className="h-3.5 w-3.5" />
              <span>{t.v5BtnGetApp}</span>
            </button>
            <button
              type="button"
              onClick={() => setProofOpen(true)}
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-blue-400/50 bg-blue-950/70 px-2.5 text-xs font-black text-blue-200 shadow-xs transition hover:bg-blue-900/70"
            >
              <span>{t.v5BtnProof}</span>
            </button>
            <button
              type="button"
              onClick={openFullDocs}
              className={`hidden h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold md:inline-flex ${
                nightMode
                  ? "border-[#1D2F4D] bg-[#0A1324] text-slate-200 hover:border-[#D4AF37]/60"
                  : "border-slate-300 bg-slate-50 text-slate-800"
              }`}
            >
              <BookDocsIcon size={15} className="h-3.5 w-3.5" />
              <span>{t.v5BtnDocs}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setNightMode((v) => {
                  const next = !v;
                  setToastState({ kind: next ? "night" : "day" });
                  return next;
                });
              }}
              aria-label={nightMode ? t.v5SwitchDayAria : t.v5SwitchNightAria}
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold ${
                nightMode
                  ? "border-[#1D2F4D] bg-[#0A1324] text-slate-200"
                  : "border-slate-300 bg-slate-50 text-slate-800"
              }`}
            >
              <SunMoonIcon nightMode={nightMode} size={15} className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{nightMode ? t.v5BtnDay : t.v5BtnNight}</span>
            </button>
          </div>
        </div>
      </header>

      <SosStrandedDrawer open={sosOpen} onClose={() => setSosOpen(false)} onNotify={notifyCustom} />
      <MultipurposeProofView open={proofOpen} nightMode={nightMode} onClose={() => setProofOpen(false)} />
      <MobileAppDownloadModal
        open={appModalOpen}
        nightMode={nightMode}
        onClose={() => setAppModalOpen(false)}
        onNotify={notifyCustom}
      />

      <main className="mx-auto max-w-5xl px-3 pt-5 sm:px-5 sm:pt-6">
        <section className={tab === "street" ? "block" : "hidden"}>
          <StreetCoverView
            nightMode={nightMode}
            onOpenSos={() => setSosOpen(true)}
            onJumpTravel={openTravelFinland}
            onJumpMove={() => {
              setTab("move");
              setMoveSheet("accra");
            }}
            onJumpVault={() => setTab("vault")}
            onJumpDocs={openFullDocs}
            onNotify={notifyCustom}
          />
        </section>

        <section className={tab === "move" ? "block" : "hidden"}>
          <MobilityGroundTruthView
            nightMode={nightMode}
            activeSheet={moveSheet}
            onSelectSheet={setMoveSheet}
            onOpenSos={() => setSosOpen(true)}
            corridorSlot={<GlobalCorridorPortability />}
            onNotify={notifyCustom}
          />
        </section>

        <section className={tab === "vault" ? "block" : "hidden"}>
          <VaultAndCbamView
            nightMode={nightMode}
            checkoutSlot={<MomoCheckoutFulfillment />}
            cbamSlot={<EuCbamProvenancePanel />}
            onNotify={notifyCustom}
          />
        </section>

        <section className={tab === "labs" ? "block" : "hidden"}>
          <LabsAndDocsView
            nightMode={nightMode}
            activeSheet={labSheet}
            onSelectSheet={setLabSheet}
            quantumSlot={<QuantumCarbonOptimizer />}
            rsaSlot={<RsaShorResearchLab />}
            onNotify={notifyCustom}
          />
        </section>
      </main>

      {/* THUMB-FIRST INSTITUTIONAL BOTTOM NAV */}
      <nav
        aria-label={t.v5NavAria}
        className={`fixed inset-x-0 bottom-0 z-30 border-t backdrop-blur-md ${
          nightMode ? "border-[#16233A] bg-[#050B14]/95" : "border-slate-200 bg-white/95"
        }`}
      >
        <div className="mx-auto grid max-w-xl grid-cols-4 gap-1.5 px-2.5 py-2">
          {(
            [
              ["street", t.v5NavStreet, StreetNavIcon],
              ["move", t.v5NavMove, GlobeTravelIcon],
              ["vault", t.v5NavVault, VaultIcon],
              ["labs", t.v5NavLabs, LabFlaskIcon],
            ] as [NavTab, string, React.ComponentType<{ className?: string; size?: number }>][]
          ).map(([id, label, IconComp]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id);
                setToastState({ kind: "module", tab: id });
              }}
              className={`flex h-12 items-center justify-center gap-1.5 rounded-2xl px-2 text-xs font-black transition ${
                tab === id
                  ? "bg-[#D4AF37] text-[#060D1A] shadow-sm"
                  : nightMode
                  ? "text-slate-300 hover:bg-[#0E1A30]"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <IconComp size={16} className="h-4 w-4 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
