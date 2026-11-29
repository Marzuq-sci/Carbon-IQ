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

const emblemHelper = `function RepositoryEmblemStrip() {
  return (
    <div
      aria-label="Zenodo repository ecosystem badges: CERN, OpenAIRE, EU emblem, Lean 4 and MIT license"
      style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginTop: 8 }}
    >
      <span className="ciq-badge-locked" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M4 12h16" />
          <ellipse cx="12" cy="12" rx="4.5" ry="9" />
        </svg>
        <span>CERN</span>
      </span>
      <span className="ciq-badge-locked" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="13" r="6" />
          <path d="M18 5v6M15 8h6" />
        </svg>
        <span>OpenAIRE</span>
      </span>
      <span className="ciq-badge-locked" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
        <svg width="16" height="14" viewBox="0 0 28 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <rect x="1.5" y="1.5" width="25" height="17" rx="1.5" />
          <circle cx="14" cy="10" r="5" strokeDasharray="1.6 2.6" />
        </svg>
        <span>EU Repository</span>
      </span>
      <span className="ciq-badge-locked">Lean 4</span>
      <span className="ciq-badge-locked">MIT License</span>
    </div>
  );
}
`;

if (!m.includes("function RepositoryEmblemStrip")) {
  m = m.replace("const CATALOG: FulfillmentItem[] = [", emblemHelper + "\nconst CATALOG: FulfillmentItem[] = [");
}

m = m.replace(
  "Unlocks Zenodo Readable RH Guide (https://zenodo.org/records/24608640) + Berry-Keating spectral lab parameters.",
  "Unlocks Zenodo Readable RH Guide (https://zenodo.org/records/24608640) with Lean 4 notes, MIT code license, and Berry-Keating lab."
);

const updatedPanel = `         {rhGuideUnlocked && (
        <div className="ciq-reg-subbox" style={{ marginTop: 12 }}>
          <div className="ciq-batch-top">
            <span className="ciq-kicker" style={{ color: "#003399" }}>
              Unlocked Readable RH Proof-Architecture Guide · Lean 4 &amp; MIT License
            </span>
            <span className="ciq-badge-locked">ZENODO ACCESS ACTIVE</span>
          </div>
          <p className="ciq-note" style={{ marginTop: 6 }}>
            Open your Zenodo readable synthesis, pure-ASCII Lean 4 contradiction reductions, and Berry-Keating spectral lab (code under <strong>MIT License</strong>):{" "}
            <a
              href="${zenodoUrl}"
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontWeight: 700, color: "#003399", textDecoration: "underline" }}
            >
              ${zenodoUrl}
            </a>
          </p>
          <RepositoryEmblemStrip />
        </div>
      )}`;

if (m.includes("Unlocked Readable RH Proof-Architecture &amp; Spectral Lab Guide")) {
  m = m.replace(
    /\{rhGuideUnlocked && \([\s\S]*?\)\}/,
    updatedPanel
  );
} else if (!m.includes("RepositoryEmblemStrip />")) {
  m = m.replace("{receipt && (", updatedPanel + "\n         {receipt && (");
}

fs.writeFileSync(momoPath, m, "utf8");
console.log("Updated MomoCheckoutFulfillment.tsx with CERN/OpenAIRE/EU SVG badges, Lean 4, and MIT License.");