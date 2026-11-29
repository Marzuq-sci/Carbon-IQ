import fs from "node:fs";
import path from "node:path";

const momoPath = path.join(process.cwd(), "src", "components", "MomoCheckoutFulfillment.tsx");
if (!fs.existsSync(momoPath)) {
  console.error("ERROR: src/components/MomoCheckoutFulfillment.tsx not found.");
  process.exit(1);
}

let src = fs.readFileSync(momoPath, "utf8");

if (!src.includes("const [payerName, setPayerName]")) {
  src = src.replace(
    /const \[phone,\s*setPhone\]\s*=\s*useState<string>\([^)]*\);/,
    'const [payerName, setPayerName] = useState<string>("");\n  const [phone, setPhone] = useState<string>("");'
  );
}

if (!src.includes("const [carrierTxRef, setCarrierTxRef]")) {
  src = src.replace(
    /const \[momoPin,\s*setMomoPin\]\s*=\s*useState<string>\([^)]*\);/,
    'const [momoPin, setMomoPin] = useState<string>("");\n  const [carrierTxRef, setCarrierTxRef] = useState<string>("");'
  );
}

if (!src.includes('id="ciq-momo-payer-name"')) {
  const payerField = `        <div className="ciq-field">
          <label htmlFor="ciq-momo-payer-name" className="ciq-label">
            Researcher / Payer Name
          </label>
          <input
            id="ciq-momo-payer-name"
            type="text"
            className="ciq-input"
            value={payerName}
            onChange={(e) => setPayerName(e.target.value)}
            placeholder="Full name for receipt"
          />
        </div>

`;
  src = src.replace(
    '        <div className="ciq-field">\n          <label htmlFor="ciq-momo-provider"',
    payerField + '        <div className="ciq-field">\n          <label htmlFor="ciq-momo-provider"'
  );
}

src = src.replace(/Enter 4-6 Digit MoMo Prompt Code:/g, "Optional Local Demo / Carrier Ref (4-6 digits, unverified without backend webhook):");
src = src.replace(/Test \/ Reference Code \(4-6 digits\):/g, "Optional Local Demo / Carrier Ref (4-6 digits, unverified without backend webhook):");
src = src.replace(/Authorize, Issue Receipt &amp; Fulfill/g, "Log Unverified Local Pass (No Live Wallet Check)");
src = src.replace(/Record Test\/Ref &amp; Fulfill Local Pass/g, "Log Unverified Local Pass (No Live Wallet Check)");
src = src.replace(/SETTLED_AND_FULFILLED/g, "LOCAL_UNVERIFIED_FULFILLED");

const promptBoxRegex = /\{stepState === "AWAITING_PIN_CONFIRM" && \([\s\S]*?\n      \)\}/;
const honestPromptBox = `{stepState === "AWAITING_PIN_CONFIRM" && (
        <div className="ciq-reg-subbox" style={{ marginTop: 12 }}>
          <div className="ciq-kicker" style={{ color: "#003399" }}>
            MoMo Payment Prompt — Amount: GHS {selectedItem.amountGhs.toFixed(2)} · Institution: MARZUQ YUSSIF ETSIE ADAM (MTN MOMO GHANA · 0597212322) · Payer Name: {payerName.trim() || "Researcher / Payer"}
          </div>
          <p className="ciq-note" style={{ marginTop: 4 }}>
            <strong>Price / Amount:</strong> GHS {selectedItem.amountGhs.toFixed(2)} ·{" "}
            <strong>Institution / Payee:</strong> MARZUQ YUSSIF ETSIE ADAM (0597212322 · {provider}) ·{" "}
            <strong>Payer Name:</strong> {payerName.trim() || "Researcher / Payer"} ({phone || "Wallet pending"})
          </p>
          <p className="ciq-note" style={{ marginTop: 6 }}>
            <strong>Automatic Settlement Check:</strong> Static web builds cannot read your MTN MoMo wallet (<code>0597212322</code>) directly. True automatic settlement verification requires a backend payment gateway / merchant webhook (e.g., Paystack, Hubtel, or Flutterwave)—never a personal API key in browser code. Never enter your real MoMo PIN in a web form; for manual payment, dial <code>*170#</code> on MTN Ghana and confirm your PIN on your handset.
          </p>
          <div className="ciq-reg-subbox" style={{ marginTop: 10, background: "rgba(255,255,255,0.72)" }}>
            <div className="ciq-kicker" style={{ color: "#003399" }}>
              Manual MTN Ghana USSD (*170#) + Transaction ID
            </div>
            <p className="ciq-note" style={{ marginTop: 4 }}>
              1. Dial <code>*170#</code> on MTN Ghana and select Transfer / MoMo User.<br />
              2. Pay <strong>GHS {selectedItem.amountGhs.toFixed(2)}</strong> to <strong>0597212322</strong> (<strong>MARZUQ YUSSIF ETSIE ADAM</strong>) and enter your PIN on your phone.<br />
              3. Paste your MTN MoMo Transaction ID below (optional) to attach it to your local receipt.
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
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
            <label htmlFor="ciq-momo-pin" className="ciq-note" style={{ fontWeight: 700 }}>
              Optional Local Demo / Carrier Ref (4-6 digits, unverified without backend webhook):
            </label>
            <input
              id="ciq-momo-pin"
              type="password"
              inputMode="numeric"
              maxLength={6}
              className="ciq-input"
              style={{ maxWidth: 160 }}
              value={momoPin}
              onChange={(e) => setMomoPin(e.target.value.replace(/\\D/g, ""))}
              placeholder="••••"
            />
            <button type="button" className="ciq-btn-primary" onClick={handleConfirmPinAndFulfill}>
              <span>Log Unverified Local Pass (No Live Wallet Check)</span>
            </button>
            <button
              type="button"
              className="ciq-btn-outline"
              onClick={() => {
                setMomoPin("");
                setCarrierTxRef("");
                setStepState("IDLE");
              }}
            >
              <span>Cancel</span>
            </button>
          </div>
        </div>
      )}`;

if (promptBoxRegex.test(src)) {
  src = src.replace(promptBoxRegex, honestPromptBox);
}

fs.writeFileSync(momoPath, src, "utf8");
console.log("Applied honest MoMo prompt, *170# manual flow, and gateway webhook framing.");