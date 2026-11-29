import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

// 1. Clean package.json: remove @capacitor/assets (drops sharp@0.32.6), move @capacitor/cli to devDependencies, align v8
const pkgPath = path.join(root, "package.json");
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
const capTarget = "^8.6.3";

for (const sec of ["dependencies", "devDependencies", "optionalDependencies", "overrides", "resolutions"]) {
  if (!pkg[sec] || typeof pkg[sec] !== "object") continue;
  if (pkg[sec]["@capacitor/assets"]) {
    delete pkg[sec]["@capacitor/assets"];
    console.log(`[package.json] Removed @capacitor/assets from ${sec} (eliminates sharp@0.32.6 & audit issues).`);
  }
  for (const key of ["@capacitor/core", "@capacitor/android", "@capacitor/cli"]) {
    if (pkg[sec][key]) {
      pkg[sec][key] = capTarget;
    }
  }
}

if (pkg.dependencies && pkg.dependencies["@capacitor/cli"]) {
  pkg.devDependencies = pkg.devDependencies || {};
  pkg.devDependencies["@capacitor/cli"] = capTarget;
  delete pkg.dependencies["@capacitor/cli"];
  console.log("[package.json] Moved @capacitor/cli from dependencies to devDependencies.");
}

fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n", "utf8");

// 2. Remove unused imports and stray `n literals in src/app/layout.tsx
const layoutPath = path.join(root, "src", "app", "layout.tsx");
if (fs.existsSync(layoutPath)) {
  let layout = fs.readFileSync(layoutPath, "utf8").replace(/`n/g, "\n");
  const unusedChecks = [
    { symbol: "ActionIcon", re: /^import\s+\{\s*ActionIcon\s*\}\s+from\s+["']@\/components\/ActionIcons["'];?\r?\n/gm },
    { symbol: "TapToSpeakToggle", re: /^import\s+TapToSpeakToggle\s+from\s+["']@\/components\/TapToSpeakToggle["'];?\r?\n/gm },
    { symbol: "ChronicHospitalUber", re: /^import\s+ChronicHospitalUber\s+from\s+["']@\/components\/ChronicHospitalUber["'];?\r?\n/gm },
  ];
  for (const item of unusedChecks) {
    const stripped = layout.replace(item.re, "");
    if (stripped !== layout && !new RegExp(`\\b${item.symbol}\\b`).test(stripped)) {
      layout = stripped;
      console.log(`[layout.tsx] Removed unused import: ${item.symbol}`);
    }
  }
  fs.writeFileSync(layoutPath, layout, "utf8");
}

// 3. Scan all src/**/*.tsx files for accidental quoted <ActionIcon .../> strings inside expressions
function walkTsx(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walkTsx(full));
    } else if (entry.name.endsWith(".tsx")) {
      results.push(full);
    }
  }
  return results;
}

const brokenExprIconRe = /(?<=[\?:(\{,]\s*)"((?:[^"\r\n]*<ActionIcon\s+name="[A-Z_]+"[^>]*\/>)+[^"\r\n]*)"/g;
for (const filePath of walkTsx(path.join(root, "src"))) {
  const src = fs.readFileSync(filePath, "utf8");
  const fixed = src.replace(brokenExprIconRe, "(<>$1</>)");
  if (fixed !== src) {
    fs.writeFileSync(filePath, fixed, "utf8");
    console.log(`[tsx] Fixed quoted <ActionIcon /> expression in ${path.relative(root, filePath)}`);
  }
}

// 4. Upgrade Java 17 -> 21 in GitHub Actions workflows for Capacitor 8 Android APK compatibility
const wfDir = path.join(root, ".github", "workflows");
if (fs.existsSync(wfDir)) {
  for (const file of fs.readdirSync(wfDir)) {
    if (!/\.ya?ml$/i.test(file)) continue;
    const fp = path.join(wfDir, file);
    const yml = fs.readFileSync(fp, "utf8");
    const updated = yml.replace(/(java-version\s*:\s*['"]?)17(['"]?)/g, "$121$2");
    if (updated !== yml) {
      fs.writeFileSync(fp, updated, "utf8");
      console.log(`[workflow] Upgraded java-version 17 -> 21 in .github/workflows/${file}`);
    }
  }
}