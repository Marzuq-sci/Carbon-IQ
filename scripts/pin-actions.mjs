import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ACTIONS = [
  ["checkout", "actions/checkout", "v4"],
  ["setupNode", "actions/setup-node", "v4"],
  ["configurePages", "actions/configure-pages", "v5"],
  ["uploadPages", "actions/upload-pages-artifact", "v3"],
  ["deployPages", "actions/deploy-pages", "v4"],
  ["setupJava", "actions/setup-java", "v5"],
  ["setupAndroid", "android-actions/setup-android", "v4"],
  ["uploadArtifact", "actions/upload-artifact", "v4"],
];

async function resolveSha(repo, tag) {
  const url = `https://api.github.com/repos/${repo}/commits/${tag}`;
  // Attempt 1: curl.exe forced IPv4 (fast & immune to Windows IPv6 timeouts)
  try {
    const out = execFileSync(
      "curl.exe",
      [
        "-4",
        "-fsSL",
        "--max-time",
        "15",
        "-H",
        "User-Agent: CarbonIQ-Lockdown",
        "-H",
        "Accept: application/vnd.github+json",
        url,
      ],
      { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }
    );
    const data = JSON.parse(out);
    if (typeof data.sha === "string" && /^[0-9a-f]{40}$/.test(data.sha)) {
      return data.sha;
    }
  } catch {
    // Fall through to Node native fetch
  }

  // Attempt 2: Node native fetch (TLS 1.3)
  const res = await fetch(url, {
    headers: {
      "User-Agent": "CarbonIQ-Lockdown",
      Accept: "application/vnd.github+json",
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    throw new Error(`GitHub API HTTP ${res.status} for ${repo}@${tag}`);
  }
  const data = await res.json();
  if (typeof data.sha !== "string" || !/^[0-9a-f]{40}$/.test(data.sha)) {
    throw new Error(`Invalid commit SHA returned for ${repo}@${tag}`);
  }
  return data.sha;
}

const shas = {};
for (const [key, repo, tag] of ACTIONS) {
  const sha = await resolveSha(repo, tag);
  shas[key] = sha;
  console.log(`  Pinned ${repo}@${tag} -> ${sha}`);
}

const pagesYml = `name: Deploy CarbonIQ to GitHub Pages

on:
  push:
    branches: [ main ]
  workflow_dispatch:

permissions: {}

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@${shas.checkout} # v4
        with:
          persist-credentials: false

      - name: Enforce SHA-pinned GitHub Actions (supply-chain gate)
        run: |
          if grep -rEn 'uses:[[:space:]]+[^[:space:]]+@(v[0-9]|main|master)' .github/workflows; then
            echo "ERROR: Floating action reference detected!"
            exit 1
          fi

      - uses: actions/setup-node@${shas.setupNode} # v4
        with:
          node-version: '22'
          cache: 'npm'

      - name: Setup GitHub Pages
        uses: actions/configure-pages@${shas.configurePages} # v5

      - name: Install locked dependencies (no install scripts)
        run: npm ci --ignore-scripts

      - name: Build static site & inject hash-locked CSP
        env:
          NEXT_PUBLIC_BASE_PATH: /\${{ github.event.repository.name }}
        run: |
          npm run build
          touch out/.nojekyll

      - name: Upload Pages artifact
        uses: actions/upload-pages-artifact@${shas.uploadPages} # v3
        with:
          path: ./out

  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    permissions:
      pages: write
      id-token: write
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@${shas.deployPages} # v4
`;

const apkYml = `name: Build CarbonIQ Android APK

on:
  push:
    branches: [ main ]
  workflow_dispatch:

permissions: {}

jobs:
  build-apk:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@${shas.checkout} # v4
        with:
          persist-credentials: false

      - name: Enforce SHA-pinned GitHub Actions (supply-chain gate)
        run: |
          if grep -rEn 'uses:[[:space:]]+[^[:space:]]+@(v[0-9]|main|master)' .github/workflows; then
            echo "ERROR: Floating action reference detected!"
            exit 1
          fi

      - uses: actions/setup-node@${shas.setupNode} # v4
        with:
          node-version: '22'
          cache: 'npm'

      - uses: actions/setup-java@${shas.setupJava} # v5
        with:
          distribution: 'temurin'
          java-version: '21'

      - uses: android-actions/setup-android@${shas.setupAndroid} # v4

      - name: Accept Android SDK licenses
        run: |
          SDK_DIR="\${ANDROID_SDK_ROOT:-\${ANDROID_HOME:-/usr/local/lib/android/sdk}}"
          mkdir -p "$SDK_DIR/licenses"
          yes | sdkmanager --sdk_root="$SDK_DIR" --licenses >/dev/null 2>&1 || true

      - name: Build static offline bundle (hash-locked CSP) & add Capacitor Android
        run: |
          npm ci --ignore-scripts
          npm run build
          npm install --no-save @capacitor/android
          npm install --no-save -D @capacitor/assets
          if [ ! -d android ]; then npx cap add android; fi
          npx @capacitor/assets generate --android --iconBackgroundColor '#193B33' --splashBackgroundColor '#193B33'
          npx cap sync android

      - name: Harden AndroidManifest.xml (disable backup & cleartext HTTP)
        run: |
          node -e '
            const fs = require("fs");
            const p = "android/app/src/main/AndroidManifest.xml";
            let xml = fs.readFileSync(p, "utf8");
            if (/android:allowBackup="[^"]*"/.test(xml)) {
              xml = xml.replace(/android:allowBackup="[^"]*"/g, "android:allowBackup=\\"false\\"");
            } else {
              xml = xml.replace(/<application\\b/, "<application android:allowBackup=\\"false\\"");
            }
            if (/android:usesCleartextTraffic="[^"]*"/.test(xml)) {
              xml = xml.replace(/android:usesCleartextTraffic="[^"]*"/g, "android:usesCleartextTraffic=\\"false\\"");
            } else {
              xml = xml.replace(/<application\\b/, "<application android:usesCleartextTraffic=\\"false\\"");
            }
            fs.writeFileSync(p, xml, "utf8");
            if (!xml.includes("android:allowBackup=\\"false\\"") || !xml.includes("android:usesCleartextTraffic=\\"false\\"")) {
              throw new Error("AndroidManifest hardening verification failed");
            }
            console.log("Verified AndroidManifest.xml: allowBackup=false, usesCleartextTraffic=false");
          '

      - name: Compile standalone offline APK
        run: |
          cd android
          chmod +x gradlew
          ./gradlew assembleDebug

      - name: Generate SHA-256 APK Provenance Bundle
        run: |
          mkdir -p release-bundle
          cp android/app/build/outputs/apk/debug/app-debug.apk release-bundle/carboniq-offline.apk
          cd release-bundle
          sha256sum carboniq-offline.apk > SHA256SUMS.txt
          APK_SHA=$(cut -d' ' -f1 SHA256SUMS.txt)
          cat <<EOF > build-provenance.json
          {
            "app": "CarbonIQ",
            "artifact": "carboniq-offline.apk",
            "sha256": "\${APK_SHA}",
            "commit": "\${GITHUB_SHA}",
            "ref": "\${GITHUB_REF}",
            "builtAtUtc": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
            "manifestHardening": {
              "allowBackup": false,
              "usesCleartextTraffic": false
            }
          }
          EOF
          echo "### CarbonIQ APK Provenance" >> "$GITHUB_STEP_SUMMARY"
          echo "- **SHA-256:** \\\`\${APK_SHA}\\\`" >> "$GITHUB_STEP_SUMMARY"
          echo "- **Commit:** \\\`\${GITHUB_SHA}\\\`" >> "$GITHUB_STEP_SUMMARY"
          echo "- **AndroidManifest:** \\\`allowBackup=false\\\`, \\\`usesCleartextTraffic=false\\\`" >> "$GITHUB_STEP_SUMMARY"

      - name: Upload hardened APK + SHA-256 provenance
        uses: actions/upload-artifact@${shas.uploadArtifact} # v4
        with:
          name: carboniq-android-apk
          path: release-bundle/
`;

fs.mkdirSync(path.resolve(".github", "workflows"), { recursive: true });
fs.writeFileSync(path.resolve(".github", "workflows", "deploy-pages.yml"), pagesYml, "utf8");
fs.writeFileSync(path.resolve(".github", "workflows", "build-apk.yml"), apkYml, "utf8");
console.log("Wrote SHA-pinned deploy-pages.yml and build-apk.yml.");