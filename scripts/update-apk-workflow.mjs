import fs from "node:fs";
import path from "node:path";

const apkPath = path.resolve(".github", "workflows", "build-apk.yml");
let yml = fs.readFileSync(apkPath, "utf8");

// Ensure npm installs inside the Capacitor build step resolve peer deps cleanly
yml = yml.replaceAll(
  "npm install --no-save @capacitor/android",
  "npm install --no-save --legacy-peer-deps @capacitor/android"
);
yml = yml.replaceAll(
  "npm install --no-save -D @capacitor/assets",
  "npm install --no-save --legacy-peer-deps -D @capacitor/assets"
);

// Guard @capacitor/assets so missing source icon/splash files don't fail the APK build
yml = yml.replaceAll(
  "npx @capacitor/assets generate --android --iconBackgroundColor '#193B33' --splashBackgroundColor '#193B33'",
  "npx @capacitor/assets generate --android --iconBackgroundColor '#193B33' --splashBackgroundColor '#193B33' || true"
);

fs.writeFileSync(apkPath, yml, "utf8");
console.log("Updated .github/workflows/build-apk.yml for --legacy-peer-deps and resilient asset generation.");