"use client";

import React, { useEffect, useState } from "react";
import {
  storeVerifiedProVoucher,
  verifyCiq1Voucher,
  verifyStoredProVoucher,
} from "../lib/ciq1Voucher";

type PaymentRail = "BANK_TRANSFER" | "MOMO_MANUAL" | "GATEWAY_LINK" | "CIQ1_VOUCHER";

interface QubitPassItem {
  id: string;
  label: string;
  amountGhs: number;
  amountUsd: string;
  scope: string;
}

interface OrderRecord {
  receiptId: string;
  issuedUtc: string;
  itemLabel: string;
  amountGhs: number;
  amountUsd: string;
  payerName: string;
  payerContact: string;
  rail: PaymentRail;
  reference: string;
  status: "PENDING_VERIFICATION" | "VERIFIED_UNLOCKED";
  statusDetail: string;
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

const ORDERS_STORAGE_KEY = "ciq_qubit_orders_v3";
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

function makeOrderId(seedText: string): string {
  let h = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    h ^= seedText.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `CIQ-ORD-${(h >>> 0).toString(16).padStart(8, "0").toUpperCase()}`;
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
  const [verifying, setVerifying] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err" | "info"; text: string } | null>(null);
  const [proActive, setProActive] = useState<boolean>(false);
  const [verifiedVoucherId, setVerifiedVoucherId] = useState<string>("");
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  const selectedItem = PASS_CATALOG.find((p) => p.id === selectedId) || PASS_CATALOG[0];

  useEffect(() => {
    void verifyStoredProVoucher().then((res) => {
      if (res.valid && res.payload) {
        setProActive(true);
        setVerifiedVoucherId(res.payload.id);
      } else {
        setProActive(false);
      }
    });

    try {
      const saved = window.localStorage.getItem(ORDERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as OrderRecord[];
        if (Array.isArray(parsed)) setOrders(parsed);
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
      kind: "info",
      text: "Opened hosted checkout in a new tab. After settling payment, log your reference below or redeem the signed CIQ1. voucher you receive.",
    });
  };

  const persistOrders = (next: OrderRecord[]) => {
    setOrders(next);
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage limits
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ref = referenceInput.trim();

    // STRICT CRYPTOGRAPHIC UNLOCK PATH: Signed ECDSA P-256 CIQ1 Voucher ONLY
    if (rail === "CIQ1_VOUCHER") {
      setVerifying(true);
      setFeedback(null);
      try {
        const res = await verifyCiq1Voucher(ref, { requiredScope: "QUBIT_PRO" });
        if (!res.valid || !res.payload) {
          setFeedback({
            kind: "err",
            text: res.reason || "ECDSA P-256 signature verification failed. Access remains locked.",
          });
          return;
        }

        storeVerifiedProVoucher(ref);
        setProActive(true);
        setVerifiedVoucherId(res.payload.id);

        const rec: OrderRecord = {
          receiptId: res.payload.id,
          issuedUtc: new Date().toISOString(),
          itemLabel: `${selectedItem.label} [${res.payload.scope}]`,
          amountGhs: selectedItem.amountGhs,
          amountUsd: selectedItem.amountUsd,
          payerName: res.payload.holder || payerName.trim() || "Climate Researcher",
          payerContact: payerContact.trim() || "Verified Offline",
          rail: "CIQ1_VOUCHER",
          reference: res.payload.orderRef || res.payload.id,
          status: "VERIFIED_UNLOCKED",
          statusDetail: "VERIFIED · ECDSA P-256 SIGNATURE CONFIRMED OFFLINE",
        };
        persistOrders([rec, ...orders].slice(0, 12));
        setReferenceInput("");
        setFeedback({
          kind: "ok",
          text: `Cryptographic signature verified (${res.payload.id}). Qubit Researcher Pro exports are now unlocked offline.`,
        });

        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("ciq:pro-unlocked", { detail: rec }));
        }
        const cb = props.onFulfill || props.onUnlocked || props.onPassUnlocked;
        if (typeof cb === "function") {
          try {
            (cb as (arg: OrderRecord) => void)(rec);
          } catch {
            // Ignore callback mismatch
          }
        }
      } finally {
        setVerifying(false);
      }
      return;
    }

    // UNVERIFIED REFERENCE PATH: Strictly locked as PENDING_VERIFICATION
    if (ref.length < 5) {
      setFeedback({
        kind: "err",
        text: `After paying GHS ${selectedItem.amountGhs}.00, enter your Transaction Reference ID (min 5 characters) to log a pending verification order.`,
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const pendingOrder: OrderRecord = {
      receiptId: makeOrderId(`${selectedItem.id}|${ref}|${nowIso}`),
      issuedUtc: nowIso,
      itemLabel: selectedItem.label,
      amountGhs: selectedItem.amountGhs,
      amountUsd: selectedItem.amountUsd,
      payerName: payerName.trim() || "Climate Researcher",
      payerContact: payerContact.trim() || "Not provided",
      rail,
      reference: ref.toUpperCase(),
      status: "PENDING_VERIFICATION",
      statusDetail: "LOCKED · PENDING TREASURY CONFIRMATION (REQUIRES SIGNED CIQ1 VOUCHER TO UNLOCK)",
    };

    persistOrders([pendingOrder, ...orders].slice(0, 12));
    setReferenceInput("");
    setFeedback({
      kind: "info",
      text: `Order ${pendingOrder.receiptId} logged as PENDING VERIFICATION. Exports stay strictly locked until treasury confirms your payment and sends your signed CIQ1. voucher.`,
    });
  };

  const formatVerificationRequest = (r: OrderRecord) =>
    `CarbonIQ Payment Verification Request | Order: ${r.receiptId} | Pass: ${r.itemLabel} (GHS ${r.amountGhs}.00) | Channel: ${r.rail} | Ref: ${r.reference} | Payer: ${r.payerName} (${r.payerContact})`;

  const handleDownloadRecord = (r: OrderRecord) => {
    const body = [
      "==============================================",
      r.status === "VERIFIED_UNLOCKED"
        ? "   CARBONIQ VERIFIED QUBIT RECEIPT (ECDSA)"
        : "  CARBONIQ PENDING ORDER (PAYMENT UNVERIFIED)",
      "==============================================",
      `Order / ID  : ${r.receiptId}`,
      `Timestamp   : ${r.issuedUtc}`,
      `Item        : ${r.itemLabel}`,
      `Amount      : GHS ${r.amountGhs.toFixed(2)} (${r.amountUsd})`,
      `Payee       : ${BANK_SETTLEMENT.accountName}`,
      `Bank Acct   : ${BANK_SETTLEMENT.displayLabel}`,
      `Payer       : ${r.payerName} (${r.payerContact})`,
      `Channel     : ${r.rail}`,
      `Reference   : ${r.reference}`,
      `Status      : ${r.statusDetail}`,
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
      aria-label="Researcher Qubit Payment & ECDSA Verification Console"
      className="ciq-pay-panel"
    >
      <div className="ciq-pay-head">
        <div>
          <div className="ciq-pay-kicker">
            STRICT PRE-FULFILLMENT GATE · ECDSA P-256 OFFLINE VOUCHER VERIFICATION
          </div>
          <h3 className="ciq-pay-title">Pay for Qubit Compute &amp; Verify Before Unlocking</h3>
          <p className="ciq-pay-sub">
            Unverified Bank or <strong>{MOMO_SETTLEMENT.ussdCode}</strong> MoMo references are logged strictly as{" "}
            <strong>PENDING VERIFICATION</strong> and do not unlock downloads. Once treasury confirms
            settlement, redeem your signed <strong>CIQ1.</strong> voucher to unlock offline via ECDSA P-256.
          </p>
        </div>

        <span className="ciq-pay-status-badge" data-unlocked={proActive ? "true" : "false"}>
          {proActive ? `VERIFIED (${verifiedVoucherId || "ECDSA"}) ✓` : "LOCKED · PENDING VOUCHER"}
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

      {/* Step 2: Select Payment or Verification Rail */}
      <div className="ciq-pay-rails" role="tablist" aria-label="Payment or verification rail">
        {(
          [
            { id: "BANK_TRANSFER", label: "1. Bank Transfer (GHS)" },
            { id: "MOMO_MANUAL", label: "2. MTN MoMo (*170#)" },
            { id: "GATEWAY_LINK", label: "3. Paystack / Hubtel" },
            { id: "CIQ1_VOUCHER", label: "4. Redeem Signed CIQ1 Voucher ✓" },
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
            After paying, log your bank reference below to generate a <strong>PENDING</strong> order ID.
            Exports unlock once you paste the signed <code>CIQ1.</code> voucher issued after deposit confirmation.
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
                <strong>GHS {selectedItem.amountGhs}.00</strong> via your invoice treasury details (or MoMo →
                Transfer to Bank), approve on your handset, and submit the Transaction Reference below to log a
                pending verification order.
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
            Paste your merchant Payment Page HTTPS link to launch hosted MoMo prompt and international card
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
          <div className="ciq-pay-box-label">Cryptographic ECDSA P-256 Voucher Verification (Offline)</div>
          <p className="ciq-pay-hint" style={{ marginTop: 4 }}>
            Paste the signed <code>CIQ1.&lt;payload&gt;.&lt;signature&gt;</code> token issued after payment
            confirmation. Your browser verifies the NIST P-256 signature locally via WebCrypto before
            unlocking downloads.
          </p>
        </div>
      )}

      {/* Step 3: Submit Pending Order OR Cryptographically Verify CIQ1 Voucher */}
      <form onSubmit={(e) => void handleSubmit(e)} className="ciq-pay-form">
        <div className="ciq-pay-form-grid">
          <label className="ciq-pay-label">
            <span>Researcher / Institution Name</span>
            <input
              type="text"
              value={payerName}
              onChange={(e) => setPayerName(e.target.value)}
              placeholder="e.g. University Climate Physics Lab"
              className="ciq-pay-input"
            />
          </label>

          <label className="ciq-pay-label">
            <span>Receipt Email or Institutional Contact</span>
            <input
              type="text"
              value={payerContact}
              onChange={(e) => setPayerContact(e.target.value)}
              placeholder="researcher@institution.edu"
              className="ciq-pay-input"
            />
          </label>

          <label className="ciq-pay-label">
            <span>
              {rail === "CIQ1_VOUCHER"
                ? "Signed CIQ1.<payload>.<signature> Voucher"
                : "Bank / MoMo / Gateway Reference ID"}
            </span>
            <input
              type="text"
              value={referenceInput}
              onChange={(e) => setReferenceInput(e.target.value)}
              placeholder={
                rail === "CIQ1_VOUCHER"
                  ? "CIQ1.eyJ2IjoxLC...signature"
                  : "e.g. GIP-REF-2026-01"
              }
              className="ciq-pay-input font-mono"
            />
          </label>
        </div>

        <div className="ciq-pay-actions">
          <button type="submit" disabled={verifying} className="ciq-pay-primary-btn">
            {verifying
              ? "Verifying ECDSA P-256 Signature..."
              : rail === "CIQ1_VOUCHER"
              ? "Verify Signature & Unlock Qubit Pro Offline ✓"
              : `Log Pending Order (Locked Until Verified · GHS ${selectedItem.amountGhs}.00)`}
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

      {/* Pending & Verified Order History */}
      {orders.length > 0 && (
        <div className="ciq-pay-receipts">
          <div className="ciq-pay-box-label">Logged Orders &amp; Verified Receipts ({orders.length})</div>
          {orders.slice(0, 4).map((r) => (
            <div key={r.receiptId} className="ciq-pay-receipt-row">
              <div>
                <div className="font-mono text-xs font-bold">
                  {r.receiptId} · {r.status === "VERIFIED_UNLOCKED" ? "VERIFIED ✓" : "PENDING LOCK"} · GHS{" "}
                  {r.amountGhs.toFixed(2)}
                </div>
                <div className="ciq-pay-hint">
                  {r.payerName} · Ref: {r.reference} · {r.statusDetail}
                </div>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {r.status === "PENDING_VERIFICATION" && (
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopy(`req_${r.receiptId}`, formatVerificationRequest(r), "verification request")
                    }
                    className="ciq-pay-copy-btn"
                  >
                    {copiedKey === `req_${r.receiptId}` ? "Copied Request ✓" : "Copy Request"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDownloadRecord(r)}
                  className="ciq-pay-copy-btn"
                >
                  Download .txt
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
