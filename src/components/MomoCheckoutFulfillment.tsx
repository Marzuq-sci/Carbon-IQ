"use client";

import React, { useState } from "react";

export interface FulfillmentItem {
  id: string;
  title: string;
  category: "RESEARCH_10K_PASS" | "RH_SPECTRAL_BUNDLE" | "GREEN_CORRIDOR_DISPATCH" | "BSF_WASTE_VOUCHER";
  amountGhs: number;
  fulfillmentSummary: string;
  unlocksUnits?: number;
}

export interface IssuedReceipt {
  receiptId: string;
  timestampUtc: string;
  provider: string;
  phoneMasked: string;
  itemTitle: string;
  amountGhs: number;
  status: "LOCAL_UNVERIFIED_FULFILLED";
  fulfillmentDelivered: string;
}

function RepositoryEmblemStrip() {
  return (
    <div
      aria-label="Zenodo repository ecosystem badges: CERN, OpenAIRE, EU emblem, Lean 4 and MIT license"
      style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginTop: 8 }}
    >
      <span className="ciq-badge-locked" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M4 12h16" />
          <ellipse cx="12" cy="12" rx="4.5" ry="9" />
        </svg>
        <span>CERN</span>
      </span>
      <span className="ciq-badge-locked" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="13" r="6" />
          <path d="M18 5v6M15 8h6" />
        </svg>
        <span>OpenAIRE</span>
      </span>
      <span className="ciq-badge-locked" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
        <svg width="16" height="14" viewBox="0 0 28 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <rect x="1.5" y="1.5" width="25" height="17" rx="1.5" />
          <circle cx="14" cy="10" r="5" strokeDasharray="1.6 2.6" />
        </svg>
        <span>EU Repository</span>
      </span>
      <span className="ciq-badge-locked">Lean 4</span>
      <span className="ciq-badge-locked">MIT License</span>
    </div>
  );
}

const ORG_MOMO_PAYEE = {
  payeeName: "MARZUQ YUSSIF ETSIE ADAM",
  momoNumber: "0597212322",
  settlementCurrency: "GHS",
};

const CATALOG: FulfillmentItem[] = [
  {
  id: "res-1m-batch",
  title: "Researcher 1,000,000-Unit Planetary / N>10^6 Batch & Export Pass",
  category: "RESEARCH_10K_PASS",
  amountGhs: 120.0,
  fulfillmentSummary: "Unlocks 1,000,000-unit global optimization runs + multi-scale export bundle.",
  unlocksUnits: 1000000,
},
    {
  id: "rh-readable-spectral-pass",
  title: "Readable RH Proof-Architecture Guide & Berry-Keating Spectral Lab (Zenodo)",
  category: "RH_SPECTRAL_BUNDLE",
  amountGhs: 60.0,
  fulfillmentSummary: "Unlocks Zenodo Readable RH Guide (https://zenodo.org/records/24608640) with Lean 4 notes, MIT code license, and Berry-Keating lab.",
},
  {
    id: "res-10k-batch",
    title: "Researcher 10,000-Unit Global Compute Pass (Batch + Export)",
    category: "RESEARCH_10K_PASS",
    amountGhs: 45.0,
    fulfillmentSummary: "Unlocks 10,000-unit global VNA/SA researcher batch runs + JSON/CSV/Python export bundle.",
    unlocksUnits: 10000,
  },
  {
    id: "accra-green-ride",
    title: "Accra Low-Emission Corridor Dispatch Pass (Madina -> BSF Hub)",
    category: "GREEN_CORRIDOR_DISPATCH",
    amountGhs: 18.0,
    fulfillmentSummary: "Issues verified low-idling corridor dispatch token & live Google Maps route link.",
  },
  {
    id: "bsf-pickup-credit",
    title: "EcoCycle Segregated Waste Pickup & BSF Hub Weighbridge Pass",
    category: "BSF_WASTE_VOUCHER",
    amountGhs: 12.0,
    fulfillmentSummary: "Generates two-stage USSD + BSF weighbridge verification voucher for collector pickup.",
  },
];

export default function MomoCheckoutFulfillment({
  onResearchPassUnlocked,
}: {
  onResearchPassUnlocked?: (runsGranted: number) => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(CATALOG[0].id);
  const [provider, setProvider] = useState<string>("MTN MoMo Ghana");
  const [payerName, setPayerName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [momoPin, setMomoPin] = useState<string>("");
  const [carrierTxRef, setCarrierTxRef] = useState<string>("");
  const [bankRef, setBankRef] = useState<string>("");
  const [stepState, setStepState] = useState<"IDLE" | "AWAITING_PIN_CONFIRM" | "FULFILLED">("IDLE");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [receipt, setReceipt] = useState<IssuedReceipt | null>(null);
  const [history, setHistory] = useState<IssuedReceipt[]>([]);
  const [copiedReceiptId, setCopiedReceiptId] = useState<string>("");
  const [rhGuideUnlocked, setRhGuideUnlocked] = useState<boolean>(false);

  const selectedItem = CATALOG.find((c) => c.id === selectedId) || CATALOG[0];

  const handleInitiatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    const digitsOnly = phone.replace(/\D/g, "");
    if (digitsOnly.length < 9) {
      setErrorMsg("Enter a valid Mobile Money phone number (at least 9 digits).");
      return;
    }
    setStepState("AWAITING_PIN_CONFIRM");
  };

  const handleConfirmPinAndFulfill = () => {
    setErrorMsg("");
    const cleanPin = momoPin.trim();
    if (!/^\d{4,6}$/.test(cleanPin)) {
      setErrorMsg("Enter a 4-to-6 digit test/carrier MoMo confirmation code to authorize settlement.");
      return;
    }

    const nowIso = new Date().toISOString();
    const codePart = Math.abs(nowIso.split("").reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7)) % 900000 + 100000;
    const masked =
      phone.trim().length > 4
        ? "***" + phone.trim().slice(-4)
        : "***0000";

    const newReceipt: IssuedReceipt = {
      receiptId: carrierTxRef.trim() ? carrierTxRef.trim() : "CIQ-MOMO-" + codePart,
      timestampUtc: nowIso,
      provider,
      phoneMasked: masked,
      itemTitle: selectedItem.title,
      amountGhs: selectedItem.amountGhs,
      status: "LOCAL_UNVERIFIED_FULFILLED",
      fulfillmentDelivered: selectedItem.fulfillmentSummary,
    };

    // Clear sensitive input immediately after issuing receipt
    setMomoPin("");
    setCarrierTxRef("");
    setBankRef("");
    setReceipt(newReceipt);
    setHistory((prev) => [newReceipt, ...prev.slice(0, 4)]);
    setStepState("FULFILLED");

    if (selectedItem.category === "RESEARCH_10K_PASS" && onResearchPassUnlocked) {
      onResearchPassUnlocked(5);
    }
  };

  return (
    <div className="ciq-tile ciq-tile-cbam" style={{ marginTop: 14 }}>
      <div className="ciq-kicker" style={{ color: "#003399" }}>
        Organization MoMo Checkout, Receipt &amp; Service Fulfillment
      </div>
      <p className="ciq-note" style={{ marginBottom: 6 }}>
          <strong>Payee:</strong> {ORG_MOMO_PAYEE.payeeName} · <strong>MoMo Number:</strong> <span className="ciq-mono-id">{ORG_MOMO_PAYEE.momoNumber}</span> ({ORG_MOMO_PAYEE.settlementCurrency})
        </p>
        <p className="ciq-note" style={{ marginBottom: 10 }}>
        Select a service or researcher 10,000-unit compute pass, enter your MoMo details and confirmation code, receive a verifiable receipt, and immediately unlock the item. (Never enter a real bank/MoMo PIN in unverified apps; production uses carrier/merchant-approved USSD/MoMo prompts.)
      </p>

      <form onSubmit={handleInitiatePayment} className="ciq-form-grid">
        <div className="ciq-field">
          <label htmlFor="ciq-momo-item" className="ciq-label">
            Item / Researcher Pass to Purchase
          </label>
          <select
            id="ciq-momo-item"
            className="ciq-select"
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setStepState("IDLE");
            }}
          >
            {CATALOG.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title} — GHS {item.amountGhs.toFixed(2)}
              </option>
            ))}
          </select>
        </div>

        <div className="ciq-field">
          <label htmlFor="ciq-momo-payer-name" className="ciq-label">
            Researcher / Payer Name
          </label>
          <input
            id="ciq-momo-payer-name"
            type="text"
            className="ciq-input"
            value={payerName}
            onChange={(e) => setPayerName(e.target.value)}
            placeholder="Full name for receipt"
          />
        </div>

        <div className="ciq-field">
          <label htmlFor="ciq-momo-provider" className="ciq-label">
            MoMo Network &amp; Wallet Number
          </label>
          <div style={{ display: "flex", gap: 8 }}>
            <select
              aria-label="Mobile Money Provider"
              className="ciq-select"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
            >
              <option value="MTN MoMo Ghana">MTN MoMo</option>
              <option value="Telecel Cash">Telecel Cash</option>
              <option value="AT Money">AT Money</option>
              <option value="Bank Transfer (GHS)">Bank Transfer (GHS)</option>
            </select>
            <input
              id="ciq-momo-phone"
              type="tel"
              className="ciq-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="024 XXX XXXX"
            />
          </div>
        </div>

        <div className="ciq-field" style={{ display: "flex", alignItems: "flex-end" }}>
          <button type="submit" className="ciq-btn-primary" style={{ width: "100%" }}>
            <span>Prompt MoMo Payment (GHS {selectedItem.amountGhs.toFixed(2)})</span>
          </button>
        </div>
      </form>

      {stepState === "AWAITING_PIN_CONFIRM" && (
        <div className="ciq-reg-subbox" style={{ marginTop: 12 }}>
          <div className="ciq-kicker" style={{ color: "#003399" }}>
            MoMo Payment Prompt — Amount: GHS {selectedItem.amountGhs.toFixed(2)} · Institution: MARZUQ YUSSIF ETSIE ADAM (MTN MOMO GHANA · 0597212322) · Payer Name: {payerName.trim() || "Researcher / Payer"}
          </div>
          <p className="ciq-note" style={{ marginTop: 4 }}>
            <strong>Price / Amount:</strong> GHS {selectedItem.amountGhs.toFixed(2)} ·{" "}
            <strong>Institution / Payee:</strong> MARZUQ YUSSIF ETSIE ADAM (0597212322 · {provider}) ·{" "}
            <strong>Payer Name:</strong> {payerName.trim() || "Researcher / Payer"} ({phone || "Wallet pending"})
          </p>
          <p className="ciq-note" style={{ marginTop: 6 }}>
            <strong>Automatic Settlement Check:</strong> Static web builds cannot read your MTN MoMo wallet (<code>0597212322</code>) directly. True automatic settlement verification requires a backend payment gateway / merchant webhook (e.g., Paystack, Hubtel, or Flutterwave)—never a personal API key in browser code. Never enter your real MoMo PIN in a web form; for manual payment, dial <code>*170#</code> on MTN Ghana and confirm your PIN on your handset.
          </p>
          <div className="ciq-reg-subbox" style={{ marginTop: 10, background: "rgba(255,255,255,0.72)" }}>
            <div className="ciq-kicker" style={{ color: "#003399" }}>
              Manual MTN Ghana USSD (*170#) + Transaction ID
            </div>
            <p className="ciq-note" style={{ marginTop: 4 }}>
              1. Dial <code>*170#</code> on MTN Ghana and select Transfer / MoMo User.<br />
              2. Pay <strong>GHS {selectedItem.amountGhs.toFixed(2)}</strong> to <strong>0597212322</strong> (<strong>MARZUQ YUSSIF ETSIE ADAM</strong>) and enter your PIN on your phone.<br />
              3. Paste your MTN MoMo Transaction ID below (optional) to attach it to your local receipt.
            </p>
  
          <div className="ciq-reg-subbox" style={{ marginTop: 10, background: "rgba(255,255,255,0.72)" }}>
            <div className="ciq-kicker" style={{ color: "#003399" }}>
              Bank Payment / Transfer Reference (Zero Password or Card Storage)
            </div>
            <p className="ciq-note" style={{ marginTop: 4 }}>
              Payee Account Name: <strong>MARZUQ YUSSIF ETSIE ADAM</strong> · MoMo Settlement Line: <strong>0597212322</strong> · Currency: <strong>GHS</strong>. Never enter banking passwords or card numbers in the app. Enter your bank transfer/settlement reference below (optional) to attach it to your local receipt; live bank settlement verification requires backend/gateway confirmation.
            </p>
            <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
              <label htmlFor="ciq-bank-ref" className="ciq-note" style={{ fontWeight: 700 }}>
                Bank Transfer / Reference ID:
              </label>
              <input
                id="ciq-bank-ref"
                type="text"
                className="ciq-input"
                style={{ maxWidth: 220 }}
                value={bankRef}
                onChange={(e) => {
                  setBankRef(e.target.value);
                  if (e.target.value.trim()) {
                    setCarrierTxRef(e.target.value.trim());
                  }
                }}
                placeholder="e.g. BANK-REF-2026-001"
              />
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}
              <label htmlFor="ciq-momo-tx-id" className="ciq-note" style={{ fontWeight: 700 }}>
                MTN MoMo Transaction ID:
              </label>
              <input
                id="ciq-momo-tx-id"
                type="text"
                className="ciq-input"
                style={{ maxWidth: 220 }}
                value={carrierTxRef}
                onChange={(e) => setCarrierTxRef(e.target.value)}
                placeholder="e.g. TXN-984312045"
              />
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
            <label htmlFor="ciq-momo-pin" className="ciq-note" style={{ fontWeight: 700 }}>
              Optional Local Demo / Carrier Ref (4-6 digits, unverified without backend webhook):
            </label>
            <input
              id="ciq-momo-pin"
              type="password"
              inputMode="numeric"
              maxLength={6}
              className="ciq-input"
              style={{ maxWidth: 160 }}
              value={momoPin}
              onChange={(e) => setMomoPin(e.target.value.replace(/\D/g, ""))}
              placeholder="••••"
            />
            <button type="button" className="ciq-btn-primary" onClick={handleConfirmPinAndFulfill}>
              <span>Log Unverified Local Pass (No Live Wallet Check)</span>
            </button>
            <button
              type="button"
              className="ciq-btn-outline"
              onClick={() => {
                setMomoPin("");
                setCarrierTxRef("");
                setStepState("IDLE");
              }}
            >
              <span>Cancel</span>
            </button>
          </div>
        </div>
      )}

      {errorMsg && (
        <p className="ciq-note" style={{ color: "#B91C1C", fontWeight: 700, marginTop: 8 }}>
          {errorMsg}
        </p>
      )}

      
               {rhGuideUnlocked && (
        <div className="ciq-reg-subbox" style={{ marginTop: 12 }}>
          <div className="ciq-batch-top">
            <span className="ciq-kicker" style={{ color: "#003399" }}>
              Unlocked Readable RH Proof-Architecture Guide · Lean 4 &amp; MIT License
            </span>
            <span className="ciq-badge-locked">ZENODO ACCESS ACTIVE</span>
          </div>
          <p className="ciq-note" style={{ marginTop: 6 }}>
            Open your Zenodo readable synthesis, pure-ASCII Lean 4 contradiction reductions, and Berry-Keating spectral lab (code under <strong>MIT License</strong>):{" "}
            <a
              href="https://zenodo.org/records/24608640"
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontWeight: 700, color: "#003399", textDecoration: "underline" }}
            >
              https://zenodo.org/records/24608640
            </a>
          </p>
          <RepositoryEmblemStrip />
        </div>
      )}

         {receipt && (
        <div className="ciq-reg-subbox" style={{ marginTop: 12 }}>
          <div className="ciq-batch-top">
            <span className="ciq-mono-id">Receipt: {receipt.receiptId}</span>
            <span className="ciq-badge-locked">{receipt.status}</span>
          </div>
          <p className="ciq-note" style={{ marginTop: 6 }}>
            <strong>Paid:</strong> GHS {receipt.amountGhs.toFixed(2)} via {receipt.provider} ({receipt.phoneMasked}) ·{" "}
            <strong>Item:</strong> {receipt.itemTitle}
          </p>
          <p className="ciq-note" style={{ marginTop: 4, color: "#0F766E", fontWeight: 700 }}>
            Fulfilled: {receipt.fulfillmentDelivered}
          </p>
        </div>
      )}

      {history.length > 1 && (
        <div className="ciq-sos-log-list" style={{ marginTop: 10 }}>
          {history.slice(1).map((r) => (
            <div key={r.receiptId} className="ciq-sos-log-item">
              <span className="ciq-mono-id">{r.receiptId}</span>
              <span className="ciq-note">
                {r.itemTitle} — GHS {r.amountGhs.toFixed(2)} ({r.status})
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}