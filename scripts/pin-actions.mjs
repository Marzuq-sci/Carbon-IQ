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
  try {
    const out = execFileSync(
      "curl.exe",
      ["-4", "-fsSL", "--max-time", "15", "-H", "User-Agent: CarbonIQ-CI", "-H", "Accept: application/vnd.github+json", url],
      { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }
    );
    const data = JSON.parse(out);
    if (/^[0-9a-f]{40}$/.test(data.sha)) return data.sha;
  } catch {}

  const res = await fetch(url, {
    headers: { "User-Agent": "CarbonIQ-CI", Accept: "application/vnd.github+json" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${repo}@${tag}`);
  const data = await res.json();
  if (!/^[0-9a-f]{40}$/.test(data.sha)) throw new Error(`Bad SHA for ${repo}@${tag}`);
  return data.sha;
}

const s = {};
for (const [k, repo, tag] of ACTIONS) {
  s[k] = await resolveSha(repo, tag);
  console.log(`Pinned ${repo}@${tag} -> ${s[k]}`);
}

const pagesYml = [
  "name: Deploy CarbonIQ to GitHub Pages",
  "",
  "on:",
  "  push:",
  "    branches: [ main ]",
  "  workflow_dispatch:",
  "",
  "permissions: {}",
  "",
  "concurrency:",
  '  group: "pages"',
  "  cancel-in-progress: false",
  "",
  "jobs:",
  "  build:",
  "    runs-on: ubuntu-latest",
  "    permissions:",
  "      contents: read",
  "    steps:",
  `      - uses: actions/checkout@${s.checkout} # v4`,
  "        with:",
  "          persist-credentials: false",
  "",
  "      - name: Verify SHA-pinned actions",
  "        run: |",
  "          if grep -rEn 'uses:[[:space:]]+[^[:space:]]+@(v[0-9]|main|master)' .github/workflows; then",
  '            echo "Floating action tag detected"',
  "            exit 1",
  "          fi",
  "",
  `      - uses: actions/setup-node@${s.setupNode} # v4`,
  "        with:",
  "          node-version: '22'",
  "          cache: 'npm'",
  "",
  `      - uses: actions/configure-pages@${s.configurePages} # v5`,
  "",
  "      - name: Install dependencies",
  "        run: npm ci --ignore-scripts",
  "",
  "      - name: Build static site and inject CSP hashes",
  "        env:",
  "          NEXT_PUBLIC_BASE_PATH: /${{ github.event.repository.name }}",
  "        run: |",
  "          npm run build",
  "          touch out/.nojekyll",
  "",
  `      - uses: actions/upload-pages-artifact@${s.uploadPages} # v3`,
  "        with:",
  "          path: ./out",
  "",
  "  deploy:",
  "    environment:",
  "      name: github-pages",
  "      url: ${{ steps.deployment.outputs.page_url }}",
  "    runs-on: ubuntu-latest",
  "    needs: build",
  "    permissions:",
  "      pages: write",
  "      id-token: write",
  "    steps:",
  "      - name: Deploy to GitHub Pages",
  "        id: deployment",
  `        uses: actions/deploy-pages@${s.deployPages} # v4`,
  "",
].join("\n");

const apkYml = [
  "name: Build CarbonIQ Android APK",
  "",
  "on:",
  "  push:",
  "    branches: [ main ]",
  "  workflow_dispatch:",
  "",
  "permissions: {}",
  "",
  "jobs:",
  "  build-apk:",
  "    runs-on: ubuntu-latest",
  "    permissions:",
  "      contents: read",
  "    steps:",
  `      - uses: actions/checkout@${s.checkout} # v4`,
  "        with:",
  "          persist-credentials: false",
  "",
  "      - name: Verify SHA-pinned actions",
  "        run: |",
  "          if grep -rEn 'uses:[[:space:]]+[^[:space:]]+@(v[0-9]|main|master)' .github/workflows; then",
  '            echo "Floating action tag detected"',
  "            exit 1",
  "          fi",
  "",
  `      - uses: actions/setup-node@${s.setupNode} # v4`,
  "        with:",
  "          node-version: '22'",
  "          cache: 'npm'",
  "",
  `      - uses: actions/setup-java@${s.setupJava} # v5`,
  "        with:",
  "          distribution: 'temurin'",
  "          java-version: '21'",
  "",
  `      - uses: android-actions/setup-android@${s.setupAndroid} # v4`,
  "",
  "      - name: Accept Android SDK licenses",
  "        run: |",
  '          SDK_DIR="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-/usr/local/lib/android/sdk}}"',
  '          mkdir -p "$SDK_DIR/licenses"',
  '          yes | sdkmanager --sdk_root="$SDK_DIR" --licenses >/dev/null 2>&1 || true',
  "",
  "      - name: Build offline web bundle and sync Capacitor Android",
  "        run: |",
  "          npm ci --ignore-scripts",
  "          npm run build",
  "          npm install --no-save @capacitor/android",
  "          npm install --no-save -D @capacitor/assets",
  "          if [ ! -d android ]; then npx cap add android; fi",
  "          npx @capacitor/assets generate --android --iconBackgroundColor '#193B33' --splashBackgroundColor '#193B33'",
  "          npx cap sync android",
  "",
  "      - name: Harden AndroidManifest.xml",
  "        run: |",
  "          node -e '",
  '            const fs = require("fs");',
  '            const p = "android/app/src/main/AndroidManifest.xml";',
  '            let xml = fs.readFileSync(p, "utf8");',
  '            xml = /android:allowBackup="[^"]*"/.test(xml) ? xml.replace(/android:allowBackup="[^"]*"/g, "android:allowBackup=\\"false\\"") : xml.replace(/<application\\b/, "<application android:allowBackup=\\"false\\"");',
  '            xml = /android:usesCleartextTraffic="[^"]*"/.test(xml) ? xml.replace(/android:usesCleartextTraffic="[^"]*"/g, "android:usesCleartextTraffic=\\"false\\"") : xml.replace(/<application\\b/, "<application android:usesCleartextTraffic=\\"false\\"");',
  '            fs.writeFileSync(p, xml, "utf8");',
  "          '",
  "",
  "      - name: Assemble debug APK",
  "        run: |",
  "          cd android",
  "          chmod +x gradlew",
  "          ./gradlew assembleDebug",
  "",
  "      - name: Generate SHA-256 provenance bundle",
  "        run: |",
  "          mkdir -p release-bundle",
  "          cp android/app/build/outputs/apk/debug/app-debug.apk release-bundle/carboniq-offline.apk",
  "          cd release-bundle",
  "          sha256sum carboniq-offline.apk > SHA256SUMS.txt",
  "          APK_SHA=$(cut -d' ' -f1 SHA256SUMS.txt)",
  '          printf "{\\"app\\":\\"CarbonIQ\\",\\"sha256\\":\\"%s\\",\\"commit\\":\\"%s\\"}\\n" "$APK_SHA" "$GITHUB_SHA" > build-provenance.json',
  '          echo "### CarbonIQ APK Provenance" >> "$GITHUB_STEP_SUMMARY"',
  '          echo "- **SHA-256:** \`${APK_SHA}\`" >> "$GITHUB_STEP_SUMMARY"',
  "",
  "      - name: Upload APK and provenance artifact",
  `        uses: actions/upload-artifact@${s.uploadArtifact} # v4`,
  "        with:",
  "          name: carboniq-android-apk",
  "          path: release-bundle/",
  "",
].join("\n");

fs.mkdirSync(path.resolve(".github", "workflows"), { recursive: true });
fs.writeFileSync(path.resolve(".github", "workflows", "deploy-pages.yml"), pagesYml, "utf8");
fs.writeFileSync(path.resolve(".github", "workflows", "build-apk.yml"), apkYml, "utf8");
console.log("Wrote clean LF workflow files.");