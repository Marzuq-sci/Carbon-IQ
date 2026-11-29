import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const appDir = path.join(root, "src", "app");

// 1. Cleanly remove any misplaced EU/Corridor injection from src/app/page.tsx
const pagePath = path.join(appDir, "page.tsx");
if (fs.existsSync(pagePath)) {
  let page = fs.readFileSync(pagePath, "utf8");
  page = page.replace(/\r?\n?\s*<div data-ciq-eu-global-shell="true"[\s\S]*?<\/div>\s*/g, "\n");
  page = page.replace(/\r?\n?\s*<div className="mx-auto max-w-6xl[^>]*>\s*<EuCbamProvenancePanel \/>\s*<\/div>\s*/g, "\n");
  page = page.replace(/\r?\n?\s*<div className="mx-auto max-w-6xl[^>]*>\s*<GlobalCorridorPortability \/>\s*<\/div>\s*/g, "\n");
  page = page.replace(/^import EuCbamProvenancePanel from "@\/components\/EuCbamProvenancePanel";\r?\n/gm, "");
  page = page.replace(/^import GlobalCorridorPortability from "@\/components\/GlobalCorridorPortability";\r?\n/gm, "");
  fs.writeFileSync(pagePath, page, "utf8");
  console.log("Cleaned misplaced injection from src/app/page.tsx.");
}

// 2. Mount GlobalCorridorPortability & EuCbamProvenancePanel cleanly after {children} in src/app/layout.tsx
const layoutPath = path.join(appDir, "layout.tsx");
if (fs.existsSync(layoutPath)) {
  let layout = fs.readFileSync(layoutPath, "utf8");

  if (!layout.includes("EuCbamProvenancePanel")) {
    const importLines = [...layout.matchAll(/^import .*;?\r?\n/gm)];
    const imports =
      'import GlobalCorridorPortability from "@/components/GlobalCorridorPortability";\n' +
      'import EuCbamProvenancePanel from "@/components/EuCbamProvenancePanel";\n';
    if (importLines.length > 0) {
      const last = importLines[importLines.length - 1];
      const idx = last.index + last[0].length;
      layout = layout.slice(0, idx) + imports + layout.slice(idx);
    } else {
      layout = imports + layout;
    }
  }

  if (!layout.includes('data-ciq-eu-global-shell="true"')) {
    const mountBlock = `{children}
        <div data-ciq-eu-global-shell="true" className="mx-auto max-w-6xl space-y-6 px-4 pb-10 pt-2">
          <GlobalCorridorPortability />
          <EuCbamProvenancePanel />
        </div>`;
    if (layout.includes("{children}")) {
      layout = layout.replace("{children}", mountBlock);
    }
  }

  fs.writeFileSync(layoutPath, layout, "utf8");
  console.log("Mounted EU CBAM & Global Corridor panels cleanly in src/app/layout.tsx.");
}

// 3. Patch postcss (GHSA-r28c-9q8g-f849) via package.json overrides without breaking Next.js 15
const pkgPath = path.join(root, "package.json");
if (fs.existsSync(pkgPath)) {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  pkg.overrides = { ...(pkg.overrides || {}), postcss: ">=8.5.18" };
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n", "utf8");
  console.log("Pinned postcss >=8.5.18 in package.json overrides.");
}

// 4. Fix CSP single-quote parsing and Zero-PIN false positive in scripts/run-audit.mjs
const auditPath = path.join(root, "scripts", "run-audit.mjs");
if (fs.existsSync(auditPath)) {
  let audit = fs.readFileSync(auditPath, "utf8");
  audit = audit.replace(
    /const cspMatch = html\.match\(\/http-equiv=\["'\]Content-Security-Policy\["'\]\[\^>\]\*content=\["'\]\(\[\^"'\]\+\)\["'\]\/i\);/,
    'const cspMatch = html.match(/http-equiv="Content-Security-Policy"[^>]*content="([^"]+)"/i);'
  );
  audit = audit.replace(
    /&& !\/never\|zero-pin\|no\\s\+pin\|not\\s\+store\/i\.test\(line\)/,
    '&& !/never|zero-pin|no\\s+pin|not\\s+store|do\\s+not|don\'t|without|encrypted\\s+on-device/i.test(line)'
  );
  fs.writeFileSync(auditPath, audit, "utf8");
  console.log("Fixed CSP & Zero-PIN regex checks in scripts/run-audit.mjs.");
}