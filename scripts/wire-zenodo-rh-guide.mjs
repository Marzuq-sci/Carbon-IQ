import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const momoPath = path.join(root, "src", "components", "MomoCheckoutFulfillment.tsx");
if (!fs.existsSync(momoPath)) {
  console.error("ERROR: src/components/MomoCheckoutFulfillment.tsx not found.");
  process.exit(1);
}

let m = fs.readFileSync(momoPath, "utf8");
const zenodoUrl = "https://zenodo.org/records/24608640";

// Ensure RH_SPECTRAL_BUNDLE is in the FulfillmentItem category union
m = m.replace(
  '"RESEARCH_10K_PASS" | "GREEN_CORRIDOR_DISPATCH" | "BSF_WASTE_VOUCHER"',
  '"RESEARCH_10K_PASS" | "RH_SPECTRAL_BUNDLE" | "GREEN_CORRIDOR_DISPATCH" | "BSF_WASTE_VOUCHER"'
);

// Update or insert the Zenodo-linked RH Readable Guide item in CATALOG
const rhItemBlock = `  {
  id: "rh-readable-spectral-pass",
  title: "Readable RH Proof-Architecture Guide & Berry-Keating Spectral Lab (Zenodo)",
  category: "RH_SPECTRAL_BUNDLE",
  amountGhs: 60.0,
  fulfillmentSummary: "Unlocks Zenodo Readable RH Guide (https://zenodo.org/records/24608640) + Berry-Keating spectral lab parameters.",
},`;

if (m.includes('id: "rh-readable-spectral-pass"')) {
  m = m.replace(
    /\{\s*id:\s*"rh-readable-spectral-pass"[\s\S]*?\},/,
    rhItemBlock
  );
} else {
  m = m.replace(
    "const CATALOG: FulfillmentItem[] = [\n",
    "const CATALOG: FulfillmentItem[] = [\n" + rhItemBlock + "\n"
  );
}

// Track unlocked Zenodo RH guide state and render a direct link when fulfilled
if (!m.includes("rhGuideUnlocked")) {
  m = m.replace(
    "const [history, setHistory] = useState<IssuedReceipt[]>([]);",
    "const [history, setHistory] = useState<IssuedReceipt[]>([]);\n  const [rhGuideUnlocked, setRhGuideUnlocked] = useState<boolean>(false);"
  );
}

if (!m.includes("setRhGuideUnlocked(true)")) {
  m = m.replace(
    'if (selectedItem.category === "RESEARCH_10K_PASS" && onResearchPassUnlocked) {\n         onResearchPassUnlocked(5);\n       }',
    'if (selectedItem.category === "RESEARCH_10K_PASS" && onResearchPassUnlocked) {\n         onResearchPassUnlocked(5);\n       }\n       if (selectedItem.category === "RH_SPECTRAL_BUNDLE") {\n         setRhGuideUnlocked(true);\n       }'
  );
}

const zenodoLinkPanel = `
      {rhGuideUnlocked && (
        <div className="ciq-reg-subbox" style={{ marginTop: 12 }}>
          <div className="ciq-batch-top">
            <span className="ciq-kicker" style={{ color: "#003399" }}>
              Unlocked Readable RH Proof-Architecture &amp; Spectral Lab Guide
            </span>
            <span className="ciq-badge-locked">ZENODO ACCESS ACTIVE</span>
          </div>
          <p className="ciq-note" style={{ marginTop: 6 }}>
            Open your Zenodo readable synthesis, Lean 4 reduction templates, and Berry-Keating / spectral-physics exposition:{" "}
            <a
              href="${zenodoUrl}"
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontWeight: 700, color: "#003399", textDecoration: "underline" }}
            >
              ${zenodoUrl}
            </a>
          </p>
        </div>
      )}
`;

if (!m.includes("ZENODO ACCESS ACTIVE")) {
  m = m.replace(
    '{receipt && (',
    zenodoLinkPanel + '\n         {receipt && ('
  );
}

fs.writeFileSync(momoPath, m, "utf8");
console.log("Wired https://zenodo.org/records/24608640 into RH Readable Guide checkout & fulfillment.");