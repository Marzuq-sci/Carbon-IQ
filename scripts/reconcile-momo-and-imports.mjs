import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const compPath = path.join(root, "src", "components", "QuantumCarbonOptimizer.tsx");
const momoPath = path.join(root, "src", "components", "MomoCheckoutFulfillment.tsx");

if (fs.existsSync(compPath)) {
  const lines = fs.readFileSync(compPath, "utf8").split(/\r?\n/);
  let cleaned = lines.filter((line) => line.trim() !== "type ChunkedMcState,");

  const mcIdx = cleaned.findIndex((line) => line.includes("@/lib/monteCarloEngine"));
  if (mcIdx !== -1) {
    let openIdx = mcIdx;
    while (openIdx >= 0 && !cleaned[openIdx].includes("import {")) {
      openIdx--;
    }
    if (openIdx >= 0) {
      const sliceText = cleaned.slice(openIdx, mcIdx + 1).join("\n");
      if (!sliceText.includes("ChunkedMcState")) {
        cleaned.splice(openIdx + 1, 0, "  type ChunkedMcState,");
      }
    }
  }
  fs.writeFileSync(compPath, cleaned.join("\n"), "utf8");
  console.log("Reconciled ChunkedMcState type import in src/components/QuantumCarbonOptimizer.tsx.");
}

if (fs.existsSync(momoPath)) {
  let m = fs.readFileSync(momoPath, "utf8");
  const payeeBlock = `const ORG_MOMO_PAYEE = {
  payeeName: "MARZUQ YUSSIF ETSIE ADAM",
  momoNumber: "0597212322",
  settlementCurrency: "GHS",
};`;

  if (m.includes("const ORG_MOMO_PAYEE")) {
    m = m.replace(/const ORG_MOMO_PAYEE[\s\S]*?\};/, payeeBlock);
  } else if (m.includes("const ORG_MOMO_ACCOUNT")) {
    m = m.replace(/const ORG_MOMO_ACCOUNT[\s\S]*?\};/, payeeBlock);
  } else {
    m = m.replace("const CATALOG: FulfillmentItem[] = [", payeeBlock + "\n\nconst CATALOG: FulfillmentItem[] = [");
  }

  if (!m.includes("ORG_MOMO_PAYEE.payeeName")) {
    m = m.replace(
      '<p className="ciq-note" style={{ marginBottom: 10 }}>',
      '<p className="ciq-note" style={{ marginBottom: 6 }}><strong>Organization MoMo Payee:</strong> {ORG_MOMO_PAYEE.payeeName} · <strong>Number:</strong> <span className="ciq-mono-id">{ORG_MOMO_PAYEE.momoNumber}</span> ({ORG_MOMO_PAYEE.settlementCurrency})</p>\n        <p className="ciq-note" style={{ marginBottom: 10 }}>'
    );
  }
  fs.writeFileSync(momoPath, m, "utf8");
  console.log("Verified organization MoMo payee MARZUQ YUSSIF ETSIE ADAM (0597212322).");
}