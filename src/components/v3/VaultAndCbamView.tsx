"use client";

import React, { useState } from "react";

type VaultSheet = "payee" | "checkout" | "cbam";

const ABSA_BANK_NAME = process.env.NEXT_PUBLIC_ABSA_BANK_NAME || "Absa Bank Ghana";
const ABSA_ACCOUNT_NAME = process.env.NEXT_PUBLIC_ABSA_ACCOUNT_NAME || "CarbonIQ Institutional Treasury";
const ABSA_ACCOUNT_NO = process.env.NEXT_PUBLIC_ABSA_ACCOUNT_NO || "****1742 (Verified Treasury Ref)";
const MOMO_LINE = process.env.NEXT_PUBLIC_MOMO_LINE || "****2322 (Verified Treasury Ref)";

export default function VaultAndCbamView({
  nightMode,
  checkoutSlot,
  cbamSlot,
  onNotify,
}: {
  nightMode: boolean;
  checkoutSlot: React.ReactNode;
  cbamSlot: React.ReactNode;
  onNotify: (msg: string) => void;
}) {
  const [sheet, setSheet] = useState<VaultSheet>("payee");

  const card = nightMode
    ? "border-slate-800/90 bg-[#0C1322] text-slate-100"
    : "border-slate-200 bg-white text-[#0B1B36]";
  const inner = nightMode
    ? "border-slate-800 bg-[#080E1A] text-slate-200"
    : "border-slate-200/80 bg-[#F7F9FD] text-slate-700";
  const muted = nightMode ? "text-slate-400" : "text-slate-600";

  const copyVal = async (label: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      onNotify(`Copied ${label}: ${val}`);
    } catch {
      onNotify(`${label}: ${val}`);
    }
  };

  return (
    <div className="space-y-4">
      <div className={`rounded-2xl border p-1.5 ${card}`}>
        <div className="grid grid-cols-3 gap-1">
          {(
            [
              ["payee", "Absa & MoMo"],
              ["checkout", "Pass Checkout"],
              ["cbam", "EU CBAM Ledger"],
            ] as [VaultSheet, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSheet(id)}
              className={`h-10 rounded-xl text-xs font-extrabold transition ${
                sheet === id
                  ? "bg-[#003399] text-[#FFCC00]"
                  : nightMode
                  ? "text-slate-300 hover:bg-slate-800"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className={sheet === "payee" ? "block space-y-4" : "hidden"}>
        <div className={`rounded-3xl border p-5 space-y-4 ${card}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFCC00]">
                Non-Custodial Settlement (Act 987 Boundary)
              </div>
              <h2 className="mt-1 text-lg font-black">{ABSA_ACCOUNT_NAME}</h2>
            </div>
            <span className="rounded-full bg-[#003399] px-3 py-1 text-[11px] font-bold text-[#FFCC00]">
              Zero PINs · Zero Deposits
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className={`rounded-2xl border p-4 ${inner}`}>
              <div className={`text-[11px] font-bold uppercase ${muted}`}>{ABSA_BANK_NAME}</div>
              <div className="mt-1 font-mono text-lg font-black">{ABSA_ACCOUNT_NO}</div>
              <div className={`mt-0.5 text-[11px] ${muted}`}>{ABSA_ACCOUNT_NAME}</div>
              <button
                type="button"
                onClick={() => copyVal("Absa Account", ABSA_ACCOUNT_NO)}
                className="mt-3 h-9 rounded-xl bg-[#FFCC00] px-3.5 text-xs font-black text-slate-950"
              >
                Copy Account No
              </button>
            </div>

            <div className={`rounded-2xl border p-4 ${inner}`}>
              <div className={`text-[11px] font-bold uppercase ${muted}`}>MTN MoMo Ghana (GHS)</div>
              <div className="mt-1 font-mono text-lg font-black">{MOMO_LINE}</div>
              <div className={`mt-0.5 text-[11px] ${muted}`}>{ABSA_ACCOUNT_NAME}</div>
              <button
                type="button"
                onClick={() => copyVal("MTN MoMo", MOMO_LINE)}
                className="mt-3 h-9 rounded-xl bg-[#003399] px-3.5 text-xs font-black text-[#FFCC00]"
              >
                Copy MoMo Line
              </button>
            </div>
          </div>

          <div className={`rounded-2xl border p-4 text-xs leading-relaxed ${inner}`}>
            <strong>Dual-PQC Vault Posture:</strong> Client envelopes use{" "}
            <code className="font-mono">ML-KEM-768 + QCSD-3328 + HKDF-SHA-512 + AES-256-GCM</code>.
            Private keys remain strictly offline in{" "}
            <code className="font-mono">secrets/carboniq-private-keys.enc.json</code> and never ship
            in Git or browser bundles.
          </div>
        </div>
      </div>

      <div className={sheet === "checkout" ? "block" : "hidden"}>
        <div className={`rounded-3xl border p-4 ${card}`}>{checkoutSlot}</div>
      </div>

      <div className={sheet === "cbam" ? "block" : "hidden"}>{cbamSlot}</div>
    </div>
  );
}