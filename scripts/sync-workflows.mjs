import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const wfDir = path.join(root, ".github", "workflows");

// 1. Harden both Web (Pages) and Android (APK) workflows IN PLACE without altering 40-char SHA pins
if (!fs.existsSync(wfDir)) {
  console.error("ERROR: .github/workflows directory not found.");
  process.exit(1);
}

for (const file of fs.readdirSync(wfDir)) {
  if (!/\.ya?ml$/i.test(file)) continue;
  const fp = path.join(wfDir, file);
  let yml = fs.readFileSync(fp, "utf8");
  const orig = yml;

  // Upgrade Node 18/20 -> 22 and Java 17 -> 21
  yml = yml.replace(/(node-version\s*:\s*['"]?)(?:18|20)(['"]?)/g, "$122$2");
  yml = yml.replace(/(java-version\s*:\s*['"]?)17(['"]?)/g, "$121$2");

  // Web / GitHub Pages workflow: guarantee out/.nojekyll exists after build
  if (/pages/i.test(file) || /upload-pages-artifact/i.test(yml)) {
    if (!yml.includes(".nojekyll") && yml.includes("npm run build")) {
      yml = yml.replace(
        /(npm run build[^\r\n]*)/,
        "$1 && touch out/.nojekyll"
      );
    }
  }

  // Android APK workflow: ensure gradlew is executable on Linux runners and cap sync uses local node_modules
  if (/android|apk/i.test(file) || /gradlew/i.test(yml)) {
    yml = yml.replace(/\bnpx\s+cap\s+/g, "npx --no-install cap ");
    if (!yml.includes("chmod +x") && yml.includes("./gradlew")) {
      yml = yml.replace(/(\.\/gradlew)/g, "chmod +x gradlew && $1");
    }
  }

  if (yml !== orig) {
    fs.writeFileSync(fp, yml, "utf8");
    console.log(`[workflow] Updated .github/workflows/${file}`);
  } else {
    console.log(`[workflow] Verified .github/workflows/${file} (already aligned)`);
  }

  // Print a quick audit summary of pinned actions & runtimes
  const usesLines = yml.match(/^\s*uses:\s*.+$/gm) || [];
  const unpinned = usesLines.filter((l) => !/@[0-9a-f]{40}\b/.test(l));
  console.log(`  -> Actions found: ${usesLines.length}, Unpinned: ${unpinned.length}`);
  if (unpinned.length > 0) {
    console.error("  -> WARNING: Unpinned actions detected:", unpinned);
    process.exit(1);
  }
}

// 2. Align native android/ Gradle configuration to Capacitor 8 requirements (if android/ exists in repo)
const androidDir = path.join(root, "android");
if (fs.existsSync(androidDir)) {
  const varsPath = path.join(androidDir, "variables.gradle");
  if (fs.existsSync(varsPath)) {
    let v = fs.readFileSync(varsPath, "utf8");
    v = v.replace(/minSdkVersion\s*=\s*\d+/, "minSdkVersion = 24");
    v = v.replace(/compileSdkVersion\s*=\s*\d+/, "compileSdkVersion = 36");
    v = v.replace(/targetSdkVersion\s*=\s*\d+/, "targetSdkVersion = 36");
    fs.writeFileSync(varsPath, v, "utf8");
    console.log("[android] Updated android/variables.gradle (minSdk 24, compileSdk 36, targetSdk 36).");
  }

  const buildGradlePath = path.join(androidDir, "build.gradle");
  if (fs.existsSync(buildGradlePath)) {
    let bg = fs.readFileSync(buildGradlePath, "utf8");
    const nextBg = bg.replace(
      /com\.android\.tools\.build:gradle:[0-9.]+/g,
      "com.android.tools.build:gradle:8.13.0"
    );
    if (nextBg !== bg) {
      fs.writeFileSync(buildGradlePath, nextBg, "utf8");
      console.log("[android] Updated AGP in android/build.gradle -> 8.13.0.");
    }
  }

  const wrapperPath = path.join(androidDir, "gradle", "wrapper", "gradle-wrapper.properties");
  if (fs.existsSync(wrapperPath)) {
    let wp = fs.readFileSync(wrapperPath, "utf8");
    const nextWp = wp.replace(
      /gradle-[0-9.]+-(?:all|bin)\.zip/g,
      "gradle-8.14.3-all.zip"
    );
    if (nextWp !== wp) {
      fs.writeFileSync(wrapperPath, nextWp, "utf8");
      console.log("[android] Updated Gradle wrapper -> 8.14.3-all.zip.");
    }
  }
} else {
  console.log("[android] No local android/ directory present (generated dynamically in CI).");
}