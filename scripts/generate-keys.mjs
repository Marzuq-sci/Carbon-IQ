import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";

const secretsDir = path.resolve("secrets");
const privateKeyPath = path.join(secretsDir, "carboniq-private-keys.json");
const pinnedTsPath = path.resolve("src", "lib", "pinnedKeys.ts");

fs.mkdirSync(secretsDir, { recursive: true });
fs.mkdirSync(path.dirname(pinnedTsPath), { recursive: true });

let bundle;
if (fs.existsSync(privateKeyPath) && !process.argv.includes("--force")) {
  console.log("Reusing existing private key bundle at secrets/carboniq-private-keys.json");
  bundle = JSON.parse(fs.readFileSync(privateKeyPath, "utf8"));
} else {
  console.log("Generating fresh RSA-2048 OAEP + NIST FIPS 203 ML-KEM-768 keypairs...");

  const { publicKey: rsaPublicKeyPem, privateKey: rsaPrivateKeyPem } =
    crypto.generateKeyPairSync("rsa", {
      modulusLength: 2048,
      publicKeyEncoding: { type: "spki", format: "pem" },
      privateKeyEncoding: { type: "pkcs8", format: "pem" },
    });

  const rsaSpkiDer = crypto
    .createPublicKey(rsaPublicKeyPem)
    .export({ type: "spki", format: "der" });
  const rsaKeyFingerprint = crypto
    .createHash("sha256")
    .update(rsaSpkiDer)
    .digest("hex")
    .slice(0, 16)
    .toUpperCase();

  const mlKemKeys = ml_kem768.keygen();
  const mlKemPublicKeyB64 = Buffer.from(mlKemKeys.publicKey).toString("base64");
  const mlKemSecretKeyB64 = Buffer.from(mlKemKeys.secretKey).toString("base64");
  const mlKemKeyFingerprint = crypto
    .createHash("sha256")
    .update(mlKemKeys.publicKey)
    .digest("hex")
    .slice(0, 16)
    .toUpperCase();

  bundle = {
    createdAt: new Date().toISOString(),
    keyId: `ciq-pqc-${mlKemKeyFingerprint.slice(0, 8).toLowerCase()}`,
    rsaKeyFingerprint,
    mlKemKeyFingerprint,
    rsaPublicKeyPem,
    rsaPrivateKeyPem,
    mlKemPublicKeyB64,
    mlKemSecretKeyB64,
  };

  fs.writeFileSync(privateKeyPath, JSON.stringify(bundle, null, 2), "utf8");
  console.log("Saved private keys locally (gitignored):", privateKeyPath);
}

const pinnedTs = `// AUTO-GENERATED PUBLIC KEYS ONLY (SAFE TO BUNDLE IN STATIC PWA & OFFLINE APK)
// Matching private keys remain strictly local in secrets/carboniq-private-keys.json

export const PINNED_SERVER_KEYS = {
  keyId: ${JSON.stringify(bundle.keyId)},
  rsaKeyFingerprint: ${JSON.stringify(bundle.rsaKeyFingerprint)},
  mlKemKeyFingerprint: ${JSON.stringify(bundle.mlKemKeyFingerprint)},
  rsaPublicKeyPem: ${JSON.stringify(bundle.rsaPublicKeyPem)},
  mlKemPublicKeyB64: ${JSON.stringify(bundle.mlKemPublicKeyB64)},
} as const;
`;

fs.writeFileSync(pinnedTsPath, pinnedTs, "utf8");
console.log("Wrote pinned public keys to:", pinnedTsPath);
console.log(`RSA-2048 FP:    ${bundle.rsaKeyFingerprint}`);
console.log(`ML-KEM-768 FP:  ${bundle.mlKemKeyFingerprint}`);