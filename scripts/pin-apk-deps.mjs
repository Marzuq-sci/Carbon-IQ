import fs from "node:fs";
import path from "node:path";

const apkPath = path.resolve(".github", "workflows", "build-apk.yml");
let yml = fs.readFileSync(apkPath, "utf8");

// Remove unpinned runtime npm install lines for @capacitor/android and @capacitor/assets
yml = yml.replace(/^[ \t]*npm install[^\n]*@capacitor\/(?:android|assets)[^\n]*\r?\n/gm, "");

// Ensure npm ci handles peer deps cleanly from the pinned lockfile
if (!yml.includes("npm ci --ignore-scripts --legacy-peer-deps")) {
  yml = yml.replace(/npm ci --ignore-scripts/g, "npm ci --ignore-scripts --legacy-peer-deps");
}

// Keep LF line endings for GitHub Actions YAML
yml = yml.replace(/\r\n/g, "\n");
fs.writeFileSync(apkPath, yml, "utf8");
console.log("Updated .github/workflows/build-apk.yml to use lockfile-pinned npm ci only.");