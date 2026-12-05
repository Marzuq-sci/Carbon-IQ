import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const privPath = path.join(root, "secrets", "ciq1-voucher-signing.jwk.json");

if (!fs.existsSync(privPath)) {
  console.error("[ERROR] Missing private signing key at secrets/ciq1-voucher-signing.jwk.json.");
  process.exit(1);
}

function getArg(flag, fallback = "") {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) return process.argv[idx + 1];
  return fallback;
}

const VALID_SCOPES = ["ALL", "PLANETARY_1M", "QUBIT_PRO", "CSV_STUDIO", "CBAM_PACK"];
const scope = getArg("--scope", "ALL").toUpperCase();
if (!VALID_SCOPES.includes(scope)) {
  console.error(`[ERROR] Invalid --scope "${scope}". Use one of: ${VALID_SCOPES.join(", ")}`);
  process.exit(1);
}

const holder = getArg("--holder", "CarbonIQ Researcher");
const orderRef = getArg("--ref", "TREASURY-CONFIRMED");
const digest = getArg("--digest", "*");
const days = Math.max(0, Number(getArg("--days", "30")) || 30);

const nowSec = Math.floor(Date.now() / 1000);
const expSec = days > 0 ? nowSec + days * 86400 : 0;
const randHex = crypto.randomBytes(3).toString("hex").toUpperCase();
const voucherId = `VCH-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${randHex}`;

const payload = {
  v: 1,
  id: voucherId,
  scope,
  digest,
  holder,
  orderRef,
  iat: nowSec,
  exp: expSec,
};

const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
const signingInput = `CIQ1.${payloadB64}`;

const privJwk = JSON.parse(fs.readFileSync(privPath, "utf8"));
const privateKey = crypto.createPrivateKey({ key: privJwk, format: "jwk" });

const sigBuf = crypto.sign("sha256", Buffer.from(signingInput, "utf8"), {
  key: privateKey,
  dsaEncoding: "ieee-p1363",
});

const token = `${signingInput}.${sigBuf.toString("base64url")}`;

// Self-verify via WebCrypto P-256 before printing
const pubJwk = { kty: privJwk.kty, crv: privJwk.crv, x: privJwk.x, y: privJwk.y, ext: true };
const subtlePub = await crypto.webcrypto.subtle.importKey(
  "jwk",
  pubJwk,
  { name: "ECDSA", namedCurve: "P-256" },
  false,
  ["verify"]
);
const ok = await crypto.webcrypto.subtle.verify(
  { name: "ECDSA", hash: "SHA-256" },
  subtlePub,
  sigBuf,
  Buffer.from(signingInput, "utf8")
);

if (!ok) {
  console.error("[FATAL] WebCrypto self-verification failed!");
  process.exit(1);
}

console.log("\n=== CARBONIQ SIGNED CIQ1 VOUCHER (ECDSA P-256 VERIFIED) ===");
console.log(`Voucher ID : ${voucherId}`);
console.log(`Scope      : ${scope}`);
console.log(`CSV Digest : ${digest}`);
console.log(`Holder     : ${holder}`);
console.log(`Order Ref  : ${orderRef}`);
console.log(`Expires    : ${expSec ? new Date(expSec * 1000).toISOString() : "Never"}`);
console.log("\nSIGNED VOUCHER TOKEN:\n");
console.log(token);
console.log("");
