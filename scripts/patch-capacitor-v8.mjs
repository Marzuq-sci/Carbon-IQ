import fs from "node:fs";

const pkgPath = "package.json";
const raw = fs.readFileSync(pkgPath, "utf8");
const pkg = JSON.parse(raw);
const target = "^8.6.3";
let updates = 0;

function syncMap(mapObj, label) {
  if (!mapObj || typeof mapObj !== "object") return;
  for (const k of Object.keys(mapObj)) {
    if (k === "@capacitor/core" || k === "@capacitor/android" || k === "@capacitor/cli" || k.startsWith("@capacitor/")) {
      if (mapObj[k] !== target) {
        console.log(`[${label}] ${k}: ${mapObj[k]} -> ${target}`);
        mapObj[k] = target;
        updates++;
      }
    }
  }
}

syncMap(pkg.dependencies, "dependencies");
syncMap(pkg.devDependencies, "devDependencies");
syncMap(pkg.optionalDependencies, "optionalDependencies");
syncMap(pkg.overrides, "overrides");
syncMap(pkg.resolutions, "resolutions");

if (pkg.pnpm && pkg.pnpm.overrides) {
  syncMap(pkg.pnpm.overrides, "pnpm.overrides");
}

fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n", "utf8");
console.log("Total package.json Capacitor entries updated:", updates);

// Verify no 7.x @capacitor/* remains anywhere in package.json
const after = fs.readFileSync(pkgPath, "utf8");
const badMatches = [...after.matchAll(/"@capacitor\/[^"]+"\s*:\s*"\^?7\.[^"]*"/g)].map((m) => m[0]);
console.log("Remaining ^7.x @capacitor entries in package.json:", badMatches);
if (badMatches.length > 0) {
  process.exit(1);
}