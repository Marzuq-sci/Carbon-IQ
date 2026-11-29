import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const qcoPath = path.join(root, "src", "components", "QuantumCarbonOptimizer.tsx");
const layoutPath = path.join(root, "src", "app", "layout.tsx");

function extractStateObjectKeys(src, stateVarName) {
  const rx = new RegExp(
    `const\\s*\\[${stateVarName}\\s*,\\s*(set[A-Za-z0-9_]+)\\]\\s*=\\s*useState(?:<[^>]+>)?\\(\\s*\\{([\\s\\S]*?)\\}\\s*\\)`
  );
  const m = src.match(rx);
  if (!m) return null;
  const setter = m[1];
  const body = m[2];
  const keys = [...body.matchAll(/^\s*([A-Za-z0-9_]+)\s*:/gm)].map((x) => x[1]);
  return { setter, keys };
}

function findStateHookByPattern(src, nameRegex) {
  const rx = /const\s*\[([A-Za-z0-9_]+)\s*,\s*(set[A-Za-z0-9_]+)\]\s*=\s*useState(?:<([^>]+)>)?\(([^)]*)\)/g;
  const matches = [];
  let m;
  while ((m = rx.exec(src)) !== null) {
    if (nameRegex.test(m[1])) {
      matches.push({ varName: m[1], setter: m[2], typeArg: m[3] || "", initArg: m[4] || "" });
    }
  }
  return matches;
}

if (fs.existsSync(qcoPath)) {
  let q = fs.readFileSync(qcoPath, "utf8");

  // Detect exact config state objects and keys in QuantumCarbonOptimizer.tsx
  const gamaInfo = extractStateObjectKeys(q, "gamaConfig");
  const mrvInfo = extractStateObjectKeys(q, "mrvConfig");
  const ptInfo = extractStateObjectKeys(q, "ptConfig");
  const subModeMatches = findStateHookByPattern(q, /mc.*(mode|tab|sub|view)/i);
  const subMode = subModeMatches[0] || null;

  console.log("Detected Tab 3 hooks:", {
    gama: gamaInfo,
    mrv: mrvInfo,
    pt: ptInfo,
    subMode,
  });

  // Build strictly type-safe updater statements matching ONLY keys that actually exist in each state object
  const buildObjectPatch = (info, candidates) => {
    if (!info) return "";
    const entries = [];
    for (const [keyPattern, valueExpr] of candidates) {
      const matchedKey = info.keys.find((k) => keyPattern.test(k));
      if (matchedKey) {
        entries.push(`${matchedKey}: ${valueExpr}`);
      }
    }
    if (entries.length === 0) return "";
    return `${info.setter}((prev) => ({ ...prev, ${entries.join(", ")} }));`;
  };

  const pickSubModeValue = (keywordRegex) => {
    if (!subMode) return null;
    const literals = [...(subMode.typeArg + " " + subMode.initArg).matchAll(/["']([^"']+)["']/g)].map((x) => x[1]);
    return literals.find((lit) => keywordRegex.test(lit)) || null;
  };

  const gamaLiteral = pickSubModeValue(/gama|humidity|telemetry|pm25/i);
  const mrvLiteral = pickSubModeValue(/mrv|cbam|credit|revenue/i);
  const ptLiteral = pickSubModeValue(/pt|temper|mcmc|replica/i);

  const setModeExpr = (lit) => (subMode && lit ? `${subMode.setter}(${JSON.stringify(lit)});` : "");

  const presetAccraBody = [
    setModeExpr(gamaLiteral),
    buildObjectPatch(gamaInfo, [
      [/frame|sample|draw|count|num/i, "1000"],
      [/sigma|noise/i, "0.22"],
      [/rh|humid/i, "88"],
      [/bme|calibrat/i, "false"],
      [/drift|coastal/i, "true"],
      [/seed/i, "8801"],
    ]),
    'setActiveTab3Preset("ACCRA_RAINY_88RH");',
  ]
    .filter(Boolean)
    .join(" ");

  const presetCbamBody = [
    setModeExpr(mrvLiteral),
    buildObjectPatch(mrvInfo, [
      [/frame|trial|sample|draw|iter|count/i, "1500"],
      [/price|ets|cbam|eur/i, "92"],
      [/pass|verif|fraud|rate/i, "0.86"],
      [/waste|mass|ton|kg/i, "220"],
      [/seed/i, "2026"],
    ]),
    buildObjectPatch(gamaInfo, [
      [/frame|sample|draw|count|num/i, "1000"],
      [/bme|calibrat/i, "true"],
    ]),
    'setActiveTab3Preset("EU_CBAM_2026_STEEL");',
  ]
    .filter(Boolean)
    .join(" ");

  const presetLondonBody = [
    setModeExpr(ptLiteral || gamaLiteral),
    buildObjectPatch(ptInfo, [
      [/sweep|step|iter|sample/i, "300"],
      [/replica|chain/i, "6"],
      [/beta.*max|betaHigh|betaEnd/i, "4.5"],
      [/beta.*min|betaLow|betaStart/i, "0.15"],
      [/seed/i, "4420"],
    ]),
    buildObjectPatch(gamaInfo, [
      [/frame|sample|draw|count|num/i, "1000"],
      [/sigma|noise/i, "0.24"],
      [/rh|humid/i, "78"],
      [/bme|calibrat/i, "true"],
      [/seed/i, "4420"],
    ]),
    'setActiveTab3Preset("LONDON_RUSH_DETOUR");',
  ]
    .filter(Boolean)
    .join(" ");

  const presetAuditBody = [
    setModeExpr(gamaLiteral),
    buildObjectPatch(gamaInfo, [
      [/frame|sample|draw|count|num/i, "2000"],
      [/sigma|noise/i, "0.18"],
      [/rh|humid/i, "82"],
      [/bme|calibrat/i, "true"],
      [/seed/i, "42"],
    ]),
    buildObjectPatch(mrvInfo, [
      [/frame|trial|sample|draw|iter|count/i, "2000"],
      [/price|ets|cbam|eur/i, "86"],
      [/pass|verif|fraud|rate/i, "0.92"],
    ]),
    'setActiveTab3Preset("AUDIT_2000_CAL");',
  ]
    .filter(Boolean)
    .join(" ");

  // Add activeTab3Preset state cleanly if not already present
  if (!q.includes("activeTab3Preset")) {
    const firstStateMatch = q.match(/const\s*\[[A-Za-z0-9_]+\s*,\s*set[A-Za-z0-9_]+\]\s*=\s*useState[^\n]*;\r?\n/);
    if (firstStateMatch) {
      const idx = firstStateMatch.index + firstStateMatch[0].length;
      q =
        q.slice(0, idx) +
        '  const [activeTab3Preset, setActiveTab3Preset] = useState<string>("");\n' +
        q.slice(idx);
    }
  }

  const presetBarStart = "{/* === TAB 3 1-CLICK PRACTICAL PRESETS START === */}";
  const presetBarEnd = "{/* === TAB 3 1-CLICK PRACTICAL PRESETS END === */}";

  const presetBarJsx = `${presetBarStart}
          <div className="ciq-reg-subbox" style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <div>
                <div className="ciq-kicker" style={{ color: "#003399" }}>
                  ★ 1-Click Tab 3 Practical Scenarios (Auto-Fills Live Sliders)
                </div>
                <p className="ciq-note" style={{ marginTop: 3 }}>
                  Click any real-world scenario to auto-fill the Monte Carlo sliders below and switch to the matching engine immediately.
                </p>
              </div>
              {activeTab3Preset && (
                <span className="ciq-badge-locked">Active Preset: {activeTab3Preset}</span>
              )}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
              <button
                type="button"
                className={activeTab3Preset === "ACCRA_RAINY_88RH" ? "ciq-btn-primary" : "ciq-btn-outline"}
                style={{ fontSize: "0.76rem" }}
                onClick={() => { ${presetAccraBody} }}
              >
                <span>Accra Rainy Season (88% RH · Raw Drift)</span>
              </button>
              <button
                type="button"
                className={activeTab3Preset === "EU_CBAM_2026_STEEL" ? "ciq-btn-primary" : "ciq-btn-outline"}
                style={{ fontSize: "0.76rem" }}
                onClick={() => { ${presetCbamBody} }}
              >
                <span>EU CBAM 2026 Steel Exporter Stress Test</span>
              </button>
              <button
                type="button"
                className={activeTab3Preset === "LONDON_RUSH_DETOUR" ? "ciq-btn-primary" : "ciq-btn-outline"}
                style={{ fontSize: "0.76rem" }}
                onClick={() => { ${presetLondonBody} }}
              >
                <span>London &amp; Schengen Rush-Hour Detour Check</span>
              </button>
              <button
                type="button"
                className={activeTab3Preset === "AUDIT_2000_CAL" ? "ciq-btn-primary" : "ciq-btn-outline"}
                style={{ fontSize: "0.76rem" }}
                onClick={() => { ${presetAuditBody} }}
              >
                <span>Audit-Grade 2,000 Frames (BME280 Calibrated)</span>
              </button>
            </div>
          </div>
          ${presetBarEnd}`;

  if (q.includes(presetBarStart) && q.includes(presetBarEnd)) {
    const rx = new RegExp(
      presetBarStart.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") +
        "[\\s\\S]*?" +
        presetBarEnd.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    );
    q = q.replace(rx, presetBarJsx);
    console.log("Updated existing Tab 3 1-click slider preset bar in QuantumCarbonOptimizer.tsx.");
  } else {
    // Anchor inside Tab 3 JSX: look for common Tab 3 markers (Monte Carlo sub-tab or gamaConfig slider block)
    const tab3AnchorPatterns = [
      /(\{\s*activeTab\s*===\s*["'](?:MONTE_CARLO|MC|MONTE|mc|tab3|3)["']\s*&&\s*\(\s*\r?\n\s*<div[^>]*>)/,
      /(<div[^>]*>\s*\r?\n\s*[^\n]*GAMA Telemetry &amp; Coastal Humidity)/,
      /(<div[^>]*>\s*\r?\n\s*[^\n]*A\.\s*GAMA)/,
      /(<MonteCarloPracticalPlaybook\s*\/>)/,
    ];

    let injected = false;
    for (const pat of tab3AnchorPatterns) {
      if (pat.test(q)) {
        q = q.replace(pat, (match) => `${match}\n${presetBarJsx}`);
        injected = true;
        console.log("Injected Tab 3 1-click slider preset bar into QuantumCarbonOptimizer.tsx.");
        break;
      }
    }

    if (!injected) {
      const fallbackMarker = "Compute Realism &amp; Scope:";
      const idx = q.indexOf(fallbackMarker);
      if (idx !== -1) {
        const closeDiv = q.indexOf("</div>", idx);
        if (closeDiv !== -1) {
          const pos = closeDiv + "</div>".length;
          q = q.slice(0, pos) + "\n" + presetBarJsx + q.slice(pos);
          injected = true;
          console.log("Injected Tab 3 1-click slider preset bar after Compute Realism banner.");
        }
      }
    }

    if (!injected) {
      console.error("ERROR: Could not locate Tab 3 injection point in QuantumCarbonOptimizer.tsx.");
      process.exit(1);
    }
  }

  fs.writeFileSync(qcoPath, q, "utf8");
}

// 3. Mount ExecutiveImpactBrief inside src/app/layout.tsx right above FeaturesComplianceHub (idempotent)
if (fs.existsSync(layoutPath)) {
  let layout = fs.readFileSync(layoutPath, "utf8");
  if (!layout.includes("ExecutiveImpactBrief")) {
    const importLines = [...layout.matchAll(/^import .*;?\r?\n/gm)];
    const importStmt = 'import ExecutiveImpactBrief from "@/components/ExecutiveImpactBrief";\n';
    if (importLines.length > 0) {
      const last = importLines[importLines.length - 1];
      const idx = last.index + last[0].length;
      layout = layout.slice(0, idx) + importStmt + layout.slice(idx);
    } else {
      layout = importStmt + layout;
    }

    if (layout.includes("<FeaturesComplianceHub />")) {
      layout = layout.replace(
        "<FeaturesComplianceHub />",
        `<div className="mb-6">\n            <ExecutiveImpactBrief />\n          </div>\n          <FeaturesComplianceHub />`
      );
    } else if (layout.includes("{children}")) {
      layout = layout.replace(
        "{children}",
        `{children}\n        <div className="mx-auto max-w-6xl px-4 pb-6">\n          <ExecutiveImpactBrief />\n        </div>`
      );
    }

    fs.writeFileSync(layoutPath, layout, "utf8");
    console.log("Mounted ExecutiveImpactBrief in src/app/layout.tsx.");
  } else {
    console.log("ExecutiveImpactBrief already mounted in src/app/layout.tsx.");
  }
}