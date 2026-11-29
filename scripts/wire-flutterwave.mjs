import fs from "node:fs";
import path from "node:path";

const momoPath = path.join(process.cwd(), "src", "components", "MomoCheckoutFulfillment.tsx");
if (!fs.existsSync(momoPath)) {
  console.error("ERROR: src/components/MomoCheckoutFulfillment.tsx not found.");
  process.exit(1);
}

let src = fs.readFileSync(momoPath, "utf8");

if (!src.includes("flwTxId")) {
  src = src.replace(
    /const \[carrierTxRef,\s*setCarrierTxRef\]\s*=\s*useState<string>\([^)]*\);/,
    'const [carrierTxRef, setCarrierTxRef] = useState<string>("");\n  const [flwTxId, setFlwTxId] = useState<string>("");\n  const [flwVerifyNote, setFlwVerifyNote] = useState<string>("");'
  );
}

const flwBox = `
          <div className="ciq-reg-subbox" style={{ marginTop: 10, background: "rgba(255,255,255,0.72)" }}>
            <div className="ciq-kicker" style={{ color: "#003399" }}>
              Flutterwave Ghana (GHS) Gateway Verification Hook
            </div>
            <p className="ciq-note" style={{ marginTop: 4 }}>
              Route live MoMo/card collections through your backend endpoint (never put <code>FLW_SECRET_KEY</code> or <code>FLW_SECRET_HASH</code> in browser code). Enter a Flutterwave transaction ID below to check against an optional configured backend verifier endpoint (<code>NEXT_PUBLIC_FLW_VERIFY_URL</code>); otherwise local entries stay marked unverified.
            </p>
            <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
              <label htmlFor="ciq-flw-tx-id" className="ciq-note" style={{ fontWeight: 700 }}>
                Flutterwave Transaction ID:
              </label>
              <input
                id="ciq-flw-tx-id"
                type="text"
                className="ciq-input"
                style={{ maxWidth: 220 }}
                value={flwTxId}
                onChange={(e) => setFlwTxId(e.target.value)}
                placeholder="e.g. FLW-9012345"
              />
              <button
                type="button"
                className="ciq-btn-outline"
                onClick={async () => {
                  const verifyUrl = (process.env.NEXT_PUBLIC_FLW_VERIFY_URL || "").trim();
                  if (!verifyUrl) {
                    setFlwVerifyNote("No NEXT_PUBLIC_FLW_VERIFY_URL configured; payment remains unverified locally until backend webhook/API check confirms GHS arrival.");
                    return;
                  }
                  if (!flwTxId.trim()) {
                    setFlwVerifyNote("Enter a Flutterwave transaction ID first.");
                    return;
                  }
                  try {
                    const sep = verifyUrl.includes("?") ? "&" : "?";
                    const resp = await fetch(`${verifyUrl}${sep}tx_id=${encodeURIComponent(flwTxId.trim())}`);
                    const json = await resp.json();
                    if (json && json.verified === true) {
                      setCarrierTxRef(flwTxId.trim());
                      setFlwVerifyNote("Backend verified Flutterwave transaction " + flwTxId.trim() + ".");
                    } else {
                      setFlwVerifyNote("Backend returned unverified status for " + flwTxId.trim() + ".");
                    }
                  } catch {
                    setFlwVerifyNote("Could not reach backend verification endpoint; payment remains unverified locally.");
                  }
                }}
              >
                <span>Check Flutterwave Status</span>
              </button>
            </div>
            {flwVerifyNote && (
              <p className="ciq-note" style={{ marginTop: 6, fontWeight: 700 }}>
                {flwVerifyNote}
              </p>
            )}
          </div>`;

if (!src.includes("Flutterwave Ghana (GHS) Gateway Verification Hook")) {
  src = src.replace(
    '          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>',
    flwBox + '\n          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}'
  );
}

fs.writeFileSync(momoPath, src, "utf8");
console.log("Wired Flutterwave Ghana verification hook and backend template guidance.");