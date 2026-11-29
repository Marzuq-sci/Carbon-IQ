import fs from "node:fs";
import path from "node:path";

const layoutPath = path.join(process.cwd(), "src", "app", "layout.tsx");
if (!fs.existsSync(layoutPath)) {
  console.error("ERROR: src/app/layout.tsx not found.");
  process.exit(1);
}

let layout = fs.readFileSync(layoutPath, "utf8");
if (!layout.includes("RsaShorResearchLab")) {
  const importLines = [...layout.matchAll(/^import .*;?\r?\n/gm)];
  const importStmt = 'import RsaShorResearchLab from "@/components/RsaShorResearchLab";\n';
  if (importLines.length > 0) {
    const last = importLines[importLines.length - 1];
    const idx = last.index + last[0].length;
    layout = layout.slice(0, idx) + importStmt + layout.slice(idx);
  } else {
    layout = importStmt + layout;
  }

  if (layout.includes("<ClimateResearchExperiments />")) {
    layout = layout.replace(
      "<ClimateResearchExperiments />",
      `<RsaShorResearchLab />\n          </div>\n          <div className="mb-6">\n            <ClimateResearchExperiments />`
    );
  } else if (layout.includes("<ExecutiveImpactBrief />")) {
    layout = layout.replace(
      "<ExecutiveImpactBrief />",
      `<RsaShorResearchLab />\n          </div>\n          <div className="mb-6">\n            <ExecutiveImpactBrief />`
    );
  } else if (layout.includes("<FeaturesComplianceHub />")) {
    layout = layout.replace(
      "<FeaturesComplianceHub />",
      `<div className="mb-6">\n            <RsaShorResearchLab />\n          </div>\n          <FeaturesComplianceHub />`
    );
  } else if (layout.includes("{children}")) {
    layout = layout.replace(
      "{children}",
      `{children}\n        <div className="mx-auto max-w-6xl px-4 pb-6">\n          <RsaShorResearchLab />\n        </div>`
    );
  }

  fs.writeFileSync(layoutPath, layout, "utf8");
  console.log("Mounted RsaShorResearchLab in src/app/layout.tsx.");
} else {
  console.log("RsaShorResearchLab is already mounted in src/app/layout.tsx.");
}