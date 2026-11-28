import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";

export const HKDF_INFO = Buffer.from(
  "CarbonIQ-Hybrid-RSA2048-MLKEM768-AES256GCM-v1",
  "utf8"
);

export function unlockPrivateKeyVault(passphrase, encPath = path.resolve("secrets", "carboniq-private-keys.enc.json")) {
  const vault = JSON.parse(fs.readFileSync(encPath, "utf8"));
  const salt = Buffer.from(vault.saltB64, "base64");
  const iv = Buffer.from(vault.ivB64, "base64");
  const authTag = Buffer.from(vault.authTagB64, "base64");
  const ciphertext = Buffer.from(vault.ciphertextB64, "base64");
  const aad = Buffer.from("CarbonIQ-PrivateKeyVault-v1", "utf8");

  const key = crypto.scryptSync(passphrase, salt, 32, {
    N: vault.scrypt.N,
    r: vault.scrypt.r,
    p: vault.scrypt.p,
    maxmem: 256 * 1024 * 1024,
  });

  try {
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAAD(aad);
    decipher.setAuthTag(authTag);
    const plain = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]).toString("utf8");
    return JSON.parse(plain);
  } finally {
    key.fill(0);
  }
}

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

  const rsaSecret = crypto.privateDecrypt(
    {
      key: privateBundle.rsaPrivateKeyPem,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: "sha256",
    },
    rsaWrappedBytes
  );

  const mlKemSecret = ml_kem768.decapsulate(mlKemCiphertext, mlKemSecretKey);

  try {
    return decryptWithSecrets(envelope, rsaSecret, mlKemSecret);
  } finally {
    rsaSecret.fill(0);
    mlKemSecret.fill(0);
  }
}

function promptHidden(question) {
  return new Promise((resolve) => {
    process.stdout.write(question);
    const stdin = process.stdin;
    if (!stdin.isTTY) {
      let buf = "";
      stdin.setEncoding("utf8");
      stdin.on("data", (d) => (buf += d));
      stdin.on("end", () => resolve(buf.trim()));
      return;
    }
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    let pass = "";
    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === "\r" || ch === "\n" || ch === "\u0004") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.removeListener("data", onData);
          process.stdout.write("\n");
          resolve(pass);
          return;
        }
        if (ch === "\u0003") {
          stdin.setRawMode(false);
          process.stdout.write("\n");
          process.exit(130);
        }
        if (ch === "\u0008" || ch === "\u007f") {
          pass = pass.slice(0, -1);
        } else {
          pass += ch;
        }
      }
    };
    stdin.on("data", onData);
  });
}

if (process.argv[1] && process.argv[1].endsWith("decrypt-envelope.mjs")) {
  const inputPath = process.argv[2];
  if (!inputPath) {
    console.error("Usage: node scripts/decrypt-envelope.mjs <envelope.json>");
    process.exit(1);
  }
  const encPath = path.resolve("secrets", "carboniq-private-keys.enc.json");
  const plainPath = path.resolve("secrets", "carboniq-private-keys.json");

  let privateBundle;
  if (fs.existsSync(encPath)) {
    const pass =
      process.env.CARBONIQ_VAULT_PASSPHRASE ||
      (await promptHidden("Enter CarbonIQ Vault Passphrase: "));
    privateBundle = unlockPrivateKeyVault(pass, encPath);
  } else if (fs.existsSync(plainPath)) {
    privateBundle = JSON.parse(fs.readFileSync(plainPath, "utf8"));
  } else {
    console.error("No private key vault found in secrets/.");
    process.exit(1);
  }

  const envelope = JSON.parse(fs.readFileSync(path.resolve(inputPath), "utf8"));
  const decrypted = decryptHybridEnvelope(envelope, privateBundle);
  console.log("=== DECRYPTED & AUTHENTICATED HYBRID ENVELOPE ===");
  console.log(JSON.stringify(decrypted, null, 2));
}