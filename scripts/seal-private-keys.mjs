import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const secretsDir = path.resolve("secrets");
const plainPath = path.join(secretsDir, "carboniq-private-keys.json");
const encPath = path.join(secretsDir, "carboniq-private-keys.enc.json");

const passphrase = process.env.CARBONIQ_VAULT_PASSPHRASE || "";
if (passphrase.length < 12) {
  console.error("ERROR: Passphrase must be at least 12 characters.");
  process.exit(1);
}

if (!fs.existsSync(plainPath)) {
  if (fs.existsSync(encPath)) {
    console.log("Encrypted vault already exists at secrets/carboniq-private-keys.enc.json (plaintext already shredded).");
    process.exit(0);
  }
  console.error("ERROR: Neither plaintext nor encrypted private key file found in secrets/.");
  process.exit(1);
}

const rawPlain = fs.readFileSync(plainPath, "utf8");
const parsed = JSON.parse(rawPlain);

const salt = crypto.randomBytes(32);
const iv = crypto.randomBytes(12);
const scryptParams = { N: 131072, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };
const key = crypto.scryptSync(passphrase, salt, 32, scryptParams);
const aad = Buffer.from("CarbonIQ-PrivateKeyVault-v1", "utf8");

const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
cipher.setAAD(aad);
const ciphertext = Buffer.concat([
  cipher.update(Buffer.from(rawPlain, "utf8")),
  cipher.final(),
]);
const authTag = cipher.getAuthTag();

const vaultDoc = {
  version: "CarbonIQ-PrivateKeyVault-v1",
  kdf: "scrypt",
  scrypt: { N: scryptParams.N, r: scryptParams.r, p: scryptParams.p },
  cipher: "aes-256-gcm",
  keyId: parsed.keyId,
  rsaKeyFingerprint: parsed.rsaKeyFingerprint,
  mlKemKeyFingerprint: parsed.mlKemKeyFingerprint,
  saltB64: salt.toString("base64"),
  ivB64: iv.toString("base64"),
  authTagB64: authTag.toString("base64"),
  ciphertextB64: ciphertext.toString("base64"),
};

fs.writeFileSync(encPath, JSON.stringify(vaultDoc, null, 2), "utf8");
key.fill(0);

// Securely overwrite and delete plaintext private key file
const size = fs.statSync(plainPath).size;
fs.writeFileSync(plainPath, crypto.randomBytes(size));
fs.writeFileSync(plainPath, Buffer.alloc(size, 0));
fs.unlinkSync(plainPath);

console.log("SEALED: Encrypted private keys saved to secrets/carboniq-private-keys.enc.json");
console.log("SHREDDED: Plaintext secrets/carboniq-private-keys.json overwritten and deleted.");