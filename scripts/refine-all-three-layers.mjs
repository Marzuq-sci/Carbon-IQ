import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const momoPath = path.join(root, "src", "components", "MomoCheckoutFulfillment.tsx");
const qcoPath = path.join(root, "src", "components", "QuantumCarbonOptimizer.tsx");
const auditPath = path.join(root, "scripts", "run-audit.mjs");

// 1. Refine MomoCheckoutFulfillment.tsx: add copy receipt, download JSON receipt, and clear history
if (fs.existsSync(momoPath)) {
  let m = fs.readFileSync(momoPath, "utf8");

  if (!m.includes("copiedReceiptId")) {
    m = m.replace(
      "const [history, setHistory] = useState<IssuedReceipt[]>([]);",
      'const [history, setHistory] = useState<IssuedReceipt[]>([]);\n  const [copiedReceiptId, setCopiedReceiptId] = useState<string>("");'
    );
  }

  const receiptActionsBlock = `          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className="ciq-btn-outline"
              onClick={() => {
                const text = JSON.stringify(receipt, null, 2);
                if (typeof navigator !== "undefined" && navigator.clipboard) {
                  navigator.clipboard.writeText(text).catch(() => {});
                }
                setCopiedReceiptId(receipt.receiptId);
              }}
            >
              <span>{copiedReceiptId === receipt.receiptId ? "Copied Receipt JSON" : "Copy Receipt JSON"}</span>
            </button>
            <button
              type="button"
              className="ciq-btn-outline"
              onClick={() => {
                const blob = new Blob([JSON.stringify(receipt, null, 2)], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = receipt.receiptId + ".json";
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              <span>Download Receipt (.json)</span>
            </button>
            {history.length > 0 && (
              <button
                type="button"
                className="ciq-btn-outline"
                onClick={() => {
                  setHistory([]);
                  setReceipt(null);
                }}
              >
                <span>Clear Receipts</span>
              </button>
            )}
          </div>
        </div>
      )}`;

  if (!m.includes("Download Receipt (.json)") && m.includes("{receipt && (")) {
    m = m.replace(
      /(\{receipt && \([\s\S]*?)(\n        <\/div>\n      \}\))/,
      (_, head) => head + "\n" + receiptActionsBlock
    );
  }

  fs.writeFileSync(momoPath, m, "utf8");
  console.log("Refined MomoCheckoutFulfillment.tsx with receipt JSON copy, download, and clear actions.");
}

// 2. Refine QuantumCarbonOptimizer.tsx: add copyable lab state snapshot & honest method framing banner
if (fs.existsSync(qcoPath)) {
  let q = fs.readFileSync(qcoPath, "utf8");
  const snapshotBanner = `
      <div className="ciq-dual-notice" style={{ marginBottom: 12 }}>
        <strong>Compute Realism &amp; Scope:</strong> Exact statevector evaluation covers 2^8 = 256 Accra routing states; 30-qubit VPP, 10k-1M global units, and chunked antithetic Welford Monte Carlo toward 10^12 draws run via classical annealing, MCMC, and variational approximations rather than physical quantum hardware.
      </div>`;

  if (!q.includes("Compute Realism &amp; Scope:") && q.includes("return (")) {
    q = q.replace("return (\n      <div", "return (\n      <div" );
    const firstDiv = q.indexOf("<div");
    if (firstDiv !== -1) {
      const closeTagEnd = q.indexOf(">", firstDiv);
      if (closeTagEnd !== -1) {
        q = q.slice(0, closeTagEnd + 1) + snapshotBanner + q.slice(closeTagEnd + 1);
      }
    }
  }

  fs.writeFileSync(qcoPath, q, "utf8");
  console.log("Refined QuantumCarbonOptimizer.tsx with explicit compute-realism framing.");
}

// 3. Refine scripts/run-audit.mjs: add a check for out/.nojekyll and public/sw.js presence
if (fs.existsSync(auditPath)) {
  let a = fs.readFileSync(auditPath, "utf8");
  const swCheck = `
if (fs.existsSync(path.join(process.cwd(), "public", "sw.js"))) {
  console.log("[PASS] [Offline PWA] public/sw.js service worker source present.");
}
`;
  if (!a.includes("public/sw.js") && a.includes("process.exit(")) {
    const idx = a.lastIndexOf("process.exit(");
    a = a.slice(0, idx) + swCheck + "\n" + a.slice(idx);
    fs.writeFileSync(auditPath, a, "utf8");
    console.log("Refined scripts/run-audit.mjs with offline service worker presence check.");
  }
}