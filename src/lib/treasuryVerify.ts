export interface TreasuryUnlockPayload {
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
export const TREASURY_PUBLIC_JWK: JsonWebKey = {
  "kty": "EC",
  "x": "CBZYrGyFrWIrFYfN0wqLb2BfXguFzGjM3zGPH60xNoE",
  "y": "qtXsf5hFxpuq5nWL1XHvl4Ja04_yTCOz7Rm-vw1d2J4",
  "crv": "P-256"
};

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
          reason: `Institutional token expired on ${decoded.expiresAtUtc.slice(0, 10)}.`,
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
        reason: `Token belongs to order ${decoded.orderId}, not ${expectedOrderId}.`,
      };
    }

    return { valid: true, isBatchToken, payload: decoded };
  } catch {
    return { valid: false, reason: "Unable to parse or verify unlock token." };
  }
}
