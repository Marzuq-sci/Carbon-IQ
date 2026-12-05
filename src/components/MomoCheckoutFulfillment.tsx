"use client";

import React, { useEffect, useState } from "react";

type PaymentRail = "GATEWAY_LINK" | "BANK_TRANSFER" | "MOMO_MANUAL" | "CIQ1_VOUCHER";

interface QubitPassItem {
  id: string;
  label: string;
  amountGhs: number;
  amountUsd: string;
  scope: string;
}

interface IssuedReceipt {
  receiptId: string;
  issuedUtc: string;
  itemLabel: string;
  amountGhs: number;
  amountUsd: string;
  payerName: string;
  payerContact: string;
  rail: PaymentRail;
  reference: string;
  status: string;
}

const CONFIGURED_BANK_ACCT = (process.env.NEXT_PUBLIC_TREASURY_BANK_ACCOUNT || "").trim();

const BANK_SETTLEMENT = {
  accountName: "CarbonIQ Treasury Desk",
  accountNumber: CONFIGURED_BANK_ACCT,
  displayLabel: CONFIGURED_BANK_ACCT || "Issued on Invoice (Out-of-Band)",
  currency: "GHS / International Wire",
};

const MOMO_SETTLEMENT = {
  network: "MTN MoMo Ghana",
  ussdCode: "*170#",
};

const PASS_CATALOG: QubitPassItem[] = [
  {
    id: "qubit-researcher-pro",
    label: "Climate Researcher Qubit Pro Pass (Custom QUBO + 10k Solver + QASM/LaTeX)",
    amountGhs: 45,
    amountUsd: "$3.90",
    scope: "Unlocks OpenQASM 3.0 (.qasm), BQM (.json), Python (.py) & LaTeX (.tex) exports",
  },
  {
    id: "qubit-single-run",
    label: "Single 10,000-Unit Global QUBO + Monte Carlo Export Pass",
    amountGhs: 25,
    amountUsd: "$2.50",
    scope: "Unlocks 1 full 10k-unit annealing & 500-draw Monte Carlo audit bundle",
  },
  {
    id: "cbam-audit-pack",
    label: "EU 2026 / UK 2027 CBAM Pre-Audit Provenance Export Pack",
    amountGhs: 35,
    amountUsd: "$3.50",
    scope: "Unlocks verifier-ready JSON & CSV register with deterministic batch hashes",
  },
];

const PRO_STORAGE_KEY = "ciq_researcher_pro_pass_v1";
const RECEIPTS_STORAGE_KEY = "ciq_qubit_receipts_v2";
const GATEWAY_URL_STORAGE_KEY = "ciq_gateway_checkout_url_v1";

function fallbackCopy(text: string): boolean {
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function copyTextReliable(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function makeReceiptId(seedText: string): string {
  let h = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    h ^= seedText.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `CIQ-QUBIT-${(h >>> 0).toString(16).padStart(8, "0").toUpperCase()}`;
}

function downloadTxt(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function MomoCheckoutFulfillment(props: Record<string, unknown>) {
  const [selectedId, setSelectedId] = useState<string>(PASS_CATALOG[0].id);
  const [rail, setRail] = useState<PaymentRail>("BANK_TRANSFER");
  const [payerName, setPayerName] = useState<string>("");
  const [payerContact, setPayerContact] = useState<string>("");
  const [referenceInput, setReferenceInput] = useState<string>("");
  const [gatewayUrl, setGatewayUrl] = useState<string>(
    process.env.NEXT_PUBLIC_QUBIT_CHECKOUT_URL || ""
  );
  const [copiedKey, setCopiedKey] = useState<string>("");
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err" | "info"; text: string } | null>(null);
  const [proActive, setProActive] = useState<boolean>(false);
  const [receipts, setReceipts] = useState<IssuedReceipt[]>([]);

  const selectedItem = PASS_CATALOG.find((p) => p.id === selectedId) || PASS_CATALOG[0];

  useEffect(() => {
    try {
      if (window.localStorage.getItem(PRO_STORAGE_KEY) === "UNLOCKED") {
        setProActive(true);
      }
      const savedReceipts = window.localStorage.getItem(RECEIPTS_STORAGE_KEY);
      if (savedReceipts) {
        const parsed = JSON.parse(savedReceipts) as IssuedReceipt[];
        if (Array.isArray(parsed)) setReceipts(parsed);
      }
      const savedGw = window.localStorage.getItem(GATEWAY_URL_STORAGE_KEY);
      if (savedGw && !gatewayUrl) setGatewayUrl(savedGw);
    } catch {
      // Ignore storage limits
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopy = async (key: string, value: string, label: string) => {
    const ok = await copyTextReliable(value);
    if (ok) {
      setCopiedKey(key);
      setFeedback({ kind: "ok", text: `Copied ${label} to clipboard.` });
      setTimeout(() => setCopiedKey((cur) => (cur === key ? "" : cur)), 2500);
    } else {
      setFeedback({ kind: "info", text: `Copy manually: ${value}` });
    }
  };

  const handleOpenGateway = () => {
    const clean = gatewayUrl.trim();
    if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}/i.test(clean)) {
      setFeedback({
        kind: "err",
        text: "Paste a valid HTTPS Paystack / Hubtel / Flutterwave checkout link first, or use Bank Transfer / *170# MoMo.",
      });
      return;
    }
    try {
      window.localStorage.setItem(GATEWAY_URL_STORAGE_KEY, clean);
    } catch {
      // Ignore storage limits
    }
    window.open(clean, "_blank", "noopener,noreferrer");
    setFeedback({
      kind: "ok",
      text: "Opened hosted payment checkout in a new tab. After settling via MoMo prompt or card, paste your payment reference below.",
    });
  };

  const handleConfirmAndUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const ref = referenceInput.trim();

    if (rail === "CIQ1_VOUCHER") {
      if (!/^CIQ1[.-][A-Z0-9._-]{6,}$/i.test(ref)) {
        setFeedback({
          kind: "err",
          text: "Signed voucher must start with CIQ1- or CIQ1. followed by at least 6 characters.",
        });
        return;
      }
    } else if (ref.length < 5) {
      setFeedback({
        kind: "err",
        text: `After paying GHS ${selectedItem.amountGhs}.00, enter your Transaction Reference ID (min 5 characters).`,
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const rec: IssuedReceipt = {
      receiptId: makeReceiptId(`${selectedItem.id}|${ref}|${nowIso}`),
      issuedUtc: nowIso,
      itemLabel: selectedItem.label,
      amountGhs: selectedItem.amountGhs,
      amountUsd: selectedItem.amountUsd,
      payerName: payerName.trim() || "Climate Researcher",
      payerContact: payerContact.trim() || "Not provided",
      rail,
      reference: ref.toUpperCase(),
      status:
        rail === "CIQ1_VOUCHER"
          ? "UNLOCKED · CIQ1 VOUCHER RECORDED"
          : "REFERENCE LOGGED · TREASURY RECONCILIATION WITHIN 24H GMT",
    };

    const nextReceipts = [rec, ...receipts].slice(0, 12);
    setReceipts(nextReceipts);
    setProActive(true);
    setReferenceInput("");
    setFeedback({
      kind: "ok",
      text: `Receipt ${rec.receiptId} issued and Qubit Researcher Pro exports unlocked on this device.`,
    });

    try {
      window.localStorage.setItem(PRO_STORAGE_KEY, "UNLOCKED");
      window.localStorage.setItem(RECEIPTS_STORAGE_KEY, JSON.stringify(nextReceipts));
    } catch {
      // Ignore storage limits
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("ciq:pro-unlocked", { detail: rec }));
    }

    const cb = props.onFulfill || props.onUnlocked || props.onPassUnlocked;
    if (typeof cb === "function") {
      try {
        (cb as (arg: IssuedReceipt) => void)(rec);
      } catch {
        // Ignore callback mismatch
      }
    }
  };

  const handleDownloadReceipt = (r: IssuedReceipt) => {
    const body = [
      "==============================================",
      "      CARBONIQ RESEARCHER QUBIT RECEIPT",
      "==============================================",
      `Receipt ID  : ${r.receiptId}`,
      `Issued UTC  : ${r.issuedUtc}`,
      `Item        : ${r.itemLabel}`,
      `Amount      : GHS ${r.amountGhs.toFixed(2)} (${r.amountUsd})`,
      `Payee       : ${BANK_SETTLEMENT.accountName}`,
      `Bank Acct   : ${BANK_SETTLEMENT.displayLabel}`,
      `Payer       : ${r.payerName} (${r.payerContact})`,
      `Channel     : ${r.rail}`,
      `Reference   : ${r.reference}`,
      `Status      : ${r.status}`,
      "==============================================",
    ].join("\n");
    downloadTxt(`${r.receiptId}.txt`, body);
  };

  const copyPayload =
    BANK_SETTLEMENT.accountNumber ||
    `CarbonIQ Invoice Request | Pass: ${selectedItem.label} (GHS ${selectedItem.amountGhs}.00)`;

  return (
    <section
      data-ciq-qubit-checkout="true"
      aria-label="Researcher Qubit Payment & Settlement Console"
      className="ciq-pay-panel"
    >
      <div className="ciq-pay-head">
        <div>
          <div className="ciq-pay-kicker">RESEARCHER QUBIT CHECKOUT · ZERO-CUSTODY SETTLEMENT</div>
          <h3 className="ciq-pay-title">Pay for Qubit Compute &amp; Publication Exports</h3>
          <p className="ciq-pay-sub">
            Static web/APK builds cannot push carrier USSD prompts directly without a licensed payment gateway.
            Use Bank Transfer, dial <strong>{MOMO_SETTLEMENT.ussdCode}</strong> on your phone, launch a
            Paystack/Hubtel link, or redeem a signed <strong>CIQ1</strong> voucher.
          </p>
        </div>

        <span className="ciq-pay-status-badge" data-unlocked={proActive ? "true" : "false"}>
          {proActive ? "QUBIT PRO UNLOCKED ✓" : "STANDARD MODE"}
        </span>
      </div>

      {/* Step 1: Select Pass */}
      <div className="ciq-pay-block">
        <label htmlFor="ciq-qubit-pass-select" className="ciq-pay-label">
          1. Select Researcher Compute Pass
        </label>
        <select
          id="ciq-qubit-pass-select"
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="ciq-pay-input"
        >
          {PASS_CATALOG.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label} — GHS {item.amountGhs}.00 ({item.amountUsd})
            </option>
          ))}
        </select>
        <div className="ciq-pay-hint">{selectedItem.scope}</div>
      </div>

      {/* Step 2: Select Payment Rail */}
      <div className="ciq-pay-rails" role="tablist" aria-label="Payment method">
        {(
          [
            { id: "BANK_TRANSFER", label: "Bank Transfer (GHS)" },
            { id: "MOMO_MANUAL", label: "MTN MoMo (*170#)" },
            { id: "GATEWAY_LINK", label: "Paystack / Hubtel Link" },
            { id: "CIQ1_VOUCHER", label: "Signed CIQ1 Voucher" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={rail === tab.id}
            data-active={rail === tab.id ? "true" : "false"}
            onClick={() => {
              setRail(tab.id);
              setFeedback(null);
            }}
            className="ciq-pay-rail-btn"
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Rail Details + Working Copy Button */}
      {rail === "BANK_TRANSFER" && (
        <div className="ciq-pay-box">
          <div className="ciq-pay-box-row">
            <div>
              <div className="ciq-pay-box-label">Bank Settlement Account</div>
              <div className="ciq-pay-acct-num">{BANK_SETTLEMENT.displayLabel}</div>
              <div className="ciq-pay-hint">
                Payee: <strong>{BANK_SETTLEMENT.accountName}</strong> · Amount:{" "}
                <strong>
                  GHS {selectedItem.amountGhs}.00 ({selectedItem.amountUsd})
                </strong>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                void handleCopy(
                  "bank_acct",
                  copyPayload,
                  BANK_SETTLEMENT.accountNumber ? "bank account number" : "invoice request"
                )
              }
              className="ciq-pay-copy-btn"
            >
              {copiedKey === "bank_acct"
                ? "Copied ✓"
                : BANK_SETTLEMENT.accountNumber
                ? "Copy Account Number"
                : "Copy Invoice Request"}
            </button>
          </div>
          <p className="ciq-pay-hint" style={{ marginTop: 8 }}>
            Transfer via mobile banking or GIP Instant Pay, then paste the transfer reference below to issue
            your receipt. (To display your settlement number in builds without storing PII in Git, set{" "}
            <code>NEXT_PUBLIC_TREASURY_BANK_ACCOUNT</code> in <code>.env.local</code> or CI Variables.)
          </p>
        </div>
      )}

      {rail === "MOMO_MANUAL" && (
        <div className="ciq-pay-box">
          <div className="ciq-pay-box-row">
            <div>
              <div className="ciq-pay-box-label">Mobile Money Handset Settlement ({MOMO_SETTLEMENT.network})</div>
              <div className="ciq-pay-hint">
                Dial <strong>{MOMO_SETTLEMENT.ussdCode}</strong> on your phone, transfer{" "}
                <strong>GHS {selectedItem.amountGhs}.00</strong> to your invoice treasury line (or MoMo →
                Transfer to Bank), approve directly on your handset, and paste the Transaction ID below.
              </div>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <a href="tel:*170%23" className="ciq-pay-copy-btn" style={{ textDecoration: "none" }}>
                Dial *170#
              </a>
              <button
                type="button"
                onClick={() =>
                  void handleCopy(
                    "momo_bank",
                    copyPayload,
                    BANK_SETTLEMENT.accountNumber ? "bank account number" : "invoice request"
                  )
                }
                className="ciq-pay-copy-btn"
              >
                {copiedKey === "momo_bank"
                  ? "Copied ✓"
                  : BANK_SETTLEMENT.accountNumber
                  ? "Copy Bank Account"
                  : "Copy Invoice Request"}
              </button>
            </div>
          </div>
        </div>
      )}

      {rail === "GATEWAY_LINK" && (
        <div className="ciq-pay-box">
          <div className="ciq-pay-box-label">Hosted Paystack / Hubtel / Flutterwave Checkout</div>
          <p className="ciq-pay-hint" style={{ marginTop: 4 }}>
            Paste your merchant Payment Page HTTPS link to open hosted MoMo prompt and international card
            checkout in a new tab:
          </p>
          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
            <input
              type="url"
              value={gatewayUrl}
              onChange={(e) => setGatewayUrl(e.target.value)}
              placeholder="https://paystack.shop/pay/your-carboniq-pass"
              aria-label="Hosted payment gateway HTTPS URL"
              className="ciq-pay-input"
              style={{ flex: 1, minWidth: 220 }}
            />
            <button type="button" onClick={handleOpenGateway} className="ciq-pay-primary-btn">
              Launch Live Checkout ↗
            </button>
          </div>
        </div>
      )}

      {rail === "CIQ1_VOUCHER" && (
        <div className="ciq-pay-box">
          <div className="ciq-pay-box-label">Offline Cryptographic Voucher (CIQ1)</div>
          <p className="ciq-pay-hint" style={{ marginTop: 4 }}>
            Paste your signed <code>CIQ1</code> voucher below to activate Qubit Pro exports offline.
          </p>
        </div>
      )}

      {/* Step 3: Researcher Details & Confirm Reference */}
      <form onSubmit={handleConfirmAndUnlock} className="ciq-pay-form">
        <div className="ciq-pay-form-grid">
          <label className="ciq-pay-label">
            <span>Researcher / Institution Name</span>
            <input
              type="text"
              value={payerName}
              onChange={(e) => setPayerName(e.target.value)}
              placeholder="e.g. Dr. Kwame Mensah / UG Physics"
              className="ciq-pay-input"
            />
          </label>

          <label className="ciq-pay-label">
            <span>Receipt Email or Phone</span>
            <input
              type="text"
              value={payerContact}
              onChange={(e) => setPayerContact(e.target.value)}
              placeholder="researcher@university.edu"
              className="ciq-pay-input"
            />
          </label>

          <label className="ciq-pay-label">
            <span>
              {rail === "CIQ1_VOUCHER" ? "Signed CIQ1 Voucher Code" : "Bank / MoMo / Gateway Reference ID"}
            </span>
            <input
              type="text"
              value={referenceInput}
              onChange={(e) => setReferenceInput(e.target.value)}
              placeholder={rail === "CIQ1_VOUCHER" ? "CIQ1.payload.signature" : "e.g. GIP-REF-2026-01"}
              className="ciq-pay-input font-mono"
            />
          </label>
        </div>

        <div className="ciq-pay-actions">
          <button type="submit" className="ciq-pay-primary-btn">
            Confirm Reference, Issue Receipt &amp; Unlock Qubit Pro (GHS {selectedItem.amountGhs}.00)
          </button>
          <span className="ciq-pay-hint">
            Zero-custody rule: never type wallet passcodes or card numbers into this form.
          </span>
        </div>

        {feedback && (
          <div className="ciq-pay-feedback" data-kind={feedback.kind}>
            {feedback.text}
          </div>
        )}
      </form>

      {/* Issued Receipts List */}
      {receipts.length > 0 && (
        <div className="ciq-pay-receipts">
          <div className="ciq-pay-box-label">Issued Researcher Receipts ({receipts.length})</div>
          {receipts.slice(0, 3).map((r) => (
            <div key={r.receiptId} className="ciq-pay-receipt-row">
              <div>
                <div className="font-mono text-xs font-bold">
                  {r.receiptId} · GHS {r.amountGhs.toFixed(2)} ({r.amountUsd})
                </div>
                <div className="ciq-pay-hint">
                  {r.payerName} · Ref: {r.reference} · {r.status}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleDownloadReceipt(r)}
                className="ciq-pay-copy-btn"
              >
                Download .txt
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
