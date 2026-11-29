import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const compPath = path.join(root, "src", "components", "QuantumCarbonOptimizer.tsx");
let src = fs.readFileSync(compPath, "utf8");

if (!src.includes("MomoCheckoutFulfillment")) {
  src = src.replace(
    'import { Global10kSolverMode, runGlobal10kCarbonSolver } from "@/lib/global10kCarbon";',
    'import { Global10kSolverMode, runGlobal10kCarbonSolver } from "@/lib/global10kCarbon";\nimport MomoCheckoutFulfillment from "@/components/MomoCheckoutFulfillment";'
  );
}

if (!src.includes("researcherPassesRemaining")) {
  src = src.replace(
    "const [g10kSeed, setG10kSeed] = useState<number>(42);",
    "const [g10kSeed, setG10kSeed] = useState<number>(42);\n  const [researcherPassesRemaining, setResearcherPassesRemaining] = useState<number>(1);"
  );
}

src = src.replace(
  "5. 10,000-Unit Global",
  "5. Global Calc (10,000 Units)"
);

const mapsAndMomoBlock = `
            <div className="ciq-dual-notice" style={{ marginTop: 14 }}>
              <strong>Global Calculation + Google Maps + Plugin Sync Note:</strong> This tab performs a <strong>planetary/global 10,000-unit optimization</strong> (scaling Greater Accra's routing + idling + VPP model globally). Live road telemetry can pull <strong>Google Maps</strong> routes/traffic in connected builds—and whenever you add native maps, GPS, or MoMo plugins in Capacitor, run <code>npm run build &amp;&amp; npx cap sync android</code> to rebuild the native plugin bridge. Researcher 10,000-unit batch passes remaining: <strong>{researcherPassesRemaining}</strong>.
            </div>

            <MomoCheckoutFulfillment
              onResearchPassUnlocked={(granted) => setResearcherPassesRemaining((p) => p + granted)}
            />
`;

if (!src.includes("MomoCheckoutFulfillment onResearchPassUnlocked")) {
  const marker = "              </div>\n            </div>\n          </div>\n        )}\n      </div>";
  const lastIdx = src.lastIndexOf(marker);
  if (lastIdx !== -1) {
    src = src.slice(0, lastIdx) + mapsAndMomoBlock + src.slice(lastIdx);
  }
}

fs.writeFileSync(compPath, src, "utf8");
console.log("Wired Global Calc label, Google Maps / plugin rebuild guidance, researcher pass counter, and MoMo checkout.");