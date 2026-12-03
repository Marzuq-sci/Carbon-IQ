"use client";

import React, { useState } from "react";

export interface FulfillmentItem {
  id: string;
  title: string;
  category:
    | "RESEARCH_10K_PASS"
    | "ZENODO_RH_GUIDE"
    | "GREEN_CORRIDOR_DISPATCH"
    | "BSF_WASTE_VOUCHER";
  amountGhs: number;
  fulfillmentSummary: string;
  unlocksUnits?: number;
  resourceUrl?: string;
}

export interface IssuedReceipt {
  receiptId: string;
  timestampUtc: string;
  payeeName: string;
  payeeMomo: string;
  payerName: string;
  provider: string;
  phoneMasked: string;
  transactionRef?: string;
  itemTitle: string;
  amountGhs: number;
  status: "LOCAL_UNVERIFIED_FULFILLED";
  fulfillmentDelivered: string;
  resourceUrl?: string;
}

const ORG_MOMO_PAYEE = {
  payeeName: "CarbonIQ Institutional Treasury",
  momoNumber: "****2322 (Verified Treasury Ref)",
  defaultNetwork: "MTN MoMo Ghana",
  settlementCurrency: "GHS",
};

const ZENODO_RH_GUIDE_URL = "https://zenodo.org/records/24608640";

const CATALOG: FulfillmentItem[] = [
  {
    id: "res-10k-batch",
    title: "Researcher 10,000-Unit Global Compute Pass (Batch + Export)",
    category: "RESEARCH_10K_PASS",
    amountGhs: 45.0,
    fulfillmentSummary:
      "Unlocks 5 local 10,000-unit global VNA/SA researcher batch runs + JSON/CSV/Python export bundle.",
    unlocksUnits: 10000,
  },
  {
    id: "zenodo-rh-guide",
    title: "Readable RH Proof-Architecture & Berry-Keating Spectral Lab Guide (Zenodo)",
    category: "ZENODO_RH_GUIDE",
    amountGhs: 25.0,
    fulfillmentSummary:
      "Unlocks direct access to the Zenodo Riemann Hypothesis record (CERN/OpenAIRE, Lean 4 reduction notes, MIT License).",
    resourceUrl: ZENODO_RH_GUIDE_URL,
  },
  {
    id: "accra-green-ride",
    title: "Accra Low-Emission Corridor Dispatch Pass (Madina -> BSF Hub)",
    category: "GREEN_CORRIDOR_DISPATCH",
    amountGhs: 18.0,
    fulfillmentSummary:
      "Issues local low-idling corridor dispatch token & route reference.",
  },
  {
    id: "bsf-pickup-credit",
    title: "EcoCycle Segregated Waste Pickup & BSF Hub Weighbridge Pass",
    category: "BSF_WASTE_VOUCHER",
    amountGhs: 12.0,
    fulfillmentSummary:
      "Generates local USSD + BSF weighbridge verification voucher reference for collector pickup.",
  },
];

export default function MomoCheckoutFulfillment({
  onResearchPassUnlocked,
}: {
  onResearchPassUnlocked?: (runsGranted: number) => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(CATALOG[0].id);
  const [payerName, setPayerName] = useState<string>("");
  const [provider, setProvider] = useState<string>(ORG_MOMO_PAYEE.defaultNetwork);
  const [phone, setPhone] = useState<string>("");
  const [localRefCode, setLocalRefCode] = useState<string>("");
  const [carrierTxRef, setCarrierTxRef] = useState<string>("");
  const [bankRef, setBankRef] = useState<string>("");
  const [stepState, setStepState] = useState<"IDLE" | "AWAITING_CONFIRM" | "FULFILLED">("IDLE");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [receipt, setReceipt] = useState<IssuedReceipt | null>(null);
  const [history, setHistory] = useState<IssuedReceipt[]>([]);
  const [copiedReceiptId, setCopiedReceiptId] = useState<string>("");

  const selectedItem = CATALOG.find((c) => c.id === selectedId) || CATALOG[0];
  const isBankTransfer = provider === "Bank Transfer (GHS)";

  const handleInitiatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!isBankTransfer) {
      const digitsOnly = phone.replace(/\D/g, "");
      if (digitsOnly.length < 9) {
        setErrorMsg("Enter a valid Mobile Money phone number (at least 9 digits), or switch to Bank Transfer (GHS).");
        return;
      }
    }

    setStepState("AWAITING_CONFIRM");
  };

  const handleConfirmAndLogLocalPass = () => {
    setErrorMsg("");
    const cleanCode = localRefCode.trim();
    const combinedTxRef = (isBankTransfer ? bankRef : carrierTxRef || bankRef).trim();

    if (!combinedTxRef && !/^\d{4,6}$/.test(cleanCode)) {
      setErrorMsg(
        "Enter an MTN MoMo / Bank Transfer Reference ID, or a 4-to-6 digit local demo code to log an unverified local pass."
      );
      return;
    }

    const nowIso = new Date().toISOString();
    const codePart =
      (Math.abs(nowIso.split("").reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7)) % 900000) +
      100000;
    const trimmedPhone = phone.trim();
    const masked =
      trimmedPhone.length > 4
        ? "***" + trimmedPhone.slice(-4)
        : isBankTransfer
          ? "BANK-REF"
          : "***0000";

    const newReceipt: IssuedReceipt = {
      receiptId: "CIQ-MOMO-" + codePart,
      timestampUtc: nowIso,
      payeeName: ORG_MOMO_PAYEE.payeeName,
      payeeMomo: ORG_MOMO_PAYEE.momoNumber,
      payerName: payerName.trim() || "Researcher / Payer",
      provider,
      phoneMasked: masked,
      transactionRef: combinedTxRef || undefined,
      itemTitle: selectedItem.title,
      amountGhs: selectedItem.amountGhs,
      status: "LOCAL_UNVERIFIED_FULFILLED",
      fulfillmentDelivered: selectedItem.fulfillmentSummary,
      resourceUrl: selectedItem.resourceUrl,
    };

    setLocalRefCode("");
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
        Organization MoMo &amp; Bank Transfer Checkout (Unverified Local Receipt Flow)
      </div>
      <p className="ciq-note" style={{ marginBottom: 6 }}>
        <strong>Payee:</strong> {ORG_MOMO_PAYEE.payeeName} ·{" "}
        <strong>MTN MoMo Ghana:</strong>{" "}
        <span className="ciq-mono-id">{ORG_MOMO_PAYEE.momoNumber}</span> (
        {ORG_MOMO_PAYEE.settlementCurrency})
      </p>
      <p className="ciq-note" style={{ marginBottom: 10 }}>
        Static web builds cannot read carrier wallets or bank accounts directly. For manual MTN
        MoMo payment, dial <code>*170#</code> on your handset and confirm directly on your phone.
        Institutional bank account details are shared out-of-band on request; never type a wallet
        PIN, banking credential, or card number into a web form.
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
            Payment Channel &amp; Payer Number
          </label>
          <div style={{ display: "flex", gap: 8 }}>
            <select
              id="ciq-momo-provider"
              aria-label="Payment Channel"
              className="ciq-select"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
            >
              <option value="MTN MoMo Ghana">MTN MoMo Ghana</option>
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
              placeholder={isBankTransfer ? "Optional contact phone" : "024 XXX XXXX"}
            />
          </div>
        </div>

        <div className="ciq-field" style={{ display: "flex", alignItems: "flex-end" }}>
          <button type="submit" className="ciq-btn-primary" style={{ width: "100%" }}>
            <span>
              {isBankTransfer
                ? `Open Bank Transfer Reference (GHS ${selectedItem.amountGhs.toFixed(2)})`
                : `Prompt MoMo Payment (GHS ${selectedItem.amountGhs.toFixed(2)})`}
            </span>
          </button>
        </div>
      </form>

      {stepState === "AWAITING_CONFIRM" && (
        <div className="ciq-reg-subbox" style={{ marginTop: 12 }}>
          <div className="ciq-kicker" style={{ color: "#003399" }}>
            Payment Details — Amount: GHS {selectedItem.amountGhs.toFixed(2)} · Payee:{" "}
            {ORG_MOMO_PAYEE.payeeName} ({ORG_MOMO_PAYEE.momoNumber}) · Payer:{" "}
            {payerName.trim() || "Researcher / Payer"}
          </div>
          <p className="ciq-note" style={{ marginTop: 4 }}>
            <strong>Price / Amount:</strong> GHS {selectedItem.amountGhs.toFixed(2)} ·{" "}
            <strong>Channel:</strong> {provider} ·{" "}
            <strong>Payer:</strong> {payerName.trim() || "Researcher / Payer"} (
            {phone.trim() || (isBankTransfer ? "Bank transfer payer" : "Wallet pending")})
          </p>
          <p className="ciq-note" style={{ marginTop: 6 }}>
            <strong>Verification Status:</strong> Local browser clicks do not verify live wallet or
            bank settlement. Automatic confirmation requires a backend merchant webhook (such as
            Paystack, Hubtel, or Flutterwave) rather than client-side keys.
          </p>

          <div
            className="ciq-reg-subbox"
            style={{ marginTop: 10, background: "rgba(255,255,255,0.72)" }}
          >
            <div className="ciq-kicker" style={{ color: "#003399" }}>
              Option A: Manual MTN Ghana USSD (*170#) + Transaction ID
            </div>
            <p className="ciq-note" style={{ marginTop: 4 }}>
              1. Dial <code>*170#</code> on MTN Ghana and select Transfer / MoMo User.
              <br />
              2. Pay <strong>GHS {selectedItem.amountGhs.toFixed(2)}</strong> to{" "}
              <strong>{ORG_MOMO_PAYEE.momoNumber}</strong> (
              <strong>{ORG_MOMO_PAYEE.payeeName}</strong>) and approve directly on your handset.
              <br />
              3. Paste the carrier Transaction ID below (optional) to attach it to your local
              receipt.
            </p>
            <div
              style={{
                display: "flex",
                gap: 8,
                marginTop: 8,
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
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

          <div
            className="ciq-reg-subbox"
            style={{ marginTop: 10, background: "rgba(255,255,255,0.72)" }}
          >
            <div className="ciq-kicker" style={{ color: "#003399" }}>
              Option B: Bank Transfer (GHS) Settlement Reference (Zero Credential Storage)
            </div>
            <p className="ciq-note" style={{ marginTop: 4 }}>
              Payee Name: <strong>{ORG_MOMO_PAYEE.payeeName}</strong> · Currency:{" "}
              <strong>GHS</strong>. Bank account numbers are provided out-of-band on request and
              are not stored in this static build. Paste your transfer reference below to record it
              on your local receipt.
            </p>
            <div
              style={{
                display: "flex",
                gap: 8,
                marginTop: 8,
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              <label htmlFor="ciq-bank-ref" className="ciq-note" style={{ fontWeight: 700 }}>
                Bank Transfer Reference ID:
              </label>
              <input
                id="ciq-bank-ref"
                type="text"
                className="ciq-input"
                style={{ maxWidth: 220 }}
                value={bankRef}
                onChange={(e) => setBankRef(e.target.value)}
                placeholder="e.g. BANK-REF-2026-001"
              />
            </div>
          </div>

          <div
            style={{
              display: "flex",
              gap: 8,
              marginTop: 10,
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <label htmlFor="ciq-momo-pin" className="ciq-note" style={{ fontWeight: 700 }}>
              Optional Local Demo Code (4-6 digits, unverified locally):
            </label>
            <input
              id="ciq-momo-pin"
              type="text"
              inputMode="numeric"
              maxLength={6}
              className="ciq-input"
              style={{ maxWidth: 140 }}
              value={localRefCode}
              onChange={(e) => setLocalRefCode(e.target.value.replace(/\D/g, ""))}
              placeholder="1234"
            />
            <button
              type="button"
              className="ciq-btn-primary"
              onClick={handleConfirmAndLogLocalPass}
            >
              <span>Log Unverified Local Pass (No Live Wallet Check)</span>
            </button>
            <button
              type="button"
              className="ciq-btn-outline"
              onClick={() => {
                setLocalRefCode("");
                setCarrierTxRef("");
                setBankRef("");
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

      {receipt && (
        <div className="ciq-reg-subbox" style={{ marginTop: 12 }}>
          <div className="ciq-batch-top">
            <span className="ciq-mono-id">Receipt: {receipt.receiptId}</span>
            <span className="ciq-badge-locked">{receipt.status}</span>
          </div>
          <p className="ciq-note" style={{ marginTop: 6 }}>
            <strong>Amount:</strong> GHS {receipt.amountGhs.toFixed(2)} via {receipt.provider} (
            {receipt.phoneMasked}) · <strong>Payer:</strong> {receipt.payerName} ·{" "}
            <strong>Payee:</strong> {receipt.payeeName} ({receipt.payeeMomo})
          </p>
          {receipt.transactionRef && (
            <p className="ciq-note" style={{ marginTop: 4 }}>
              <strong>Attached Transfer / Carrier Reference:</strong>{" "}
              <span className="ciq-mono-id">{receipt.transactionRef}</span>
            </p>
          )}
          <p className="ciq-note" style={{ marginTop: 4, color: "#0F766E", fontWeight: 700 }}>
            Local Access Logged: {receipt.fulfillmentDelivered}
          </p>
          {receipt.resourceUrl && (
            <p className="ciq-note" style={{ marginTop: 6 }}>
              <a
                href={receipt.resourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#003399", fontWeight: 700, textDecoration: "underline" }}
              >
                Open Zenodo RH Guide ({receipt.resourceUrl})
              </a>
            </p>
          )}
          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className="ciq-btn-outline"
              onClick={() => {
                const text = JSON.stringify(receipt, null, 2);
                if (typeof navigator !== "undefined" && navigator.clipboard) {
                  navigator.clipboard.writeText(text).catch(() => {});
                }
                setCopiedReceiptId(receipt.receiptId);
              }}
            >
              <span>
                {copiedReceiptId === receipt.receiptId
                  ? "Copied Receipt JSON"
                  : "Copy Receipt JSON"}
              </span>
            </button>
            <button
              type="button"
              className="ciq-btn-outline"
              onClick={() => {
                const blob = new Blob([JSON.stringify(receipt, null, 2)], {
                  type: "application/json",
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = receipt.receiptId + ".json";
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              <span>Download Receipt (.json)</span>
            </button>
            {history.length > 0 && (
              <button
                type="button"
                className="ciq-btn-outline"
                onClick={() => {
                  setHistory([]);
                  setReceipt(null);
                }}
              >
                <span>Clear Receipts</span>
              </button>
            )}
          </div>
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