import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const labPath = path.join(root, "src", "components", "RsaShorResearchLab.tsx");

if (!fs.existsSync(labPath)) {
  console.error("ERROR: src/components/RsaShorResearchLab.tsx not found.");
  process.exit(1);
}

let code = fs.readFileSync(labPath, "utf8");
const marker = "ciq-bank-pitch-brief";

if (!code.includes(marker)) {
  const pitchBlock = `
        {/* Bank of Ghana & Commercial Banks Pitching Brief */}
        <div
          id="${marker}"
          className="ciq-reg-subbox"
          style={{ marginTop: 14 }}
        >
          <div className="ciq-kicker" style={{ color: "#003399" }}>
            Bank of Ghana &amp; Commercial Banks Pitching Points
          </div>
          <ul className="ciq-note" style={{ marginTop: 6, paddingLeft: 18, listStyleType: "disc" }}>
            <li>
              <strong>Zero-Custody &amp; Act 987 Boundary:</strong> CarbonIQ does not hold customer
              deposits or replace central clearing rails; it operates as a telemetry, MRV, and
              optimization layer alongside licensed banks and PSPs.
            </li>
            <li>
              <strong>Zero-PIN Hygiene &amp; Offline Vault:</strong> Never collects PINs, passwords, or
              OTPs; private keys stay offline in an encrypted vault outside client bundles and Git.
            </li>
            <li>
              <strong>Rail Disruptions vs. Crypto Integrity:</strong> App slowdowns, maintenance, or
              temporary limits are channel/operational events—not cryptographic breaks—while
              idempotent event keys and Dual-PQC (ML-KEM-768 + QCSD-3328 + HKDF-SHA-512 +
              AES-256-GCM) protect payloads.
            </li>
          </ul>
        </div>
`;

  const targetAnchor = "{/* Unified Standalone Python Export */}";
  if (code.includes(targetAnchor)) {
    code = code.replace(targetAnchor, pitchBlock + "\n        " + targetAnchor);
  } else {
    const lastDivIdx = code.lastIndexOf("</div>");
    if (lastDivIdx === -1) {
      console.error("ERROR: Could not find closing container in RsaShorResearchLab.tsx.");
      process.exit(1);
    }
    code = code.slice(0, lastDivIdx) + pitchBlock + "\n      " + code.slice(lastDivIdx);
  }

  fs.writeFileSync(labPath, code, "utf8");
  console.log("Added Bank of Ghana & Commercial Banks pitching points to RsaShorResearchLab.tsx.");
} else {
  console.log("Bank pitching points already present in RsaShorResearchLab.tsx.");
}