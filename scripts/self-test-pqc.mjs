import fs from "node:fs";
import path from "node:path";
import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";
import {
  decryptHybridEnvelope,
  decryptWithSecrets,
  unlockPrivateKeyVault,
} from "./decrypt-envelope.mjs";

const encPath = path.resolve("secrets", "carboniq-private-keys.enc.json");
const plainPath = path.resolve("secrets", "carboniq-private-keys.json");

if (fs.existsSync(plainPath)) {
  throw new Error("FAIL: Plaintext secrets/carboniq-private-keys.json still exists on disk!");
}

const pass = process.env.CARBONIQ_VAULT_PASSPHRASE || "";
if (!pass) {
  throw new Error("Set CARBONIQ_VAULT_PASSPHRASE to run self-test against encrypted vault.");
}

// TEST 1: Encrypted vault unlocks with valid passphrase and rejects wrong passphrase
let wrongPassBlocked = false;
try {
  unlockPrivateKeyVault(pass + "_WRONG", encPath);
} catch {
  wrongPassBlocked = true;
}
if (!wrongPassBlocked) {
  throw new Error("FAIL: Wrong passphrase unlocked private key vault!");
}
const privateBundle = unlockPrivateKeyVault(pass, encPath);
console.log(
  "[PASS 1/4] Vault At-Rest OK: scrypt (N=131072) + AES-256-GCM unlocked cleanly & rejected wrong passphrase."
);

function pemToDer(pem) {
  const b64 = pem
    .replace(/-----BEGIN PUBLIC KEY-----/g, "")
    .replace(/-----END PUBLIC KEY-----/g, "")
    .replace(/\s+/g, "");
  return new Uint8Array(Buffer.from(b64, "base64"));
}

const subtle = globalThis.crypto.subtle;
const rsaPub = await subtle.importKey(
  "spki",
  pemToDer(privateBundle.rsaPublicKeyPem),
  { name: "RSA-OAEP", hash: "SHA-256" },
  false,
  ["encrypt"]
);

const samplePayload = {
  r: "MoMo",
  p: "MTN MoMo",
  a: "0241234567",
  n: "Kwame Mensah",
  t: Math.floor(Date.now() / 1000),
};

const rsaSecret = globalThis.crypto.getRandomValues(new Uint8Array(32));
const rsaWrapped = new Uint8Array(
  await subtle.encrypt({ name: "RSA-OAEP" }, rsaPub, rsaSecret)
);

const mlKemPub = new Uint8Array(
  Buffer.from(privateBundle.mlKemPublicKeyB64, "base64")
);
const { cipherText: mlKemCiphertext, sharedSecret: mlKemSecret } =
  ml_kem768.encapsulate(mlKemPub);

const ikm = new Uint8Array(rsaSecret.length + mlKemSecret.length);
ikm.set(rsaSecret, 0);
ikm.set(mlKemSecret, rsaSecret.length);

const ctConcat = new Uint8Array(rsaWrapped.length + mlKemCiphertext.length);
ctConcat.set(rsaWrapped, 0);
ctConcat.set(mlKemCiphertext, rsaWrapped.length);

const salt = new Uint8Array(await subtle.digest("SHA-256", ctConcat));
const info = new TextEncoder().encode(
  "CarbonIQ-Hybrid-RSA2048-MLKEM768-AES256GCM-v1"
);

const hkdfBase = await subtle.importKey("raw", ikm, "HKDF", false, [
  "deriveKey",
]);
const aesKey = await subtle.deriveKey(
  { name: "HKDF", hash: "SHA-256", salt, info },
  hkdfBase,
  { name: "AES-GCM", length: 256 },
  false,
  ["encrypt"]
);

const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
const aad = new TextEncoder().encode(
  `CarbonIQ-Hybrid-v1|${privateBundle.rsaKeyFingerprint}|${privateBundle.mlKemKeyFingerprint}`
);
const aesCipher = new Uint8Array(
  await subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: aad },
    aesKey,
    new TextEncoder().encode(JSON.stringify(samplePayload))
  )
);

const envelope = {
  rsaKeyFingerprint: privateBundle.rsaKeyFingerprint,
  mlKemKeyFingerprint: privateBundle.mlKemKeyFingerprint,
  rsaWrappedKeyB64: Buffer.from(rsaWrapped).toString("base64"),
  mlKemCiphertextB64: Buffer.from(mlKemCiphertext).toString("base64"),
  aesIvB64: Buffer.from(iv).toString("base64"),
  aesCiphertextB64: Buffer.from(aesCipher).toString("base64"),
};

// TEST 2: Hybrid round-trip
const recovered = decryptHybridEnvelope(envelope, privateBundle);
if (recovered.a !== samplePayload.a || recovered.p !== samplePayload.p) {
  throw new Error("FAIL: Legitimate hybrid round-trip mismatch!");
}
console.log(
  `[PASS 2/4] Hybrid Round-Trip OK: RSA-2048 (${rsaWrapped.length}B) + ML-KEM-768 (${mlKemCiphertext.length}B) + AES-256-GCM`
);

// TEST 3: Simulated Shor's Algorithm Attack (RSA-2048 100% broken)
const attackerMlKem = ml_kem768.keygen();
const wrongMlKemSecret = ml_kem768.decapsulate(
  mlKemCiphertext,
  attackerMlKem.secretKey
);
let shorBlocked = false;
try {
  decryptWithSecrets(envelope, rsaSecret, wrongMlKemSecret);
} catch {
  shorBlocked = true;
}
if (!shorBlocked) {
  throw new Error("FAIL: Simulated Shor attack was not blocked!");
}
console.log(
  "[PASS 3/4] Shor Attack Simulation BLOCKED: Full RSA-2048 compromise failed AES-256-GCM without ML-KEM-768 key."
);

// TEST 4: Header/AAD Tamper Rejection
const tampered = { ...envelope, mlKemKeyFingerprint: "0000000000000000" };
let tamperBlocked = false;
try {
  decryptHybridEnvelope(tampered, privateBundle);
} catch {
  tamperBlocked = true;
}
if (!tamperBlocked) {
  throw new Error("FAIL: Tampered AAD header was not rejected!");
}
console.log(
  "[PASS 4/4] Tamper Proof OK: Modified header fingerprint rejected by AES-256-GCM tag."
);