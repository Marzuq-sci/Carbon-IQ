import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

// 1. Add scaleUnits support (10000 vs 1000000) to src/lib/global10kCarbon.ts
const gPath = path.join(root, "src", "lib", "global10kCarbon.ts");
if (fs.existsSync(gPath)) {
  let g = fs.readFileSync(gPath, "utf8");
  if (!g.includes("scaleUnits")) {
    g = g.replace(
      "export function runGlobal10kCarbonSolver(\n  mode: Global10kSolverMode,\n  budgetRatio = 0.38,\n  steps = 180,\n  seed = 42\n): Global10kResult {",
      "export function runGlobal10kCarbonSolver(\n  mode: Global10kSolverMode,\n  budgetRatio = 0.38,\n  steps = 180,\n  seed = 42,\n  scaleUnits = 10000\n): Global10kResult {"
    );
    g = g.replace(
      "  const N = 10000;",
      "  const N = scaleUnits === 1000000 ? 1000000 : 10000;\n  const scaleMult = N / 10000;"
    );
    g = g.replace(
      "  const lambdaPeak = 0.085;",
      "  const lambdaPeak = 0.085 / Math.max(1, scaleMult * scaleMult);"
    );
    g = g.replace(
      "    const congestionWave = 1.0 + 0.45 * Math.sin(((bIdx - 3) / buckets) * Math.PI * 2);\n    const solarAdvantage = 1.0 - 0.32 * reg.solarShare * Math.cos(((bIdx - 7) / buckets) * Math.PI * 2);\n    const jitter = 0.8 + 0.4 * rng();\n\n    wLin[i] = 12.5 * reg.baseIntensityFactor * congestionWave * solarAdvantage * jitter;\n    abateTonnes[i] = 1.85 * (2.0 - solarAdvantage) * jitter;\n    loadKw[i] = (bIdx >= 14 && bIdx <= 17 ? 1.65 : 0.95) * jitter;",
      "    const congestionWave = 1.0 + 0.45 * Math.sin(((bIdx - 3) / buckets) * Math.PI * 2);\n    const solarAdvantage = 1.0 - 0.32 * reg.solarShare * Math.cos(((bIdx - 7) / buckets) * Math.PI * 2);\n    const jitter = 0.8 + 0.4 * rng();\n\n    wLin[i] = (12.5 / scaleMult) * reg.baseIntensityFactor * congestionWave * solarAdvantage * jitter;\n    abateTonnes[i] = 1.85 * (2.0 - solarAdvantage) * jitter;\n    loadKw[i] = ((bIdx >= 14 && bIdx <= 17 ? 1.65 : 0.95) / scaleMult) * jitter;"
    );
    g = g.replace(
      "  const targetActive = Math.max(500, Math.min(8500, Math.round(N * Math.max(0.1, Math.min(0.85, budgetRatio)))));",
      "  const targetActive = Math.max(50, Math.min(Math.round(N * 0.85), Math.round(N * Math.max(0.1, Math.min(0.85, budgetRatio)))));"
    );
    g = g.replace(
      "      capacity: reg.unitCount,",
      "      capacity: reg.unitCount * scaleMult,"
    );
    fs.writeFileSync(gPath, g, "utf8");
    console.log("Added 1,000,000-unit scaleUnits support to src/lib/global10kCarbon.ts");
  }
}

// 2. Add 1,000,000-unit pass to MomoCheckoutFulfillment.tsx
const mPath = path.join(root, "src", "components", "MomoCheckoutFulfillment.tsx");
if (fs.existsSync(mPath)) {
  let m = fs.readFileSync(mPath, "utf8");
  if (!m.includes("res-1m-batch")) {
    const oneMItem = `  {
  id: "res-1m-batch",
  title: "Researcher 1,000,000-Unit Planetary / N>10^6 Batch & Export Pass",
  category: "RESEARCH_10K_PASS",
  amountGhs: 120.0,
  fulfillmentSummary: "Unlocks 1,000,000-unit global optimization runs + multi-scale export bundle.",
  unlocksUnits: 1000000,
},\n`;
    m = m.replace("const CATALOG: FulfillmentItem[] = [\n", "const CATALOG: FulfillmentItem[] = [\n" + oneMItem);
    fs.writeFileSync(mPath, m, "utf8");
    console.log("Added 1,000,000-unit researcher pass to MomoCheckoutFulfillment.tsx");
  }
}

// 3. Wire 10k vs 1,000,000 unit toggle in QuantumCarbonOptimizer.tsx
const cPath = path.join(root, "src", "components", "QuantumCarbonOptimizer.tsx");
if (fs.existsSync(cPath)) {
  let c = fs.readFileSync(cPath, "utf8");
  if (!c.includes("g10kScaleUnits")) {
    c = c.replace(
      "const [g10kSeed, setG10kSeed] = useState<number>(42);",
      "const [g10kSeed, setG10kSeed] = useState<number>(42);\n  const [g10kScaleUnits, setG10kScaleUnits] = useState<number>(10000);"
    );
    c = c.replace(
      "runGlobal10kCarbonSolver(g10kMode, g10kBudgetRatio, g10kSteps, g10kSeed)",
      "runGlobal10kCarbonSolver(g10kMode, g10kBudgetRatio, g10kSteps, g10kSeed, g10kScaleUnits)"
    );
    c = c.replace(
      "5. Global Calc (10,000 Units)",
      "5. Global Calc ({g10kScaleUnits.toLocaleString()} Units)"
    );
    c = c.replace(
      "Global Dispatch Budget ({Math.round(g10kBudgetRatio * 10000)} / 10,000 units)",
      "Global Dispatch Budget ({Math.round(g10kBudgetRatio * g10kScaleUnits).toLocaleString()} / {g10kScaleUnits.toLocaleString()} units)"
    );
    const scaleSelector = `
            <div className="ciq-field">
              <label htmlFor="ciq-g10k-scale" className="ciq-label">
                Global Unit Scale ({g10kScaleUnits.toLocaleString()} Units)
              </label>
              <select
                id="ciq-g10k-scale"
                className="ciq-select"
                value={g10kScaleUnits}
                onChange={(e) => setG10kScaleUnits(Number(e.target.value))}
              >
                <option value={10000}>10,000 Global Units (Standard)</option>
                <option value={1000000}>1,000,000 Global Units (N &gt; 10^6 Lattice Scale)</option>
              </select>
            </div>
`;
    c = c.replace(
      '<label htmlFor="ciq-g10k-mode" className="ciq-label">\n                  10,000-Unit Solver Engine\n                </label>',
      '<label htmlFor="ciq-g10k-mode" className="ciq-label">\n                  Global Solver Engine ({g10kScaleUnits.toLocaleString()} Units)\n                </label>'
    );
    c = c.replace(
      '                <button\n                    type="button"\n                    className="ciq-mini-btn-primary"\n                    onClick={() => setG10kSeed((s) => s + 31)}\n                  >\n                    Reseed\n                  </button>',
      '                <button\n                    type="button"\n                    className="ciq-mini-btn-primary"\n                    onClick={() => setG10kSeed((s) => s + 31)}\n                  >\n                    Reseed\n                  </button>\n                  <button\n                    type="button"\n                    className="ciq-mini-btn"\n                    onClick={() => setG10kScaleUnits((u) => (u === 10000 ? 1000000 : 10000))}\n                  >\n                    {g10kScaleUnits === 10000 ? "Switch to 1M" : "Switch to 10k"}\n                  </button>'
    );
    void scaleSelector;
    fs.writeFileSync(cPath, c, "utf8");
    console.log("Wired 10,000 vs 1,000,000 global unit toggle into QuantumCarbonOptimizer.tsx");
  }
}