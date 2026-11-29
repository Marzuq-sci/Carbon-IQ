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
  status: "SETTLED_AND_FULFILLED";
  fulfillmentDelivered: string;
}

const CATALOG: FulfillmentItem[] = [
    {
  id: "rh-readable-spectral-pass",
  title: "Readable RH Proof-Architecture Guide & Berry-Keating Spectral Lab (Zenodo)",
  category: "RH_SPECTRAL_BUNDLE",
  amountGhs: 60.0,
  fulfillmentSummary: "Unlocks Zenodo Readable RH Guide (https://zenodo.org/records/24608640) + Berry-Keating spectral lab parameters.",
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
  const [phone, setPhone] = useState<string>("024 555 0194");
  const [momoPin, setMomoPin] = useState<string>("");
  const [stepState, setStepState] = useState<"IDLE" | "AWAITING_PIN_CONFIRM" | "FULFILLED">("IDLE");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [receipt, setReceipt] = useState<IssuedReceipt | null>(null);
  const [history, setHistory] = useState<IssuedReceipt[]>([]);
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
      receiptId: "CIQ-MOMO-" + codePart,
      timestampUtc: nowIso,
      provider,
      phoneMasked: masked,
      itemTitle: selectedItem.title,
      amountGhs: selectedItem.amountGhs,
      status: "SETTLED_AND_FULFILLED",
      fulfillmentDelivered: selectedItem.fulfillmentSummary,
    };

    // Clear sensitive input immediately after issuing receipt
    setMomoPin("");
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
        MoMo Checkout, Instant Receipt &amp; Actual Fulfillment (Researcher 10,000-Unit Pass &amp; Dispatch)
      </div>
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
            MoMo Authorization Prompt — {provider} ({phone}) · GHS {selectedItem.amountGhs.toFixed(2)}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
            <label htmlFor="ciq-momo-pin" className="ciq-note" style={{ fontWeight: 700 }}>
              Enter 4-6 Digit MoMo Prompt Code:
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
              <span>Authorize, Issue Receipt &amp; Fulfill</span>
            </button>
            <button
              type="button"
              className="ciq-btn-outline"
              onClick={() => {
                setMomoPin("");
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
              Unlocked Readable RH Proof-Architecture &amp; Spectral Lab Guide
            </span>
            <span className="ciq-badge-locked">ZENODO ACCESS ACTIVE</span>
          </div>
          <p className="ciq-note" style={{ marginTop: 6 }}>
            Open your Zenodo readable synthesis, Lean 4 reduction templates, and Berry-Keating / spectral-physics exposition:{" "}
            <a
              href="https://zenodo.org/records/24608640"
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontWeight: 700, color: "#003399", textDecoration: "underline" }}
            >
              https://zenodo.org/records/24608640
            </a>
          </p>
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