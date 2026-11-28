import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";
import { PINNED_SERVER_KEYS } from "./pinnedKeys";

export interface HybridEnvelope {
  version: "CarbonIQ-Hybrid-v1";
  algorithm: "RSA-OAEP-2048 + ML-KEM-768 (FIPS 203) + AES-256-GCM";
  keyId: string;
  rsaKeyFingerprint: string;
  mlKemKeyFingerprint: string;
  rsaWrappedKeyB64: string;
  mlKemCiphertextB64: string;
  aesIvB64: string;
  aesCiphertextB64: string;
}

export interface LinkedAccountRecord {
  id: string;
  railType: "MoMo" | "Bank";
  provider: string;
  holderName: string;
  maskedAccount: string;
  algorithm: "RSA-OAEP-2048 + ML-KEM-768 (FIPS 203) + AES-256-GCM";
  keyFingerprint: string;
  mlKemFingerprint: string;
  envelope: HybridEnvelope;
  linkedAt: string;
  pspStatus: "Pinned Server Key Ready (Shor-Resistant)";
}

const HKDF_INFO = "CarbonIQ-Hybrid-RSA2048-MLKEM768-AES256GCM-v1";

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function pemToDerBytes(pem: string): Uint8Array {
  const stripped = pem
    .replace(/-----BEGIN PUBLIC KEY-----/g, "")
    .replace(/-----END PUBLIC KEY-----/g, "")
    .replace(/\s+/g, "");
  return fromBase64(stripped);
}

function concatBytes(a: Uint8Array, b: Uint8Array): Uint8Array {
  const out = new Uint8Array(a.length + b.length);
  out.set(a, 0);
  out.set(b, a.length);
  return out;
}

export function maskAccountNumber(raw: string): string {
  const cleaned = raw.replace(/\s+/g, "");
  if (cleaned.length <= 4) return "••••";
  return `•••• ${cleaned.slice(-4)}`;
}

let cachedRsaKey: CryptoKey | null = null;

async function getPinnedRsaPublicKey(): Promise<CryptoKey> {
  if (typeof window === "undefined" || !window.crypto?.subtle) {
    throw new Error("Web Crypto requires HTTPS, localhost, or Android APK.");
  }
  if (cachedRsaKey) return cachedRsaKey;
  const der = pemToDerBytes(PINNED_SERVER_KEYS.rsaPublicKeyPem);
  cachedRsaKey = await window.crypto.subtle.importKey(
    "spki",
    toArrayBuffer(der),
    { name: "RSA-OAEP", hash: "SHA-256" },
    false,
    ["encrypt"]
  );
  return cachedRsaKey;
}

export async function encryptAccountHybrid(input: {
  railType: "MoMo" | "Bank";
  provider: string;
  holderName: string;
  accountNumber: string;
}): Promise<LinkedAccountRecord> {
  const rsaPubKey = await getPinnedRsaPublicKey();
  const mlKemPubBytes = fromBase64(PINNED_SERVER_KEYS.mlKemPublicKeyB64);

  // 1. Classical channel: 32-byte secret wrapped under pinned server RSA-2048 OAEP key
  const rsaSecret = window.crypto.getRandomValues(new Uint8Array(32));
  const rsaWrappedBuf = await window.crypto.subtle.encrypt(
    { name: "RSA-OAEP" },
    rsaPubKey,
    toArrayBuffer(rsaSecret)
  );
  const rsaWrappedBytes = new Uint8Array(rsaWrappedBuf);

  // 2. Post-quantum channel: NIST FIPS 203 ML-KEM-768 encapsulation (Shor-resistant)
  const { cipherText: mlKemCiphertext, sharedSecret: mlKemSecret } =
    ml_kem768.encapsulate(mlKemPubBytes);

  // 3. Ciphertext-bound HKDF-SHA-256 hybrid combiner -> AES-256-GCM key
  const ikm = concatBytes(rsaSecret, mlKemSecret);
  const ctConcat = concatBytes(rsaWrappedBytes, mlKemCiphertext);
  const saltBuf = await window.crypto.subtle.digest(
    "SHA-256",
    toArrayBuffer(ctConcat)
  );
  const infoBytes = new TextEncoder().encode(HKDF_INFO);

  const hkdfBase = await window.crypto.subtle.importKey(
    "raw",
    toArrayBuffer(ikm),
    "HKDF",
    false,
    ["deriveKey"]
  );

  const aesKey = await window.crypto.subtle.deriveKey(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: saltBuf,
      info: toArrayBuffer(infoBytes),
    },
    hkdfBase,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"]
  );

  // 4. Encrypt settlement destination with AES-256-GCM + authenticated header (AAD)
  const payload = JSON.stringify({
    r: input.railType,
    p: input.provider,
    a: input.accountNumber.replace(/\s+/g, ""),
    n: input.holderName.trim().slice(0, 48),
    t: Math.floor(Date.now() / 1000),
  });

  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const aad = new TextEncoder().encode(
    `CarbonIQ-Hybrid-v1|${PINNED_SERVER_KEYS.rsaKeyFingerprint}|${PINNED_SERVER_KEYS.mlKemKeyFingerprint}`
  );
  const plaintextBytes = new TextEncoder().encode(payload);

  const aesCipherBuf = await window.crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: toArrayBuffer(iv),
      additionalData: toArrayBuffer(aad),
    },
    aesKey,
    toArrayBuffer(plaintextBytes)
  );

  // Zeroize ephemeral secrets from browser RAM immediately
  rsaSecret.fill(0);
  mlKemSecret.fill(0);
  ikm.fill(0);

  const now = new Date();
  const linkedAt = `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;

  const envelope: HybridEnvelope = {
    version: "CarbonIQ-Hybrid-v1",
    algorithm: "RSA-OAEP-2048 + ML-KEM-768 (FIPS 203) + AES-256-GCM",
    keyId: PINNED_SERVER_KEYS.keyId,
    rsaKeyFingerprint: PINNED_SERVER_KEYS.rsaKeyFingerprint,
    mlKemKeyFingerprint: PINNED_SERVER_KEYS.mlKemKeyFingerprint,
    rsaWrappedKeyB64: toBase64(rsaWrappedBytes),
    mlKemCiphertextB64: toBase64(mlKemCiphertext),
    aesIvB64: toBase64(iv),
    aesCiphertextB64: toBase64(new Uint8Array(aesCipherBuf)),
  };

  return {
    id: `pqc-${Math.random().toString(16).slice(2, 8)}`,
    railType: input.railType,
    provider: input.provider,
    holderName: input.holderName.trim(),
    maskedAccount: maskAccountNumber(input.accountNumber),
    algorithm: envelope.algorithm,
    keyFingerprint: PINNED_SERVER_KEYS.rsaKeyFingerprint,
    mlKemFingerprint: PINNED_SERVER_KEYS.mlKemKeyFingerprint,
    envelope,
    linkedAt,
    pspStatus: "Pinned Server Key Ready (Shor-Resistant)",
  };
}