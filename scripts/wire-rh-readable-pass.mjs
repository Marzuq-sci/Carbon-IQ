import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const momoPath = path.join(root, "src", "components", "MomoCheckoutFulfillment.tsx");
if (fs.existsSync(momoPath)) {
  let m = fs.readFileSync(momoPath, "utf8");
  m = m.replace(
    '"RESEARCH_10K_PASS" | "GREEN_CORRIDOR_DISPATCH" | "BSF_WASTE_VOUCHER"',
    '"RESEARCH_10K_PASS" | "RH_SPECTRAL_BUNDLE" | "GREEN_CORRIDOR_DISPATCH" | "BSF_WASTE_VOUCHER"'
  );
  const rhEntry = `  {
    id: "rh-readable-spectral-pass",
    title: "Readable RH Proof-Architecture Guide & Berry-Keating Spectral Lab",
    category: "RH_SPECTRAL_BUNDLE",
    amountGhs: 60.0,
    fulfillmentSummary: "Unlocks readable 6-stage RH proof synthesis notes, Lean 4 reduction templates, and Berry-Keating spectral lab parameters.",
  },
`;
  if (!m.includes("rh-readable-spectral-pass")) {
    m = m.replace("const CATALOG: FulfillmentItem[] = [\n", "const CATALOG: FulfillmentItem[] = [\n" + rhEntry);
    fs.writeFileSync(momoPath, m, "utf8");
    console.log("Added Readable RH Proof-Architecture & Spectral Lab pass to MomoCheckoutFulfillment.tsx");
  }
}