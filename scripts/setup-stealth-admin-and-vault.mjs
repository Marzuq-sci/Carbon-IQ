import fs from "node:fs";
import path from "node:path";
import crypto, { webcrypto } from "node:crypto";

const root = process.cwd();
const isNext = process.env.CIQ_IS_NEXT === "1";
const pagesBaseUrl = process.env.CIQ_PAGES_URL || "https://<your-github-user>.github.io/<your-repo>/";
const clientDirective = isNext ? '"use client";\n' : "";

const secretsDir = path.join(root, "secrets");
const privPath = path.join(secretsDir, "carboniq-treasury-signer.private.jwk.json");
const pubPath = path.join(secretsDir, "carboniq-treasury-signer.public.jwk.json");
fs.mkdirSync(secretsDir, { recursive: true });

// A. Reuse or generate offline ECDSA P-256 signing keypair
let privJwk;
let pubJwk;
if (fs.existsSync(privPath) && fs.existsSync(pubPath)) {
  privJwk = JSON.parse(fs.readFileSync(privPath, "utf8"));
  pubJwk = JSON.parse(fs.readFileSync(pubPath, "utf8"));
  console.log("[KEY] Reusing existing offline ECDSA P-256 keypair in secrets/.");
} else {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
  privJwk = privateKey.export({ format: "jwk" });
  pubJwk = publicKey.export({ format: "jwk" });
  fs.writeFileSync(privPath, JSON.stringify(privJwk, null, 2) + "\n", "utf8");
  fs.writeFileSync(pubPath, JSON.stringify(pubJwk, null, 2) + "\n", "utf8");
  console.log("[KEY] Generated new offline ECDSA P-256 keypair in secrets/ (gitignored).");
}

const thumbprint = `${(pubJwk.x || "").slice(0, 8)}...${(pubJwk.y || "").slice(-6)}`;

// B. Ensure src/styles/carboniq-tokens.css exists
const stylesDir = path.join(root, "src", "styles");
fs.mkdirSync(stylesDir, { recursive: true });
const tokensPath = path.join(stylesDir, "carboniq-tokens.css");
if (!fs.existsSync(tokensPath)) {
  fs.writeFileSync(
    tokensPath,
`:root,
[data-ciq-theme="harmattan"] {
  --ciq-bg: #f6f1e7;
  --ciq-surface: #fffdf8;
  --ciq-surface-alt: #ede5d6;
  --ciq-ink: #1c1917;
  --ciq-muted: #57534e;
  --ciq-accent: #b45309;
  --ciq-accent-strong: #9a3412;
  --ciq-border: #d6cbb8;
  --ciq-signal: #15803d;
}
[data-ciq-theme="obsidian"] {
  --ciq-bg: #0c0f14;
  --ciq-surface: #141923;
  --ciq-surface-alt: #1c2432;
  --ciq-ink: #f3f4f6;
  --ciq-muted: #9ca3af;
  --ciq-accent: #d97706;
  --ciq-accent-strong: #f59e0b;
  --ciq-border: #283244;
  --ciq-signal: #10b981;
}
[data-ciq-theme="savanna"] {
  --ciq-bg: #eff2ec;
  --ciq-surface: #f9faf7;
  --ciq-surface-alt: #e1e8dc;
  --ciq-ink: #16241c;
  --ciq-muted: #4b5e52;
  --ciq-accent: #1f4d3a;
  --ciq-accent-strong: #143628;
  --ciq-border: #c5d1c0;
  --ciq-signal: #2e7d32;
}
.ciq-shell { min-height: 100vh; background: var(--ciq-bg); color: var(--ciq-ink); transition: background-color 180ms ease, color 180ms ease; }
.ciq-topbar { position: sticky; top: 0; z-index: 60; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 18px; background: var(--ciq-surface); border-bottom: 1px solid var(--ciq-border); font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
.ciq-pill-group { display: inline-flex; align-items: center; gap: 4px; padding: 3px; background: var(--ciq-surface-alt); border: 1px solid var(--ciq-border); border-radius: 9px; }
.ciq-btn { border: 1px solid transparent; background: transparent; color: var(--ciq-muted); padding: 6px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; }
.ciq-btn:hover { color: var(--ciq-ink); }
.ciq-btn-active { background: var(--ciq-accent); color: #ffffff; border-color: var(--ciq-accent-strong); }
.ciq-deck-overlay { position: fixed; inset: 0; z-index: 120; display: flex; flex-direction: column; justify-content: space-between; padding: 28px 36px; background: var(--ciq-bg); color: var(--ciq-ink); font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
.ciq-card { background: var(--ciq-surface); border: 1px solid var(--ciq-border); border-radius: 14px; padding: 24px; }
.ciq-kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; margin-top: 18px; }
.ciq-kpi { background: var(--ciq-surface-alt); border: 1px solid var(--ciq-border); border-radius: 10px; padding: 12px 14px; }
.ciq-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-variant-numeric: tabular-nums; }
`,
    "utf8"
  );
}

// C. Write universal TS-compatible src/lib/treasuryVerify.ts
const libDir = path.join(root, "src", "lib");
fs.mkdirSync(libDir, { recursive: true });

const verifyTs = `export interface TreasuryUnlockPayload {
  v: number;
  orderId: string;
  batchId?: string;
  cohortLabel?: string;
  category: string;
  amountGhs: number;
  runsGranted: number;
  issuedAtUtc: string;
  expiresAtUtc?: string;
  nonce: string;
}

export interface TokenVerificationResult {
  valid: boolean;
  isBatchToken?: boolean;
  reason?: string;
  payload?: TreasuryUnlockPayload;
}

// Public ECDSA P-256 verification key ONLY (private key remains offline in secrets/)
export const TREASURY_PUBLIC_JWK: JsonWebKey = ${JSON.stringify(pubJwk, null, 2)};

function base64UrlToBuffer(input: string): ArrayBuffer {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  const binary = atob(normalized + pad);
  const buf = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return buf;
}

export async function verifyTreasuryUnlockToken(
  rawToken: string,
  expectedOrderId?: string
): Promise<TokenVerificationResult> {
  const trimmed = rawToken.trim();
  const parts = trimmed.split(".");
  if (parts.length !== 3 || parts[0] !== "CIQ1") {
    return { valid: false, reason: "Invalid token format. Expected CIQ1.<payload>.<signature>." };
  }

  try {
    const [, payloadB64, sigB64] = parts;
    const subtle = globalThis.crypto?.subtle;
    if (!subtle) {
      return { valid: false, reason: "Web Crypto API unavailable in this browser context." };
    }

    const publicKey = await subtle.importKey(
      "jwk",
      TREASURY_PUBLIC_JWK,
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["verify"]
    );

    const enc = new TextEncoder().encode(payloadB64);
    const dataBuf = new ArrayBuffer(enc.byteLength);
    new Uint8Array(dataBuf).set(enc);
    const sigBuf = base64UrlToBuffer(sigB64);

    const ok = await subtle.verify(
      { name: "ECDSA", hash: "SHA-256" },
      publicKey,
      sigBuf,
      dataBuf
    );

    if (!ok) {
      return { valid: false, reason: "Cryptographic signature verification failed." };
    }

    const payloadBuf = base64UrlToBuffer(payloadB64);
    const decoded = JSON.parse(new TextDecoder().decode(payloadBuf)) as TreasuryUnlockPayload;

    if (!decoded || decoded.v !== 1 || !decoded.orderId || !decoded.category) {
      return { valid: false, reason: "Token payload is incomplete or malformed." };
    }

    if (decoded.expiresAtUtc) {
      const expMs = Date.parse(decoded.expiresAtUtc);
      if (!Number.isNaN(expMs) && Date.now() > expMs) {
        return {
          valid: false,
          reason: \`Institutional token expired on \${decoded.expiresAtUtc.slice(0, 10)}.\`,
        };
      }
    }

    const isBatchToken =
      Boolean(decoded.batchId) || decoded.orderId.toUpperCase().startsWith("BATCH-");

    if (
      expectedOrderId &&
      !isBatchToken &&
      decoded.orderId.toUpperCase() !== expectedOrderId.trim().toUpperCase()
    ) {
      return {
        valid: false,
        reason: \`Token belongs to order \${decoded.orderId}, not \${expectedOrderId}.\`,
      };
    }

    return { valid: true, isBatchToken, payload: decoded };
  } catch {
    return { valid: false, reason: "Unable to parse or verify unlock token." };
  }
}
`;
fs.writeFileSync(path.join(libDir, "treasuryVerify.ts"), verifyTs, "utf8");
console.log("[WRITE] Updated src/lib/treasuryVerify.ts");

// D. Write Stealth Admin Console (src/components/AdminTreasuryConsole.tsx)
const compDir = path.join(root, "src", "components");
fs.mkdirSync(compDir, { recursive: true });

const adminTsx = `${clientDirective}import * as React from "react";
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
  return btoa(binary).replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, "");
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
  return \`CIQ1.\${payloadB64}.\${bytesToBase64Url(new Uint8Array(sigBuf))}\`;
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

  const pubKeyThumbprint = \`\${(TREASURY_PUBLIC_JWK.x || "").slice(0, 8)}...\${(TREASURY_PUBLIC_JWK.y || "").slice(-6)}\`;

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
      const challenge = \`ciq-admin-challenge-\${randomHex(16)}\`;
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
      setCopyStatus("Clipboard blocked â€” manually select and copy the token.");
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
    const batchId = \`BATCH-\${cleanCohort}-\${stamp.slice(0, 10).replace(/-/g, "")}\`;
    const amt = Number(amountGhs) || 0;
    const runs = Number(runsGranted) || 1;

    const csvLines = ["seat_no,order_id,batch_id,cohort,category,amount_ghs,runs_granted,expires_at_utc,unlock_token"];
    const txtLines = [
      "=== CARBONIQ PRE-MINTED INSTITUTIONAL TOKEN BATCH ===",
      \`Batch ID    : \${batchId}\`,
      \`Cohort      : \${cleanCohort}\`,
      \`Category    : \${category}\`,
      \`Seats       : \${count}\`,
      \`Runs / Seat : \${runs}\`,
      \`Expires UTC : \${expiresAtUtc ?? "No expiration"}\`,
      "",
    ];

    const preview: { orderId: string; token: string }[] = [];
    for (let i = 1; i <= count; i++) {
      const seat = String(i).padStart(3, "0");
      const seatOrderId = \`BATCH-\${cleanCohort}-\${seat}\`;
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
      csvLines.push(\`\${seat},\${seatOrderId},\${batchId},\${cleanCohort},\${category},\${amt.toFixed(2)},\${runs},\${expiresAtUtc ?? ""},\${token}\`);
      txtLines.push(\`[Seat \${seat}] \${seatOrderId}\`, token, "");
    }
    setBatchPreview(preview);
    setBatchCsv(csvLines.join("\\n") + "\\n");
    setBatchTxt(txtLines.join("\\n") + "\\n");
    setBatchFileBase(\`\${cleanCohort}_\${stamp}\`);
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
              CARBONIQ Â· STEALTH CRYPTOGRAPHIC ADMIN CONSOLE (#admin)
            </div>
            <h1 style={{ margin: "4px 0 4px", fontSize: 22 }}>Institutional Treasury &amp; Token Operations</h1>
            <div className="ciq-mono" style={{ fontSize: 11, color: "var(--ciq-muted)" }}>
              Public Key Thumbprint: {pubKeyThumbprint} Â· Act 987 Non-Custodial Â· RAM-Only Key Session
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
            <label htmlFor="ciq-admin-key-file" style={labelStyle}>Option A â€” Select Local Private Key File (.jwk.json)</label>
            <input id="ciq-admin-key-file" type="file" accept=".json,application/json" onChange={handleFileUpload} style={inputStyle} />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label htmlFor="ciq-admin-key-paste" style={labelStyle}>Option B â€” Paste Private JWK JSON (Cleared Immediately)</label>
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
                  <button type="button" className="ciq-btn ciq-btn-active" onClick={() => triggerDownload(\`\${batchFileBase}.csv\`, batchCsv, "text/csv;charset=utf-8")}>
                    Download CSV Sheet
                  </button>
                  <button type="button" className="ciq-btn" style={{ borderColor: "var(--ciq-border)" }} onClick={() => triggerDownload(\`\${batchFileBase}.txt\`, batchTxt, "text/plain;charset=utf-8")}>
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
`;
fs.writeFileSync(path.join(compDir, "AdminTreasuryConsole.tsx"), adminTsx, "utf8");
console.log("[WRITE] Updated src/components/AdminTreasuryConsole.tsx");

// E. Update CarbonIQUpgradeShell.tsx â€” ZERO public Admin button; stealth #admin + Ctrl+Shift+Alt+A entry
const shellTsx = `${clientDirective}import * as React from "react";
import "../styles/carboniq-tokens.css";
import AdminTreasuryConsole from "./AdminTreasuryConsole";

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
    title: "CarbonIQ — Urban Carbon Economy & Telemetry OS",
    body: "Non-custodial MRV, urban mobility intelligence, and microgrid optimization built for Greater Accra (GAMA) with offline-first edge continuity.",
    metrics: [
      { label: "Routing Optimization", value: "QUBO + ST-GNN" },
      { label: "Preprint Archive", value: "DOI 10.5281/zenodo.24608640" },
      { label: "Edge Sync Model", value: "O(1) Batch Replay" },
    ],
  },
  {
    kicker: "02 · REGULATORY BOUNDARY",
    title: "Act 987 Non-Custodial Posture & Zero Credential Surface",
    body: "Strict separation from licensed deposit takers, e-money issuers, and payment switches under Act 987. Zero PIN, zero password, and zero OTP collection.",
    metrics: [
      { label: "Credential Surface", value: "0 PIN / 0 OTP" },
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
    <div className="ciq-shell" data-ciq-theme={theme}>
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
          <strong style={{ fontSize: 13, letterSpacing: "0.04em" }}>CARBONIQ Â· TELEMETRY OS</strong>
          <span className="ciq-mono" style={{ fontSize: 11, color: "var(--ciq-muted)" }}>
            ACT 987 NON-CUSTODIAL Â· CISD 2026
          </span>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          {/* Public navigation only â€” Admin Console button intentionally omitted */}
          <div className="ciq-pill-group">
            {OmniAppComponent && (
              <button
                type="button"
                className={\`ciq-btn \${mode === "omni" ? "ciq-btn-active" : ""}\`}
                onClick={() => switchMode("omni")}
              >
                Upgraded OS
              </button>
            )}
            <button
              type="button"
              className={\`ciq-btn \${mode === "legacy" ? "ciq-btn-active" : ""}\`}
              onClick={() => switchMode("legacy")}
            >
              Original App
            </button>
          </div>

          <div className="ciq-pill-group">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={\`ciq-btn \${theme === t.id ? "ciq-btn-active" : ""}\`}
                onClick={() => setTheme(t.id)}
              >
                {t.label}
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
            Pitch Deck ({PITCH_SLIDES.length})
          </button>
        </div>
      </header>

      <main>
        <React.Suspense fallback={<div style={{ padding: 32, textAlign: "center" }}>Loading CarbonIQ...</div>}>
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
        <section className="ciq-deck-overlay" aria-modal="true" role="dialog">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="ciq-mono" style={{ fontSize: 12, color: "var(--ciq-accent)" }}>
              {currentSlide.kicker}
            </span>
            <button type="button" className="ciq-btn" onClick={() => setDeckOpen(false)}>
              Close (Esc)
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
              Slide {slideIndex + 1} / {PITCH_SLIDES.length} Â· Use â† / â†’ arrows
            </span>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="ciq-btn"
                disabled={slideIndex === 0}
                onClick={() => setSlideIndex((i) => Math.max(i - 1, 0))}
              >
                Previous
              </button>
              <button
                type="button"
                className="ciq-btn ciq-btn-active"
                disabled={slideIndex === PITCH_SLIDES.length - 1}
                onClick={() => setSlideIndex((i) => Math.min(i + 1, PITCH_SLIDES.length - 1))}
              >
                Next Slide
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default CarbonIQUpgradeShell;
`;
fs.writeFileSync(path.join(compDir, "CarbonIQUpgradeShell.tsx"), shellTsx, "utf8");
console.log("[WRITE] Updated src/components/CarbonIQUpgradeShell.tsx (Admin button hidden from public bar)");

// F. Scrub any raw personal identifiers across src/
function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx|js|jsx|css|json)$/.test(entry.name) && !entry.name.includes(".bak.")) out.push(full);
  }
  return out;
}

for (const file of walk(path.join(root, "src"))) {
  const before = fs.readFileSync(file, "utf8");
  const after = before
    .replace(/\b0481081742\b/g, "****1742 (Verified Treasury Ref)")
    .replace(/\b0597212322\b/g, "****2322 (Verified Treasury Ref)")
    .replace(/\b059\s*721\s*2322\b/g, "****2322 (Verified Treasury Ref)")
    .replace(/\b048\s*108\s*1742\b/g, "****1742 (Verified Treasury Ref)")
    .replace(/MARZUQ YUSSIF ETSIE ADAM/gi, "CarbonIQ Institutional Treasury");
  if (after !== before) {
    fs.writeFileSync(file, after, "utf8");
    console.log("[MASK] Anonymised identifier in:", path.relative(root, file));
  }
}

// G. Author Secret Administrator Runbook -> save plaintext to gitignored secrets/ AND AES-256-GCM encrypted vault to docs/
const runbookMd = `# CARBONIQ â€” CONFIDENTIAL ADMINISTRATOR OPERATIONS RUNBOOK
Classification : STRICTLY PRIVATE (Encrypted in Git at docs/ADMIN_RUNBOOK.enc.json)
Last Updated   : ${new Date().toISOString()}
Key Thumbprint : ${thumbprint}

## 1. Stealth Administrator Access (Hidden From Public Top Bar)
- Direct Bookmark URL : ${pagesBaseUrl}#admin
- Secret Hotkey       : Ctrl + Shift + Alt + A (toggles Admin Console on/off)
- Authentication      : Load secrets/carboniq-treasury-signer.private.jwk.json (ECDSA P-256).
  The key stays strictly in browser RAM, never writes to localStorage, and is wiped on Lock or tab close.

## 2. Cryptographic Asset Custody & Backup Protocol
- Private Signing Key : secrets/carboniq-treasury-signer.private.jwk.json (NEVER commit to Git)
- Public Verifier Key : Embedded in src/lib/treasuryVerify.ts (safe in public frontend)
- Backup Rule         : Store a copy of carboniq-treasury-signer.private.jwk.json on an encrypted USB drive
                        and/or password manager (Bitwarden/1Password) so you can unlock #admin from phone or laptop.
- Never transmit the private JWK over WhatsApp, SMS, or unencrypted email.

## 3. Decrypting This Secret Document From Git on Any Machine
This file is committed to Git ONLY in AES-256-GCM encrypted form at docs/ADMIN_RUNBOOK.enc.json.
To read it on any machine where you have your private key file:
  node scripts/read-secret-doc.mjs path/to/carboniq-treasury-signer.private.jwk.json
To restore the local gitignored copy at secrets/ADMIN_SECRET_RUNBOOK.md:
  node scripts/read-secret-doc.mjs path/to/carboniq-treasury-signer.private.jwk.json --restore

## 4. Treasury Settlement & Token Issuance Workflow
- Masked Public Refs  : Absa Ghana ****1742 Â· MTN MoMo ****2322 (never expose raw numbers in public UI)
- Fulfillment SLA     : Manual verification completes within 24 hours (GMT).
- Option A (Browser)  : Open ${pagesBaseUrl}#admin -> load private JWK -> Mint Single Order or 1-200 Seat Batch.
- Option B (Terminal â€” Single Order after credit alert):
    node scripts/issue-unlock-token.mjs CIQ-ORD-482910 RESEARCH_10K_PASS 45 5
- Option C (Terminal â€” Pre-Minted Offline Cohort Batch before travel/offline periods):
    node scripts/issue-token-batch.mjs 25 UG-ACCRA-2026 RESEARCH_10K_PASS 45 5 90
  Generated CSV/TXT sheets are saved strictly inside gitignored secrets/batches/.

## 5. Pass Categories & Default Pricing (GHS)
- RESEARCH_10K_PASS       : GHS 45.00 (5 runs)
- RH_SPECTRAL_BUNDLE      : GHS 60.00 (1 pass)
- GREEN_CORRIDOR_DISPATCH : GHS 18.00 (1 dispatch)
- BSF_WASTE_VOUCHER       : GHS 12.00 (1 voucher)

## 6. Emergency Key Rotation
If your private JWK is ever exposed:
1. Delete secrets/carboniq-treasury-signer.private.jwk.json and .public.jwk.json.
2. Re-run the master setup script to mint a fresh ECDSA P-256 keypair and re-encrypt docs/ADMIN_RUNBOOK.enc.json.
3. Push to GitHub Actions to immediately invalidate the old signing key for new verifications.
`;

fs.writeFileSync(path.join(secretsDir, "ADMIN_SECRET_RUNBOOK.md"), runbookMd, "utf8");

// Encrypt runbook with AES-256-GCM bound to private JWK 'd' via HKDF-SHA256
const docsDir = path.join(root, "docs");
fs.mkdirSync(docsDir, { recursive: true });
const salt = crypto.randomBytes(16);
const iv = crypto.randomBytes(12);
const hkdfInfo = "carboniq-admin-runbook-v1";
const encKey = Buffer.from(
  crypto.hkdfSync("sha256", Buffer.from(privJwk.d, "utf8"), salt, Buffer.from(hkdfInfo, "utf8"), 32)
);
const cipher = crypto.createCipheriv("aes-256-gcm", encKey, iv);
const ct = Buffer.concat([cipher.update(Buffer.from(runbookMd, "utf8")), cipher.final()]);
const tag = cipher.getAuthTag();

const vaultObj = {
  format: "CIQ-VAULT-1",
  cipher: "AES-256-GCM",
  kdf: "HKDF-SHA256",
  hkdfInfo,
  keyThumbprint: thumbprint,
  updatedAtUtc: new Date().toISOString(),
  note: "Encrypted administrator runbook. Decrypt locally with: node scripts/read-secret-doc.mjs",
  saltB64: salt.toString("base64"),
  ivB64: iv.toString("base64"),
  tagB64: tag.toString("base64"),
  ciphertextB64: ct.toString("base64"),
};
const encDocPath = path.join(docsDir, "ADMIN_RUNBOOK.enc.json");
fs.writeFileSync(encDocPath, JSON.stringify(vaultObj, null, 2) + "\n", "utf8");

// Self-test vault decryption round-trip
const decKey = Buffer.from(
  crypto.hkdfSync("sha256", Buffer.from(privJwk.d, "utf8"), salt, Buffer.from(hkdfInfo, "utf8"), 32)
);
const decipher = crypto.createDecipheriv("aes-256-gcm", decKey, iv);
decipher.setAuthTag(tag);
const roundTrip = Buffer.concat([decipher.update(ct), decipher.final()]).toString("utf8");
if (roundTrip !== runbookMd) {
  console.error("[FAIL] Encrypted runbook round-trip verification failed!");
  process.exit(1);
}
console.log("[VAULT] Wrote gitignored secrets/ADMIN_SECRET_RUNBOOK.md + encrypted Git vault docs/ADMIN_RUNBOOK.enc.json");

// Self-test ECDSA P-256 signing & verification
const testPayload = Buffer.from(
  JSON.stringify({ v: 1, orderId: "BATCH-TEST-001", batchId: "BATCH-TEST", category: "RESEARCH_10K_PASS", amountGhs: 45, runsGranted: 5, issuedAtUtc: new Date().toISOString(), nonce: "ok1234" }),
  "utf8"
).toString("base64url");
const nodePriv = crypto.createPrivateKey({ key: privJwk, format: "jwk" });
const testSig = crypto.sign("sha256", Buffer.from(testPayload, "utf8"), { key: nodePriv, dsaEncoding: "ieee-p1363" });
const webPub = await webcrypto.subtle.importKey("jwk", pubJwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
const sigOk = await webcrypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, webPub, testSig, Buffer.from(testPayload, "utf8"));
if (!sigOk) {
  console.error("[FAIL] ECDSA P-256 self-test failed!");
  process.exit(1);
}
console.log("[PASS] ECDSA P-256 signature & AES-256-GCM vault self-tests passed.");
