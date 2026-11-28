import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";

export const HKDF_INFO = Buffer.from(
  "CarbonIQ-Hybrid-RSA2048-MLKEM768-AES256GCM-v1",
  "utf8"
);

export function decryptWithSecrets(envelope, rsaSecret, mlKemSecret) {
  const rsaWrappedBytes = Buffer.from(envelope.rsaWrappedKeyB64, "base64");
  const mlKemCiphertext = Buffer.from(envelope.mlKemCiphertextB64, "base64");

  const ikm = Buffer.concat([Buffer.from(rsaSecret), Buffer.from(mlKemSecret)]);
  const salt = crypto
    .createHash("sha256")
    .update(Buffer.concat([rsaWrappedBytes, mlKemCiphertext]))
    .digest();
  const aesKey = Buffer.from(crypto.hkdfSync("sha256", ikm, salt, HKDF_INFO, 32));

  const iv = Buffer.from(envelope.aesIvB64, "base64");
  const combined = Buffer.from(envelope.aesCiphertextB64, "base64");
  const ciphertext = combined.subarray(0, combined.length - 16);
  const authTag = combined.subarray(combined.length - 16);
  const aad = Buffer.from(
    `CarbonIQ-Hybrid-v1|${envelope.rsaKeyFingerprint}|${envelope.mlKemKeyFingerprint}`,
    "utf8"
  );

  try {
    const decipher = crypto.createDecipheriv("aes-256-gcm", aesKey, iv);
    decipher.setAAD(aad);
    decipher.setAuthTag(authTag);
    const plaintext = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]).toString("utf8");
    return JSON.parse(plaintext);
  } finally {
    ikm.fill(0);
    aesKey.fill(0);
  }
}

export function decryptHybridEnvelope(envelope, privateBundle) {
  const rsaWrappedBytes = Buffer.from(envelope.rsaWrappedKeyB64, "base64");
  const mlKemCiphertext = new Uint8Array(
    Buffer.from(envelope.mlKemCiphertextB64, "base64")
  );
  const mlKemSecretKey = new Uint8Array(
    Buffer.from(privateBundle.mlKemSecretKeyB64, "base64")
  );

  // 1. Unwrap classical RSA-2048 OAEP secret
  const rsaSecret = crypto.privateDecrypt(
    {
      key: privateBundle.rsaPrivateKeyPem,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: "sha256",
    },
    rsaWrappedBytes
  );

  // 2. Decapsulate post-quantum ML-KEM-768 secret (Shor-resistant)
  const mlKemSecret = ml_kem768.decapsulate(mlKemCiphertext, mlKemSecretKey);

  try {
    return decryptWithSecrets(envelope, rsaSecret, mlKemSecret);
  } finally {
    rsaSecret.fill(0);
    mlKemSecret.fill(0);
  }
}

if (process.argv[1] && process.argv[1].endsWith("decrypt-envelope.mjs")) {
  const inputPath = process.argv[2];
  if (!inputPath) {
    console.error("Usage: node scripts/decrypt-envelope.mjs <envelope.json>");
    process.exit(1);
  }
  const privateBundle = JSON.parse(
    fs.readFileSync(path.resolve("secrets", "carboniq-private-keys.json"), "utf8")
  );
  const envelope = JSON.parse(fs.readFileSync(path.resolve(inputPath), "utf8"));
  const decrypted = decryptHybridEnvelope(envelope, privateBundle);
  console.log("=== DECRYPTED & AUTHENTICATED HYBRID ENVELOPE ===");
  console.log(JSON.stringify(decrypted, null, 2));
}