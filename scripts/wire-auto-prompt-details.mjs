import fs from "node:fs";
import path from "node:path";

const momoPath = path.join(process.cwd(), "src", "components", "MomoCheckoutFulfillment.tsx");
if (!fs.existsSync(momoPath)) {
  console.error("ERROR: src/components/MomoCheckoutFulfillment.tsx not found.");
  process.exit(1);
}

let src = fs.readFileSync(momoPath, "utf8");

// 1. Add payerName state and keep phone clean for payer entry while preserving payee constants
if (!src.includes("const [payerName, setPayerName]")) {
  src = src.replace(
    /const \[phone,\s*setPhone\]\s*=\s*useState<string>\([^)]*\);/,
    'const [payerName, setPayerName] = useState<string>("");\n  const [phone, setPhone] = useState<string>("");'
  );
}

// 2. Add Payer Name input inside the form if not already present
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

// 3. Upgrade the AWAITING_PIN_CONFIRM prompt box to auto-populate Price/Amount, Institution/Payee, and Name
const promptBoxRegex = /\{stepState === "AWAITING_PIN_CONFIRM" && \([\s\S]*?\n      \)\}/;
const autoPromptBox = `{stepState === "AWAITING_PIN_CONFIRM" && (
        <div className="ciq-reg-subbox" style={{ marginTop: 12 }}>
          <div className="ciq-kicker" style={{ color: "#003399" }}>
            MoMo Payment Prompt — Amount: GHS {selectedItem.amountGhs.toFixed(2)} · Institution: MARZUQ YUSSIF ETSIE ADAM ({provider} · 0597212322) · Payer Name: {payerName.trim() || "Researcher / Payer"}
          </div>
          <p className="ciq-note" style={{ marginTop: 4 }}>
            <strong>Price / Amount:</strong> GHS {selectedItem.amountGhs.toFixed(2)} ·{" "}
            <strong>Institution / Payee:</strong> MARZUQ YUSSIF ETSIE ADAM (0597212322 · {provider}) ·{" "}
            <strong>Payer Name:</strong> {payerName.trim() || "Researcher / Payer"} ({phone || "Wallet pending"})
          </p>
          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
            <label htmlFor="ciq-momo-pin" className="ciq-note" style={{ fontWeight: 700 }}>
              Enter 4-6 Digit MoMo Prompt Code:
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
              <span>Authorize, Issue Receipt &amp; Fulfill</span>
            </button>
            <button
              type="button"
              className="ciq-btn-outline"
              onClick={() => {
                setMomoPin("");
                setStepState("IDLE");
              }}
            >
              <span>Cancel</span>
            </button>
          </div>
        </div>
      )}`;

if (promptBoxRegex.test(src)) {
  src = src.replace(promptBoxRegex, autoPromptBox);
}

fs.writeFileSync(momoPath, src, "utf8");
console.log("Updated MomoCheckoutFulfillment.tsx prompt with automatic Price/Amount, Institution/Payee, and Payer Name.");