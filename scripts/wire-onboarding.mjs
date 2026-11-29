import fs from "node:fs";
import path from "node:path";

const layoutPath = path.join(process.cwd(), "src", "app", "layout.tsx");
if (!fs.existsSync(layoutPath)) {
  console.error("ERROR: src/app/layout.tsx not found.");
  process.exit(1);
}

let layout = fs.readFileSync(layoutPath, "utf8");

if (!layout.includes("NewUserOnboarding")) {
  const importLines = [...layout.matchAll(/^import .*;?\r?\n/gm)];
  const importStmt = 'import NewUserOnboarding from "@/components/NewUserOnboarding";\n';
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
      "<NewUserOnboarding />\n          <FeaturesComplianceHub />"
    );
  } else if (layout.includes("{children}")) {
    layout = layout.replace("{children}", "<NewUserOnboarding />\n        {children}");
  }

  fs.writeFileSync(layoutPath, layout, "utf8");
  console.log("Mounted NewUserOnboarding in src/app/layout.tsx");
} else {
  console.log("NewUserOnboarding is already mounted in src/app/layout.tsx");
}