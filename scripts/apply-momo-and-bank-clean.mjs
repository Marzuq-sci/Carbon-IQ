import fs from "node:fs";
import path from "node:path";

const momoPath = path.join(process.cwd(), "src", "components", "MomoCheckoutFulfillment.tsx");
if (!fs.existsSync(momoPath)) {
  console.error("ERROR: src/components/MomoCheckoutFulfillment.tsx not found.");
  process.exit(1);
}

let src = fs.readFileSync(momoPath, "utf8");

// Step 1: Remove any Flutterwave hook block and Flutterwave state variables if present
src = src.replace(
  /\n\s*<div className="ciq-reg-subbox"[^>]*>\s*<div className="ciq-kicker"[^>]*>\s*Flutterwave Ghana \(GHS\) Gateway Verification Hook[\s\S]*?<\/div>\s*(?=\n\s*<div style=\{\{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" \}\}>)/,
  ""
);
src = src.replace(/\n\s*const \[flwTxId,\s*setFlwTxId\]\s*=\s*useState<string>\([^)]*\);/g, "");
src = src.replace(/\n\s*const \[flwVerifyNote,\s*setFlwVerifyNote\]\s*=\s*useState<string>\([^)]*\);/g, "");

// Step 2: Ensure Bank Transfer (GHS) option exists in the payment channel selector
if (!src.includes('value="Bank Transfer (GHS)"')) {
  src = src.replace(
    '<option value="AT Money">AT Money</option>',
    '<option value="AT Money">AT Money</option>\n              <option value="Bank Transfer (GHS)">Bank Transfer (GHS)</option>'
  );
}

// Step 3: Ensure bankRef state exists
if (!src.includes("bankRef")) {
  src = src.replace(
    /const \[carrierTxRef,\s*setCarrierTxRef\]\s*=\s*useState<string>\([^)]*\);/,
    'const [carrierTxRef, setCarrierTxRef] = useState<string>("");\n  const [bankRef, setBankRef] = useState<string>("");'
  );
}

// Step 4: Add Bank Transfer (GHS) reference box without ever asking for passwords or card numbers
const bankBox = `
          <div className="ciq-reg-subbox" style={{ marginTop: 10, background: "rgba(255,255,255,0.72)" }}>
            <div className="ciq-kicker" style={{ color: "#003399" }}>
              Bank Payment / Transfer Reference (Zero Password or Card Storage)
            </div>
            <p className="ciq-note" style={{ marginTop: 4 }}>
              Payee Account Name: <strong>MARZUQ YUSSIF ETSIE ADAM</strong> · MoMo Settlement Line: <strong>0597212322</strong> · Currency: <strong>GHS</strong>. Never enter banking passwords or card numbers in the app. Enter your bank transfer/settlement reference below (optional) to attach it to your local receipt; live bank settlement verification requires backend/gateway confirmation.
            </p>
            <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
              <label htmlFor="ciq-bank-ref" className="ciq-note" style={{ fontWeight: 700 }}>
                Bank Transfer / Reference ID:
              </label>
              <input
                id="ciq-bank-ref"
                type="text"
                className="ciq-input"
                style={{ maxWidth: 220 }}
                value={bankRef}
                onChange={(e) => {
                  setBankRef(e.target.value);
                  if (e.target.value.trim()) {
                    setCarrierTxRef(e.target.value.trim());
                  }
                }}
                placeholder="e.g. BANK-REF-2026-001"
              />
            </div>
          </div>`;

if (!src.includes("Bank Payment / Transfer Reference (Zero Password or Card Storage)")) {
  src = src.replace(
    '          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>',
    bankBox + '\n          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}'
  );
}

if (!src.includes('setBankRef("");')) {
  src = src.replace('setCarrierTxRef("");', 'setCarrierTxRef("");\n    setBankRef("");');
}

fs.writeFileSync(momoPath, src, "utf8");
console.log("Applied clean MTN MoMo Ghana (0597212322) + *170# + Bank Transfer (GHS) reference flow.");