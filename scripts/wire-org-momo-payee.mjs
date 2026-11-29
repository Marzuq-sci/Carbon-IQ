import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const momoPath = path.join(root, "src", "components", "MomoCheckoutFulfillment.tsx");
if (!fs.existsSync(momoPath)) {
  console.error("ERROR: src/components/MomoCheckoutFulfillment.tsx not found.");
  process.exit(1);
}

let m = fs.readFileSync(momoPath, "utf8");

const orgPayeeBlock = `const ORG_MOMO_PAYEE = {
  payeeName: "MARZUQ YUSSIF ETSIE ADAM",
  momoNumber: "0597212322",
  settlementCurrency: "GHS",
  note: "Local UI settlement/receipt flow; live carrier/gateway settlement requires external MoMo API or USSD confirmation.",
};`;

if (m.includes("const ORG_MOMO_PAYEE")) {
  m = m.replace(/const ORG_MOMO_PAYEE[\s\S]*?\};/, orgPayeeBlock);
} else if (m.includes("const ORG_MOMO_ACCOUNT")) {
  m = m.replace(/const ORG_MOMO_ACCOUNT[\s\S]*?\};/, orgPayeeBlock);
} else {
  m = m.replace("const CATALOG: FulfillmentItem[] = [", orgPayeeBlock + "\n\nconst CATALOG: FulfillmentItem[] = [");
}

m = m.replace(
  /<strong>Payee:<\/strong>[\s\S]*?<\/p>/,
  '<strong>Payee:</strong> {ORG_MOMO_PAYEE.payeeName} · <strong>MoMo Number:</strong> <span className="ciq-mono-id">{ORG_MOMO_PAYEE.momoNumber}</span> ({ORG_MOMO_PAYEE.settlementCurrency})\n        </p>'
);

if (!m.includes("ORG_MOMO_PAYEE.payeeName")) {
  m = m.replace(
    '<p className="ciq-note" style={{ marginBottom: 10 }}>',
    '<p className="ciq-note" style={{ marginBottom: 6 }}><strong>Payee:</strong> {ORG_MOMO_PAYEE.payeeName} · <strong>MoMo:</strong> <span className="ciq-mono-id">{ORG_MOMO_PAYEE.momoNumber}</span></p>\n        <p className="ciq-note" style={{ marginBottom: 10 }}>'
  );
}

fs.writeFileSync(momoPath, m, "utf8");
console.log("Updated MomoCheckoutFulfillment.tsx with payee MARZUQ YUSSIF ETSIE ADAM (0597212322).");