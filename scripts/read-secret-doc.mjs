import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const root = process.cwd();
const privPath = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(root, "secrets", "carboniq-treasury-signer.private.jwk.json");
const encPath = path.join(root, "docs", "ADMIN_RUNBOOK.enc.json");

if (!fs.existsSync(privPath)) {
  console.error("ERROR: Private signing key not found at:", privPath);
  console.error("Usage: node scripts/read-secret-doc.mjs [path/to/carboniq-treasury-signer.private.jwk.json]");
  process.exit(1);
}
if (!fs.existsSync(encPath)) {
  console.error("ERROR: Encrypted runbook not found at docs/ADMIN_RUNBOOK.enc.json");
  process.exit(1);
}

const privJwk = JSON.parse(fs.readFileSync(privPath, "utf8"));
const vault = JSON.parse(fs.readFileSync(encPath, "utf8"));

if (!privJwk.d) {
  console.error("ERROR: Supplied JWK is not a private key.");
  process.exit(1);
}

const salt = Buffer.from(vault.saltB64, "base64");
const iv = Buffer.from(vault.ivB64, "base64");
const tag = Buffer.from(vault.tagB64, "base64");
const ciphertext = Buffer.from(vault.ciphertextB64, "base64");

const key = Buffer.from(
  crypto.hkdfSync("sha256", Buffer.from(privJwk.d, "utf8"), salt, Buffer.from(vault.hkdfInfo, "utf8"), 32)
);

const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
decipher.setAuthTag(tag);
const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");

console.log(plaintext);

if (process.argv.includes("--restore")) {
  const outPath = path.join(root, "secrets", "ADMIN_SECRET_RUNBOOK.md");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, plaintext, "utf8");
  console.error("\n[RESTORED] Wrote decrypted copy to gitignored secrets/ADMIN_SECRET_RUNBOOK.md");
}
