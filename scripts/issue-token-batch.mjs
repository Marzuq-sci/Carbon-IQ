import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const root = process.cwd();
const privPath = path.join(root, "secrets", "carboniq-treasury-signer.private.jwk.json");

if (!fs.existsSync(privPath)) {
  console.error("ERROR: Missing private signing key at secrets/carboniq-treasury-signer.private.jwk.json");
  process.exit(1);
}

const [
  ,
  ,
  countArg,
  cohortArg = "INSTITUTIONAL-2026",
  categoryArg = "RESEARCH_10K_PASS",
  amountArg = "45",
  runsArg = "5",
  validDaysArg = "90",
] = process.argv;

const count = Number(countArg);
if (!Number.isInteger(count) || count < 1 || count > 500) {
  console.log("Usage: node scripts/issue-token-batch.mjs <COUNT 1-500> [COHORT] [CATEGORY] [AMOUNT_GHS] [RUNS] [VALID_DAYS]");
  process.exit(1);
}

const cohort =
  cohortArg.trim().toUpperCase().replace(/[^A-Z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || "INSTITUTIONAL";
const category = categoryArg.trim().toUpperCase();
const amountGhs = Number(amountArg);
const runsGranted = Number(runsArg);
const validDays = Number(validDaysArg);

const privJwk = JSON.parse(fs.readFileSync(privPath, "utf8"));
const privateKey = crypto.createPrivateKey({ key: privJwk, format: "jwk" });

const now = new Date();
const issuedAtUtc = now.toISOString();
const expiresAtUtc =
  Number.isFinite(validDays) && validDays > 0
    ? new Date(now.getTime() + validDays * 86400_000).toISOString()
    : undefined;

const stamp = issuedAtUtc.replace(/[:.]/g, "-").slice(0, 19);
const batchId = `BATCH-${cohort}-${stamp.slice(0, 10).replace(/-/g, "")}`;
const batchesDir = path.join(root, "secrets", "batches");
fs.mkdirSync(batchesDir, { recursive: true });

const csvLines = ["seat_no,order_id,batch_id,cohort,category,amount_ghs,runs_granted,expires_at_utc,unlock_token"];
const txtLines = [
  "=== CARBONIQ PRE-MINTED INSTITUTIONAL TOKEN BATCH ===",
  `Batch ID    : ${batchId}`,
  `Cohort      : ${cohort}`,
  `Category    : ${category}`,
  `Seats       : ${count}`,
  `Runs / Seat : ${runsGranted}`,
  `Expires UTC : ${expiresAtUtc ?? "No expiration"}`,
  "",
];

for (let i = 1; i <= count; i++) {
  const seat = String(i).padStart(3, "0");
  const orderId = `BATCH-${cohort}-${seat}`;
  const payloadObj = {
    v: 1,
    orderId,
    batchId,
    cohortLabel: cohort,
    category,
    amountGhs,
    runsGranted,
    issuedAtUtc,
    ...(expiresAtUtc ? { expiresAtUtc } : {}),
    nonce: crypto.randomBytes(6).toString("hex"),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj), "utf8").toString("base64url");
  const sigBuf = crypto.sign("sha256", Buffer.from(payloadB64, "utf8"), {
    key: privateKey,
    dsaEncoding: "ieee-p1363",
  });
  const token = `CIQ1.${payloadB64}.${sigBuf.toString("base64url")}`;
  csvLines.push(`${seat},${orderId},${batchId},${cohort},${category},${amountGhs.toFixed(2)},${runsGranted},${expiresAtUtc ?? ""},${token}`);
  txtLines.push(`[Seat ${seat}] ${orderId}`, token, "");
}

const baseName = `${cohort}_${stamp}`;
fs.writeFileSync(path.join(batchesDir, `${baseName}.csv`), csvLines.join("\n") + "\n", "utf8");
fs.writeFileSync(path.join(batchesDir, `${baseName}.txt`), txtLines.join("\n") + "\n", "utf8");
console.log(`[MINTED] ${count} tokens -> secrets/batches/${baseName}.csv & .txt (gitignored)`);
