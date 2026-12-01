"use client";

import React, { useState } from "react";
import SosStrandedDrawer from "@/components/v5/SosStrandedDrawer";
import StreetCoverView from "@/components/v5/StreetCoverView";
import MobilityGroundTruthView, { MoveSheet } from "@/components/v5/MobilityGroundTruthView";
import VaultAndCbamView from "@/components/v5/VaultAndCbamView";
import LabsAndDocsView, { LabSheet } from "@/components/v5/LabsAndDocsView";
import GlobalCorridorPortability from "@/components/GlobalCorridorPortability";
import EuCbamProvenancePanel from "@/components/EuCbamProvenancePanel";
import QuantumCarbonOptimizer from "@/components/QuantumCarbonOptimizer";
import RsaShorResearchLab from "@/components/RsaShorResearchLab";
import MomoCheckoutFulfillment from "@/components/MomoCheckoutFulfillment";

type NavTab = "street" | "move" | "vault" | "labs";

export default function CarbonIqAppShell() {
  const [tab, setTab] = useState<NavTab>("street");
  const [moveSheet, setMoveSheet] = useState<MoveSheet>("travel");
  const [labSheet, setLabSheet] = useState<LabSheet>("docs");
  const [nightMode, setNightMode] = useState<boolean>(true);
  const [sosOpen, setSosOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string>("CarbonIQ v5 · Stranded SOS · Accra & Finland Ready");

  const openTravelFinland = () => {
    setTab("move");
    setMoveSheet("travel");
    setToast("Traveler & Finland Arrival Hub");
  };

  const openFullDocs = () => {
    setTab("labs");
    setLabSheet("docs");
    setToast("Full 9-Chapter Documentation");
  };

  const bgMain = nightMode ? "bg-[#04070E] text-slate-100" : "bg-[#F3F6FB] text-[#0B1B36]";
  const muted = nightMode ? "text-slate-400" : "text-slate-600";

  return (
    <div className={`min-h-screen pb-28 transition-colors duration-150 ${bgMain}`}>
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          nightMode ? "border-slate-800/80 bg-[#04070E]/90" : "border-slate-200/80 bg-white/90"
        }`}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3">
          <button type="button" onClick={() => setTab("street")} className="flex items-center gap-2.5 text-left">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FFCC00] text-xs font-black text-slate-950 shadow-xs">
              v5
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-black tracking-tight sm:text-base">CarbonIQ</span>
                <span className="rounded-full bg-[#003399] px-2 py-0.5 text-[10px] font-bold text-[#FFCC00]">
                  Accra · Finland
                </span>
              </div>
              <p className={`line-clamp-1 text-[11px] ${muted}`}>{toast}</p>
            </div>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSosOpen((v) => !v)}
              className="h-9 rounded-xl bg-rose-600 px-3 text-xs font-black text-white shadow-xs transition hover:bg-rose-500"
            >
              SOS
            </button>
            <button
              type="button"
              onClick={openTravelFinland}
              className="h-9 rounded-xl bg-[#FFCC00] px-2.5 text-xs font-black text-slate-950 shadow-xs transition hover:bg-[#f2c200]"
            >
              Travel
            </button>
            <button
              type="button"
              onClick={openFullDocs}
              className="hidden h-9 rounded-xl bg-[#003399] px-2.5 text-xs font-black text-[#FFCC00] shadow-xs transition hover:bg-[#0044B8] sm:inline-flex sm:items-center"
            >
              Docs
            </button>
            <button
              type="button"
              onClick={() => {
                setNightMode((v) => {
                  const next = !v;
                  setToast(next ? "Discreet OLED Night Mode" : "Glare-Proof Day Mode");
                  return next;
                });
              }}
              className={`h-9 rounded-xl border px-2.5 text-xs font-bold ${
                nightMode ? "border-slate-700 bg-slate-900 text-slate-200" : "border-slate-300 bg-slate-50 text-slate-800"
              }`}
            >
              {nightMode ? "Day" : "Night"}
            </button>
          </div>
        </div>
      </header>

      <SosStrandedDrawer open={sosOpen} onClose={() => setSosOpen(false)} onNotify={setToast} />

      <main className="mx-auto max-w-5xl px-3 pt-4 sm:px-5 sm:pt-5">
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
            onNotify={setToast}
          />
        </section>

        <section className={tab === "move" ? "block" : "hidden"}>
          <MobilityGroundTruthView
            nightMode={nightMode}
            activeSheet={moveSheet}
            onSelectSheet={setMoveSheet}
            onOpenSos={() => setSosOpen(true)}
            corridorSlot={<GlobalCorridorPortability />}
            onNotify={setToast}
          />
        </section>

        <section className={tab === "vault" ? "block" : "hidden"}>
          <VaultAndCbamView
            nightMode={nightMode}
            checkoutSlot={<MomoCheckoutFulfillment />}
            cbamSlot={<EuCbamProvenancePanel />}
            onNotify={setToast}
          />
        </section>

        <section className={tab === "labs" ? "block" : "hidden"}>
          <LabsAndDocsView
            nightMode={nightMode}
            activeSheet={labSheet}
            onSelectSheet={setLabSheet}
            quantumSlot={<QuantumCarbonOptimizer />}
            rsaSlot={<RsaShorResearchLab />}
            onNotify={setToast}
          />
        </section>
      </main>

      <nav
        aria-label="CarbonIQ Primary Navigation"
        className={`fixed inset-x-0 bottom-0 z-30 border-t backdrop-blur-md ${
          nightMode ? "border-slate-800/90 bg-[#04070E]/95" : "border-slate-200/90 bg-white/95"
        }`}
      >
        <div className="mx-auto grid max-w-xl grid-cols-4 gap-1 px-2 py-2">
          {(
            [
              ["street", "Street"],
              ["move", "Travel & Move"],
              ["vault", "Vault"],
              ["labs", "Labs & Docs"],
            ] as [NavTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id);
                setToast(`Active tab: ${label}`);
              }}
              className={`flex h-12 items-center justify-center rounded-2xl text-xs font-black transition ${
                tab === id
                  ? "bg-[#FFCC00] text-slate-950 shadow-xs"
                  : nightMode
                  ? "text-slate-300 hover:bg-slate-800/80"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
