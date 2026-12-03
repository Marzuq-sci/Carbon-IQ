import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const root = process.cwd();
const privPath = path.join(root, "secrets", "carboniq-treasury-signer.private.jwk.json");

if (!fs.existsSync(privPath)) {
  console.error("ERROR: Missing private signing key at secrets/carboniq-treasury-signer.private.jwk.json");
  process.exit(1);
}

const [, , orderId, category = "RESEARCH_10K_PASS", amountGhs = "45", runsGranted = "5"] = process.argv;
if (!orderId) {
  console.log("Usage: node scripts/issue-unlock-token.mjs <ORDER_ID> [CATEGORY] [AMOUNT_GHS] [RUNS_GRANTED]");
  process.exit(1);
}

const privJwk = JSON.parse(fs.readFileSync(privPath, "utf8"));
const privateKey = crypto.createPrivateKey({ key: privJwk, format: "jwk" });

const payloadObj = {
  v: 1,
  orderId: orderId.trim().toUpperCase(),
  category: category.trim().toUpperCase(),
  amountGhs: Number(amountGhs),
  runsGranted: Number(runsGranted),
  issuedAtUtc: new Date().toISOString(),
  nonce: crypto.randomBytes(6).toString("hex"),
};

const payloadB64 = Buffer.from(JSON.stringify(payloadObj), "utf8").toString("base64url");
const sigBuf = crypto.sign("sha256", Buffer.from(payloadB64, "utf8"), {
  key: privateKey,
  dsaEncoding: "ieee-p1363",
});
const token = `CIQ1.${payloadB64}.${sigBuf.toString("base64url")}`;

console.log("\n=== CARBONIQ SIGNED UNLOCK TOKEN ===");
console.log("Order ID :", payloadObj.orderId);
console.log("Category :", payloadObj.category);
console.log("Amount   : GHS", payloadObj.amountGhs.toFixed(2));
console.log("Token    :\n" + token + "\n");
