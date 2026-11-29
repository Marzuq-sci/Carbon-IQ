import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

// 1. Add JSON & CSV export helpers for 30-Qubit VPP, 10k/1M Global, and Monte Carlo results
const mcPath = path.join(root, "src", "lib", "monteCarloEngine.ts");
if (fs.existsSync(mcPath)) {
  let mc = fs.readFileSync(mcPath, "utf8");
  if (!mc.includes("export function exportSimulationBundleJson")) {
    const bundleExport = `
export function exportSimulationBundleJson(bundle: {
  exportedAtUtc: string;
  ciNote: string;
  routingSummary: unknown;
  vppComparison: unknown;
  monteCarlo: unknown;
  globalScale: unknown;
}): string {
  return JSON.stringify(bundle, null, 2);
}

export function exportGlobalRegionsCsv(
  regions: Array<{
    id: string;
    name: string;
    hub: string;
    active: number;
    capacity: number;
    abatedTonnes: number;
  }>
): string {
  const NL = String.fromCharCode(10);
  const header = "region_id,region_name,hub,active_units,capacity_units,abated_tco2e";
  const lines = regions.map((r) =>
    [
      r.id,
      '"' + r.name.replace(/"/g, '""') + '"',
      '"' + r.hub.replace(/"/g, '""') + '"',
      r.active,
      r.capacity,
      r.abatedTonnes.toFixed(2),
    ].join(",")
  );
  return [header, ...lines].join(NL) + NL;
}
`;
    mc = mc.trimEnd() + "\n" + bundleExport;
    fs.writeFileSync(mcPath, mc, "utf8");
    console.log("Added JSON and CSV bundle export helpers to src/lib/monteCarloEngine.ts");
  }
}

// 2. Wire organization-linked MoMo account details & CI honesty into MomoCheckoutFulfillment.tsx
const momoPath = path.join(root, "src", "components", "MomoCheckoutFulfillment.tsx");
if (fs.existsSync(momoPath)) {
  let m = fs.readFileSync(momoPath, "utf8");
  if (!m.includes("CarbonIQ Organization MoMo Settlement Account")) {
    m = m.replace(
      'const CATALOG: FulfillmentItem[] = [',
      `const ORG_MOMO_ACCOUNT = {
  organizationName: "CarbonIQ Research & Optimization (Accra / UG)",
  merchantOrWalletLabel: "Linked Org MoMo Account (Configure Merchant ID / Collection Gateway)",
  settlementCurrency: "GHS",
  ciDisclosure:
    "Local build/audit checks verify code locally; remote CI/CD and live MoMo gateway settlement require remote runner and payment-provider confirmation.",
};

const CATALOG: FulfillmentItem[] = [`
    );

    m = m.replace(
      "MoMo Checkout, Instant Receipt &amp; Actual Fulfillment (Researcher 10,000-Unit Pass &amp; Dispatch)",
      "Organization MoMo Checkout, Receipt &amp; Service Fulfillment"
    );

    m = m.replace(
      '<p className="ciq-note" style={{ marginBottom: 10 }}>',
      `<p className="ciq-note" style={{ marginBottom: 6 }}>
          <strong>Payee:</strong> {ORG_MOMO_ACCOUNT.organizationName} · <strong>{ORG_MOMO_ACCOUNT.merchantOrWalletLabel}</strong>
        </p>
        <p className="ciq-note" style={{ marginBottom: 10 }}>`
    );

    fs.writeFileSync(momoPath, m, "utf8");
    console.log("Updated MomoCheckoutFulfillment.tsx with organization MoMo account and CI honesty note");
  }
}

// 3. Add honest CI status badge/note + right-format JSON/CSV/QASM/FQkit/Py export bar in QuantumCarbonOptimizer.tsx
const compPath = path.join(root, "src", "components", "QuantumCarbonOptimizer.tsx");
if (fs.existsSync(compPath)) {
  let c = fs.readFileSync(compPath, "utf8");
  if (!c.includes("exportSimulationBundleJson")) {
    c = c.replace(
      'import {\n  estimateTrillionScaleMonteCarlo,',
      'import {\n  estimateTrillionScaleMonteCarlo,\n  exportGlobalRegionsCsv,\n  exportSimulationBundleJson,'
    );
  }
  if (!c.includes("Local Check vs. Remote CI:")) {
    c = c.replace(
      "<strong>Scale Architecture:</strong> Exact qubit statevectors ($2^n$) are used where tractable (8-qubit Accra routing QAOA), while 30-qubit VPP and 10,000-unit global optimization use polynomial-scaling Simulated Annealing and Variational Neural Annealing offline with zero QPU dependency.",
      "<strong>Local Check vs. Remote CI &amp; Scale:</strong> Local builds/audits only verify your local workspace—remote GitHub Actions logs determine whether cloud CI passes. Exact statevectors ($2^n$) run for small registers (8-qubit QAOA + FQkit/OpenQASM export), while 30-qubit VPP, 10k–1M global units, and chunked Monte Carlo scale via annealing, neural annealing, and variance-reduced sampling."
    );
  }
  if (!c.includes("Export Full Results (.json)")) {
    const exportBar = `
        <div className="ciq-action-row" style={{ marginBottom: 14 }}>
          <button
            type="button"
            className="ciq-btn-outline"
            onClick={() =>
              downloadTextFile(
                "carboniq-results-bundle.json",
                exportSimulationBundleJson({
                  exportedAtUtc: new Date().toISOString(),
                  ciNote: "Local pre-push check only; verify remote GitHub Actions runs independently.",
                  routingSummary: {
                    lambda1: routing.lambda1,
                    gpsCost: routing.gpsCost,
                    quboOptimalCost: routing.quboOptimalCost,
                    costReductionPct: routing.costReductionPct,
                  },
                  vppComparison: {
                    saPeakShavingPct: vpp.peakShavingPct,
                    vcaPeakShavingPct: vppVca.peakShavingPct,
                  },
                  monteCarlo: {
                    frames: gamaMc.config.frames,
                    meanReductionPct: gamaMc.meanReductionPct,
                    ci95Pct: gamaMc.ci95Pct,
                    chunkedDrawsProcessed: trillionChunkState.processedDraws,
                  },
                  globalScale: {
                    scaleUnits: g10kScaleUnits,
                    mode: global10k.solverMode,
                    costReductionPct: global10k.costReductionPct,
                    co2AbatedTonnes: global10k.co2AbatedTonnes,
                  },
                }),
                "application/json;charset=utf-8"
              )
            }
          >
            <span>Export Full Results (.json)</span>
          </button>
          <button
            type="button"
            className="ciq-btn-outline"
            onClick={() =>
              downloadTextFile(
                "carboniq-global-" + g10kScaleUnits + "-regions.csv",
                exportGlobalRegionsCsv(global10k.regionBreakdown),
                "text/csv;charset=utf-8"
              )
            }
          >
            <span>Export Global Table (.csv)</span>
          </button>
          <button type="button" className="ciq-btn-outline" onClick={handleDownloadFqkit}>
            <span>Export FQkit (.py)</span>
          </button>
          <button type="button" className="ciq-btn-outline" onClick={handleDownloadQasm}>
            <span>Export OpenQASM 3.0 (.qasm)</span>
          </button>
        </div>
`;
    c = c.replace(
      '<div className="ciq-tabs" role="tablist"',
      exportBar + '\n        <div className="ciq-tabs" role="tablist"'
    );
  }
  fs.writeFileSync(compPath, c, "utf8");
  console.log("Added CI honesty disclosure and right-format JSON/CSV/FQkit/QASM exports to QuantumCarbonOptimizer.tsx");
}