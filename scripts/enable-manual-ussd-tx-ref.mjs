import fs from "node:fs";
import path from "node:path";

const momoPath = path.join(process.cwd(), "src", "components", "MomoCheckoutFulfillment.tsx");
if (!fs.existsSync(momoPath)) {
  console.error("ERROR: src/components/MomoCheckoutFulfillment.tsx not found.");
  process.exit(1);
}

let src = fs.readFileSync(momoPath, "utf8");

if (!src.includes("const [carrierTxRef, setCarrierTxRef]")) {
  src = src.replace(
    /const \[momoPin,\s*setMomoPin\]\s*=\s*useState<string>\([^)]*\);/,
    'const [momoPin, setMomoPin] = useState<string>("");\n  const [carrierTxRef, setCarrierTxRef] = useState<string>("");'
  );
}

const manualUssdBox = `
          <div className="ciq-reg-subbox" style={{ marginTop: 10, background: "rgba(255,255,255,0.72)" }}>
            <div className="ciq-kicker" style={{ color: "#003399" }}>
              Option B — Manual MTN Ghana USSD (*170#) + Transaction ID
            </div>
            <p className="ciq-note" style={{ marginTop: 4 }}>
              1. Dial <code>*170#</code> on MTN Ghana and select Transfer / MoMo User.<br />
              2. Pay <strong>GHS {selectedItem.amountGhs.toFixed(2)}</strong> to <strong>0597212322</strong> (<strong>MARZUQ YUSSIF ETSIE ADAM</strong>) and enter your PIN on your phone.<br />
              3. Paste your MTN MoMo Transaction ID below (optional when using a 4–6 digit test code) to attach it to your receipt.
            </p>
            <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
              <label htmlFor="ciq-momo-tx-id" className="ciq-note" style={{ fontWeight: 700 }}>
                MTN MoMo Transaction ID:
              </label>
              <input
                id="ciq-momo-tx-id"
                type="text"
                className="ciq-input"
                style={{ maxWidth: 220 }}
                value={carrierTxRef}
                onChange={(e) => setCarrierTxRef(e.target.value)}
                placeholder="e.g. TXN-984312045"
              />
            </div>
          </div>`;

if (!src.includes("Option B — Manual MTN Ghana USSD (*170#)")) {
  src = src.replace(
    '          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>',
    manualUssdBox + '\n          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>'
  );
}

src = src.replace(
  "receiptId: \"CIQ-MOMO-\" + codePart,",
  "receiptId: carrierTxRef.trim() ? carrierTxRef.trim() : \"CIQ-MOMO-\" + codePart,"
);

src = src.replace(
  "setMomoPin(\"\");",
  "setMomoPin(\"\");\n    setCarrierTxRef(\"\");"
);

fs.writeFileSync(momoPath, src, "utf8");
console.log("Added Option B manual *170# steps and MTN MoMo Transaction ID support to MomoCheckoutFulfillment.tsx.");