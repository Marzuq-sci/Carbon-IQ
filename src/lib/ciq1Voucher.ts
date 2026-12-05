"use client";

import { CIQ1_PUBLIC_JWK } from "./ciq1PublicKey";

export type Ciq1Scope = "ALL" | "PLANETARY_1M" | "QUBIT_PRO" | "CSV_STUDIO" | "CBAM_PACK";

export interface Ciq1VoucherPayload {
  v: 1;
  id: string;
  scope: Ciq1Scope;
  digest: string; // "*" for any dataset/pass, or exact CSV digest e.g. "CIQ-A1B2C3D4"
  holder: string;
  orderRef: string;
  iat: number; // Unix seconds
  exp: number; // Unix seconds (0 = non-expiring)
}

export interface Ciq1VerifyOptions {
  requiredScope?: Ciq1Scope;
  expectedDigest?: string;
}

export interface Ciq1VerifyResult {
  valid: boolean;
  payload?: Ciq1VoucherPayload;
  reason?: string;
}

export const VERIFIED_PRO_TOKEN_KEY = "ciq_verified_ciq1_pro_v1";

function base64UrlToBytes(input: string): Uint8Array | null {
  try {
    const clean = input.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (clean.length % 4)) % 4;
    const padded = clean + "=".repeat(padLen);
    const bin = atob(padded);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  } catch {
    return null;
  }
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buf = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buf).set(bytes);
  return buf;
}

let cachedPublicKeyPromise: Promise<CryptoKey> | null = null;

function getVerificationKey(): Promise<CryptoKey> {
  if (!cachedPublicKeyPromise) {
    cachedPublicKeyPromise = crypto.subtle.importKey(
      "jwk",
      CIQ1_PUBLIC_JWK,
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["verify"]
    );
  }
  return cachedPublicKeyPromise;
}

function scopeSatisfied(tokenScope: Ciq1Scope, required?: Ciq1Scope): boolean {
  if (!required) return true;
  if (tokenScope === "ALL") return true;
  if (tokenScope === "PLANETARY_1M") {
    return (
      required === "PLANETARY_1M" ||
      required === "QUBIT_PRO" ||
      required === "CSV_STUDIO" ||
      required === "CBAM_PACK"
    );
  }
  return tokenScope === required;
}

export async function verifyCiq1Voucher(
  rawToken: string,
  options: Ciq1VerifyOptions = {}
): Promise<Ciq1VerifyResult> {
  const token = rawToken.trim();
  if (!token) {
    return { valid: false, reason: "Paste a signed CIQ1.<payload>.<signature> voucher." };
  }

  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "CIQ1") {
    return {
      valid: false,
      reason: "Invalid format. Signed vouchers use CIQ1.<payload>.<signature>.",
    };
  }

  if (typeof crypto === "undefined" || !crypto.subtle) {
    return {
      valid: false,
      reason: "WebCrypto subtle API requires HTTPS or localhost to verify ECDSA P-256 signatures.",
    };
  }

  const [, payloadB64, sigB64] = parts;
  const payloadBytes = base64UrlToBytes(payloadB64);
  const sigBytes = base64UrlToBytes(sigB64);

  if (!payloadBytes || !sigBytes || sigBytes.byteLength !== 64) {
    return { valid: false, reason: "Malformed voucher payload or invalid 64-byte P-256 signature." };
  }

  try {
    const pubKey = await getVerificationKey();
    const signingBytes = new TextEncoder().encode(`CIQ1.${payloadB64}`);
    const sigOk = await crypto.subtle.verify(
      { name: "ECDSA", hash: "SHA-256" },
      pubKey,
      toArrayBuffer(sigBytes),
      toArrayBuffer(signingBytes)
    );

    if (!sigOk) {
      return {
        valid: false,
        reason: "Signature verification failed - voucher is forged, altered, or signed by an untrusted key.",
      };
    }

    const decodedText = new TextDecoder().decode(payloadBytes);
    const payload = JSON.parse(decodedText) as Ciq1VoucherPayload;

    if (
      !payload ||
      payload.v !== 1 ||
      typeof payload.id !== "string" ||
      typeof payload.scope !== "string"
    ) {
      return { valid: false, reason: "Unsupported or corrupted CIQ1 voucher payload." };
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (typeof payload.exp === "number" && payload.exp > 0 && nowSec > payload.exp) {
      return {
        valid: false,
        reason: `Voucher ${payload.id} expired on ${new Date(payload.exp * 1000).toISOString().slice(0, 10)}.`,
      };
    }

    if (!scopeSatisfied(payload.scope, options.requiredScope)) {
      return {
        valid: false,
        reason: `Voucher scope (${payload.scope}) does not cover ${options.requiredScope}.`,
      };
    }

    if (
      options.expectedDigest &&
      payload.digest &&
      payload.digest !== "*" &&
      payload.digest.toUpperCase() !== options.expectedDigest.toUpperCase()
    ) {
      return {
        valid: false,
        reason: `Voucher is bound to CSV digest ${payload.digest}, not ${options.expectedDigest}.`,
      };
    }

    return { valid: true, payload };
  } catch {
    return { valid: false, reason: "Cryptographic verification error - inspect voucher token." };
  }
}

export async function verifyStoredProVoucher(): Promise<Ciq1VerifyResult> {
  if (typeof window === "undefined") return { valid: false };
  try {
    const stored = window.localStorage.getItem(VERIFIED_PRO_TOKEN_KEY);
    if (!stored) return { valid: false };
    const res = await verifyCiq1Voucher(stored, { requiredScope: "QUBIT_PRO" });
    if (!res.valid) {
      window.localStorage.removeItem(VERIFIED_PRO_TOKEN_KEY);
    }
    return res;
  } catch {
    return { valid: false };
  }
}

export function storeVerifiedProVoucher(token: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(VERIFIED_PRO_TOKEN_KEY, token.trim());
  } catch {
    // Ignore storage limits
  }
}
