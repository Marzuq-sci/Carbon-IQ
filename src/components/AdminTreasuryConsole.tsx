"use client";
import * as React from "react";
import {
  TREASURY_PUBLIC_JWK,
  verifyTreasuryUnlockToken,
  type TreasuryUnlockPayload,
} from "../lib/treasuryVerify";

const CATEGORIES = [
  { id: "RESEARCH_10K_PASS", label: "Researcher 10,000-Unit Compute Pass", defaultGhs: 45, defaultRuns: 5 },
  { id: "RH_SPECTRAL_BUNDLE", label: "RH Proof-Architecture & Spectral Bundle", defaultGhs: 60, defaultRuns: 1 },
  { id: "GREEN_CORRIDOR_DISPATCH", label: "Accra Green Corridor Dispatch Pass", defaultGhs: 18, defaultRuns: 1 },
  { id: "BSF_WASTE_VOUCHER", label: "EcoCycle BSF Hub Weighbridge Voucher", defaultGhs: 12, defaultRuns: 1 },
] as const;

function utf8ToBuffer(input: string): ArrayBuffer {
  const encoded = new TextEncoder().encode(input);
  const buf = new ArrayBuffer(encoded.byteLength);
  new Uint8Array(buf).set(encoded);
  return buf;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function randomHex(byteLength: number): string {
  const arr = new Uint8Array(byteLength);
  globalThis.crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function signPayloadObject(
  privateKey: CryptoKey,
  payloadObj: TreasuryUnlockPayload
): Promise<string> {
  const payloadB64 = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(payloadObj)));
  const sigBuf = await globalThis.crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    privateKey,
    utf8ToBuffer(payloadB64)
  );
  return `CIQ1.${payloadB64}.${bytesToBase64Url(new Uint8Array(sigBuf))}`;
}

export default function AdminTreasuryConsole({ onExitAdmin }: { onExitAdmin?: () => void }) {
  const [privateKey, setPrivateKey] = React.useState<CryptoKey | null>(null);
  const [keyLabel, setKeyLabel] = React.useState<string>("");
  const [authError, setAuthError] = React.useState<string>("");
  const [pasteJwk, setPasteJwk] = React.useState<string>("");

  const [orderId, setOrderId] = React.useState<string>("CIQ-ORD-");
  const [category, setCategory] = React.useState<string>(CATEGORIES[0].id);
  const [amountGhs, setAmountGhs] = React.useState<string>("45");
  const [runsGranted, setRunsGranted] = React.useState<string>("5");
  const [singleToken, setSingleToken] = React.useState<string>("");
  const [copyStatus, setCopyStatus] = React.useState<string>("");

  const [batchCount, setBatchCount] = React.useState<string>("25");
  const [cohortLabel, setCohortLabel] = React.useState<string>("UG-ACCRA-2026");
  const [validDays, setValidDays] = React.useState<string>("90");
  const [batchPreview, setBatchPreview] = React.useState<{ orderId: string; token: string }[]>([]);
  const [batchCsv, setBatchCsv] = React.useState<string>("");
  const [batchTxt, setBatchTxt] = React.useState<string>("");
  const [batchFileBase, setBatchFileBase] = React.useState<string>("");

  const [inspectInput, setInspectInput] = React.useState<string>("");
  const [inspectOutput, setInspectOutput] = React.useState<string>("");

  const [localRedeemedCount, setLocalRedeemedCount] = React.useState<number>(() => {
    if (typeof window === "undefined") return 0;
    try {
      const raw = window.localStorage.getItem("ciq_redeemed_tokens_v1");
      return raw ? (JSON.parse(raw) as string[]).length : 0;
    } catch {
      return 0;
    }
  });

  const pubKeyThumbprint = `${(TREASURY_PUBLIC_JWK.x || "").slice(0, 8)}...${(TREASURY_PUBLIC_JWK.y || "").slice(-6)}`;

  const authenticateWithJwkText = async (rawJson: string, sourceLabel: string) => {
    setAuthError("");
    try {
      const parsed = JSON.parse(rawJson) as JsonWebKey;
      if (parsed.kty !== "EC" || parsed.crv !== "P-256" || !parsed.d) {
        setAuthError("Invalid key file. Select your ECDSA P-256 private JWK (must contain 'd').");
        return;
      }
      const subtle = globalThis.crypto?.subtle;
      if (!subtle) {
        setAuthError("Web Crypto API is unavailable in this browser context.");
        return;
      }
      const importedPriv = await subtle.importKey(
        "jwk",
        { ...parsed, key_ops: ["sign"], ext: false },
        { name: "ECDSA", namedCurve: "P-256" },
        false,
        ["sign"]
      );
      const challenge = `ciq-admin-challenge-${randomHex(16)}`;
      const sig = await subtle.sign({ name: "ECDSA", hash: "SHA-256" }, importedPriv, utf8ToBuffer(challenge));
      const embeddedPub = await subtle.importKey(
        "jwk",
        TREASURY_PUBLIC_JWK,
        { name: "ECDSA", namedCurve: "P-256" },
        false,
        ["verify"]
      );
      const ok = await subtle.verify({ name: "ECDSA", hash: "SHA-256" }, embeddedPub, sig, utf8ToBuffer(challenge));
      if (!ok) {
        setAuthError("Key mismatch: this private key does not match this deployment's public treasury key.");
        return;
      }
      setPrivateKey(importedPriv);
      setKeyLabel(sourceLabel);
      setPasteJwk("");
    } catch {
      setAuthError("Could not parse private key JSON. Use secrets/carboniq-treasury-signer.private.jwk.json.");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await authenticateWithJwkText(await file.text(), file.name);
    e.target.value = "";
  };

  const handleLockConsole = () => {
    setPrivateKey(null);
    setKeyLabel("");
    setSingleToken("");
    setBatchPreview([]);
    setBatchCsv("");
    setBatchTxt("");
    setCopyStatus("");
  };

  const handleCategoryChange = (newCat: string) => {
    setCategory(newCat);
    const preset = CATEGORIES.find((c) => c.id === newCat);
    if (preset) {
      setAmountGhs(String(preset.defaultGhs));
      setRunsGranted(String(preset.defaultRuns));
    }
  };

  const handleMintSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!privateKey) return;
    setCopyStatus("");
    const cleanOrder = orderId.trim().toUpperCase();
    if (cleanOrder.length < 6) {
      setCopyStatus("Enter a valid Order ID (e.g. CIQ-ORD-482910).");
      return;
    }
    const token = await signPayloadObject(privateKey, {
      v: 1,
      orderId: cleanOrder,
      category,
      amountGhs: Number(amountGhs) || 0,
      runsGranted: Number(runsGranted) || 1,
      issuedAtUtc: new Date().toISOString(),
      nonce: randomHex(6),
    });
    setSingleToken(token);
  };

  const handleCopySingle = async () => {
    if (!singleToken) return;
    try {
      await navigator.clipboard.writeText(singleToken);
      setCopyStatus("Signed CIQ1 token copied to clipboard.");
    } catch {
      setCopyStatus("Clipboard blocked — manually select and copy the token.");
    }
  };

  const handleMintBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!privateKey) return;
    const count = Math.min(Math.max(parseInt(batchCount, 10) || 1, 1), 200);
    const cleanCohort =
      cohortLabel.trim().toUpperCase().replace(/[^A-Z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || "INSTITUTIONAL";
    const days = parseInt(validDays, 10) || 0;
    const now = new Date();
    const issuedAtUtc = now.toISOString();
    const expiresAtUtc = days > 0 ? new Date(now.getTime() + days * 86400_000).toISOString() : undefined;
    const stamp = issuedAtUtc.replace(/[:.]/g, "-").slice(0, 19);
    const batchId = `BATCH-${cleanCohort}-${stamp.slice(0, 10).replace(/-/g, "")}`;
    const amt = Number(amountGhs) || 0;
    const runs = Number(runsGranted) || 1;

    const csvLines = ["seat_no,order_id,batch_id,cohort,category,amount_ghs,runs_granted,expires_at_utc,unlock_token"];
    const txtLines = [
      "=== CARBONIQ PRE-MINTED INSTITUTIONAL TOKEN BATCH ===",
      `Batch ID    : ${batchId}`,
      `Cohort      : ${cleanCohort}`,
      `Category    : ${category}`,
      `Seats       : ${count}`,
      `Runs / Seat : ${runs}`,
      `Expires UTC : ${expiresAtUtc ?? "No expiration"}`,
      "",
    ];

    const preview: { orderId: string; token: string }[] = [];
    for (let i = 1; i <= count; i++) {
      const seat = String(i).padStart(3, "0");
      const seatOrderId = `BATCH-${cleanCohort}-${seat}`;
      const token = await signPayloadObject(privateKey, {
        v: 1,
        orderId: seatOrderId,
        batchId,
        cohortLabel: cleanCohort,
        category,
        amountGhs: amt,
        runsGranted: runs,
        issuedAtUtc,
        ...(expiresAtUtc ? { expiresAtUtc } : {}),
        nonce: randomHex(6),
      });
      if (i <= 5) preview.push({ orderId: seatOrderId, token });
      csvLines.push(`${seat},${seatOrderId},${batchId},${cleanCohort},${category},${amt.toFixed(2)},${runs},${expiresAtUtc ?? ""},${token}`);
      txtLines.push(`[Seat ${seat}] ${seatOrderId}`, token, "");
    }
    setBatchPreview(preview);
    setBatchCsv(csvLines.join("\n") + "\n");
    setBatchTxt(txtLines.join("\n") + "\n");
    setBatchFileBase(`${cleanCohort}_${stamp}`);
  };

  const handleInspectToken = async () => {
    if (!inspectInput.trim()) return;
    setInspectOutput(JSON.stringify(await verifyTreasuryUnlockToken(inspectInput.trim()), null, 2));
  };

  const handleClearLocalRedemptions = () => {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem("ciq_redeemed_tokens_v1");
    setLocalRedeemedCount(0);
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "8px 10px",
    borderRadius: 8,
    border: "1px solid var(--ciq-border)",
    background: "var(--ciq-bg)",
    color: "var(--ciq-ink)",
    fontSize: 13,
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: 11,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
    color: "var(--ciq-muted)",
    marginBottom: 4,
  };

  return (
    <div style={{ maxWidth: 1060, margin: "0 auto", padding: "24px 18px 64px" }}>
      <div className="ciq-card" style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <div>
            <div className="ciq-mono" style={{ fontSize: 11, color: "var(--ciq-accent)" }}>
              CARBONIQ · STEALTH CRYPTOGRAPHIC ADMIN CONSOLE (#admin)
            </div>
            <h1 style={{ margin: "4px 0 4px", fontSize: 22 }}>Institutional Treasury &amp; Token Operations</h1>
            <div className="ciq-mono" style={{ fontSize: 11, color: "var(--ciq-muted)" }}>
              Public Key Thumbprint: {pubKeyThumbprint} · Act 987 Non-Custodial · RAM-Only Key Session
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            {privateKey && (
              <span
                className="ciq-mono"
                style={{
                  fontSize: 11,
                  padding: "5px 10px",
                  borderRadius: 999,
                  background: "var(--ciq-surface-alt)",
                  border: "1px solid var(--ciq-signal)",
                  color: "var(--ciq-signal)",
                  fontWeight: 700,
                }}
              >
                UNLOCKED ({keyLabel})
              </span>
            )}
            {privateKey && (
              <button type="button" className="ciq-btn ciq-btn-active" onClick={handleLockConsole}>
                Lock &amp; Wipe Key
              </button>
            )}
            {onExitAdmin && (
              <button
                type="button"
                className="ciq-btn"
                style={{ borderColor: "var(--ciq-border)" }}
                onClick={() => {
                  handleLockConsole();
                  onExitAdmin();
                }}
              >
                Return to Public App
              </button>
            )}
          </div>
        </div>
      </div>

      {!privateKey ? (
        <div className="ciq-card" style={{ maxWidth: 680, margin: "0 auto" }}>
          <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>Administrator Cryptographic Sign-In</h2>
          <p style={{ margin: "0 0 16px", fontSize: 13, lineHeight: 1.55, color: "var(--ciq-muted)" }}>
            Load your local <span className="ciq-mono">secrets/carboniq-treasury-signer.private.jwk.json</span> file.
            The key stays strictly inside browser RAM, is verified by cryptographic challenge against the embedded public
            key, and is wiped when locked or closed.
          </p>

          <div style={{ marginBottom: 16 }}>
            <label htmlFor="ciq-admin-key-file" style={labelStyle}>Option A — Select Local Private Key File (.jwk.json)</label>
            <input id="ciq-admin-key-file" type="file" accept=".json,application/json" onChange={handleFileUpload} style={inputStyle} />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label htmlFor="ciq-admin-key-paste" style={labelStyle}>Option B — Paste Private JWK JSON (Cleared Immediately)</label>
            <textarea
              id="ciq-admin-key-paste"
              rows={4}
              value={pasteJwk}
              onChange={(e) => setPasteJwk(e.target.value)}
              placeholder='{"kty":"EC","crv":"P-256","d":"...","x":"...","y":"..."}'
              style={{ ...inputStyle, fontFamily: "ui-monospace, monospace", fontSize: 12 }}
            />
            <div style={{ marginTop: 8 }}>
              <button
                type="button"
                className="ciq-btn ciq-btn-active"
                onClick={() => authenticateWithJwkText(pasteJwk, "Pasted JWK")}
                disabled={!pasteJwk.trim()}
              >
                Verify Challenge &amp; Unlock Admin Console
              </button>
            </div>
          </div>

          {authError && <p style={{ margin: "10px 0 0", color: "#b91c1c", fontSize: 13, fontWeight: 700 }}>{authError}</p>}
        </div>
      ) : (
        <div style={{ display: "grid", gap: 18 }}>
          <div className="ciq-card">
            <h2 style={{ margin: "0 0 10px", fontSize: 17 }}>1. Mint Single Order Unlock Token</h2>
            <form
              onSubmit={handleMintSingle}
              style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 12, alignItems: "end" }}
            >
              <div>
                <label htmlFor="adm-order-id" style={labelStyle}>Order ID</label>
                <input id="adm-order-id" type="text" value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="CIQ-ORD-482910" style={inputStyle} />
              </div>
              <div>
                <label htmlFor="adm-category" style={labelStyle}>Pass Category</label>
                <select id="adm-category" value={category} onChange={(e) => handleCategoryChange(e.target.value)} style={inputStyle}>
                  {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="adm-amount" style={labelStyle}>Amount (GHS)</label>
                <input id="adm-amount" type="number" min="0" step="0.01" value={amountGhs} onChange={(e) => setAmountGhs(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label htmlFor="adm-runs" style={labelStyle}>Runs Granted</label>
                <input id="adm-runs" type="number" min="1" value={runsGranted} onChange={(e) => setRunsGranted(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <button type="submit" className="ciq-btn ciq-btn-active" style={{ width: "100%", padding: "9px 12px" }}>
                  Sign CIQ1 Token
                </button>
              </div>
            </form>

            {singleToken && (
              <div style={{ marginTop: 14 }}>
                <label style={labelStyle}>Signed Unlock Token</label>
                <textarea readOnly rows={3} value={singleToken} style={{ ...inputStyle, fontFamily: "ui-monospace, monospace", fontSize: 12 }} />
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}>
                  <button type="button" className="ciq-btn ciq-btn-active" onClick={handleCopySingle}>Copy Token</button>
                  {copyStatus && <span style={{ fontSize: 12, color: "var(--ciq-signal)" }}>{copyStatus}</span>}
                </div>
              </div>
            )}
          </div>

          <div className="ciq-card">
            <h2 style={{ margin: "0 0 10px", fontSize: 17 }}>2. Mint Pre-Issued Institutional Batch (Offline Cohort Vouchers)</h2>
            <form
              onSubmit={handleMintBatch}
              style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12, alignItems: "end" }}
            >
              <div>
                <label htmlFor="adm-batch-count" style={labelStyle}>Seats (1-200)</label>
                <input id="adm-batch-count" type="number" min="1" max="200" value={batchCount} onChange={(e) => setBatchCount(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label htmlFor="adm-cohort" style={labelStyle}>Cohort Label</label>
                <input id="adm-cohort" type="text" value={cohortLabel} onChange={(e) => setCohortLabel(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label htmlFor="adm-valid-days" style={labelStyle}>Valid Days (0 = No Expiry)</label>
                <input id="adm-valid-days" type="number" min="0" value={validDays} onChange={(e) => setValidDays(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <button type="submit" className="ciq-btn ciq-btn-active" style={{ width: "100%", padding: "9px 12px" }}>
                  Generate Signed Batch
                </button>
              </div>
            </form>

            {batchPreview.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                  <button type="button" className="ciq-btn ciq-btn-active" onClick={() => triggerDownload(`${batchFileBase}.csv`, batchCsv, "text/csv;charset=utf-8")}>
                    Download CSV Sheet
                  </button>
                  <button type="button" className="ciq-btn" style={{ borderColor: "var(--ciq-border)" }} onClick={() => triggerDownload(`${batchFileBase}.txt`, batchTxt, "text/plain;charset=utf-8")}>
                    Download Copy-Paste TXT
                  </button>
                </div>
                <div style={{ display: "grid", gap: 6 }}>
                  {batchPreview.map((row) => (
                    <div key={row.orderId} className="ciq-mono" style={{ fontSize: 11, padding: "6px 8px", borderRadius: 6, background: "var(--ciq-surface-alt)", wordBreak: "break-all" }}>
                      <strong>{row.orderId}</strong>: {row.token}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="ciq-card">
            <h2 style={{ margin: "0 0 10px", fontSize: 17 }}>3. Verify / Inspect CIQ1 Token &amp; Device Maintenance</h2>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
              <input type="text" value={inspectInput} onChange={(e) => setInspectInput(e.target.value)} placeholder="Paste any CIQ1.<payload>.<signature> token to audit" style={{ ...inputStyle, flex: 1, minWidth: 240 }} />
              <button type="button" className="ciq-btn ciq-btn-active" onClick={handleInspectToken}>Verify &amp; Decode</button>
            </div>
            {inspectOutput && (
              <pre className="ciq-mono" style={{ fontSize: 11, padding: 12, borderRadius: 8, background: "var(--ciq-surface-alt)", overflowX: "auto", margin: "0 0 12px" }}>
                {inspectOutput}
              </pre>
            )}
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10, paddingTop: 10, borderTop: "1px solid var(--ciq-border)" }}>
              <span className="ciq-mono" style={{ fontSize: 12, color: "var(--ciq-muted)" }}>
                Redeemed tokens cached on this browser: {localRedeemedCount}
              </span>
              <button type="button" className="ciq-btn" style={{ borderColor: "var(--ciq-border)" }} onClick={handleClearLocalRedemptions}>
                Clear Local Test Redemptions
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
