import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { unlockPrivateKeyVault } from "./decrypt-envelope.mjs";

const encPath = path.resolve("secrets", "carboniq-private-keys.enc.json");
const oldPass = process.env.OLD_VAULT_PASS || "";
const newPass = process.env.NEW_VAULT_PASS || "";

if (newPass.length < 12) {
  console.error("ERROR: New passphrase must be at least 12 characters.");
  process.exit(1);
}

const bundle = unlockPrivateKeyVault(oldPass, encPath);
const rawPlain = JSON.stringify(bundle, null, 2);

const salt = crypto.randomBytes(32);
const iv = crypto.randomBytes(12);
const scryptParams = { N: 131072, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };
const key = crypto.scryptSync(newPass, salt, 32, scryptParams);
const aad = Buffer.from("CarbonIQ-PrivateKeyVault-v1", "utf8");

const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
cipher.setAAD(aad);
const ciphertext = Buffer.concat([cipher.update(Buffer.from(rawPlain, "utf8")), cipher.final()]);
const authTag = cipher.getAuthTag();
key.fill(0);

const vaultDoc = {
  version: "CarbonIQ-PrivateKeyVault-v1",
  kdf: "scrypt",
  scrypt: { N: scryptParams.N, r: scryptParams.r, p: scryptParams.p },
  cipher: "aes-256-gcm",
  keyId: bundle.keyId,
  rsaKeyFingerprint: bundle.rsaKeyFingerprint,
  mlKemKeyFingerprint: bundle.mlKemKeyFingerprint,
  saltB64: salt.toString("base64"),
  ivB64: iv.toString("base64"),
  authTagB64: authTag.toString("base64"),
  ciphertextB64: ciphertext.toString("base64"),
};

fs.writeFileSync(encPath, JSON.stringify(vaultDoc, null, 2), "utf8");
console.log("ROTATED: secrets/carboniq-private-keys.enc.json re-sealed with new passphrase.");