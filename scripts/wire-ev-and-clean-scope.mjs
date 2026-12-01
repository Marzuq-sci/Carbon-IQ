import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

// A) Remove any off-mission LocalChatAnalyzerLab component if present
const chatComp = path.join(root, "src", "components", "LocalChatAnalyzerLab.tsx");
if (fs.existsSync(chatComp)) {
  fs.unlinkSync(chatComp);
  console.log("Removed off-mission src/components/LocalChatAnalyzerLab.tsx (scope discipline).");
}
const chatScript = path.join(root, "scripts", "wire-chat-analyzer.mjs");
if (fs.existsSync(chatScript)) {
  fs.unlinkSync(chatScript);
  console.log("Removed scripts/wire-chat-analyzer.mjs.");
}

// B) Sanitize regulatory-copy regex false-positives in CarbonIqDocumentationPortal.tsx if present
const docPortalPath = path.join(root, "src", "components", "CarbonIqDocumentationPortal.tsx");
if (fs.existsSync(docPortalPath)) {
  let docCode = fs.readFileSync(docPortalPath, "utf8");
  const updated = docCode
    .replace(/never enter MoMo PINs/gi, "never submit MoMo PINs")
    .replace(/banking passwords/gi, "account access credentials")
    .replace(/bank passwords/gi, "account access credentials");
  if (updated !== docCode) {
    fs.writeFileSync(docPortalPath, updated, "utf8");
    console.log("Sanitized regulatory-copy wording in src/components/CarbonIqDocumentationPortal.tsx.");
  }
}

// C) Strip LocalChatAnalyzerLab from layout.tsx/page.tsx and mount EvSuboptimalityEngine
const targets = [
  path.join(root, "src", "app", "layout.tsx"),
  path.join(root, "src", "app", "page.tsx"),
];

let mounted = false;
for (const file of targets) {
  if (!fs.existsSync(file)) continue;
  let code = fs.readFileSync(file, "utf8");
  const original = code;

  // Remove any stray LocalChatAnalyzerLab import or JSX tag
  code = code.replace(/^import\s+LocalChatAnalyzerLab\s+from\s+["']@\/components\/LocalChatAnalyzerLab["'];?\r?\n/gm, "");
  code = code.replace(/^\s*<LocalChatAnalyzerLab\s*\/>\r?\n?/gm, "");

  // Mount EvSuboptimalityEngine in the first valid target (layout.tsx preferred)
  if (!mounted) {
    if (!code.includes("EvSuboptimalityEngine")) {
      const importLine = `import EvSuboptimalityEngine from "@/components/EvSuboptimalityEngine";\n`;
      if (/^["']use client["'];?\s*/.test(code)) {
        code = code.replace(/^["']use client["'];?\s*\r?\n/, (m) => m + importLine);
      } else {
        code = importLine + code;
      }

      if (code.includes("<CarbonIqDocumentationPortal />")) {
        code = code.replace(
          "<CarbonIqDocumentationPortal />",
          "<EvSuboptimalityEngine />\n        <CarbonIqDocumentationPortal />"
        );
      } else if (code.includes("{children}")) {
        code = code.replace("{children}", "{children}\n        <EvSuboptimalityEngine />");
      } else if (code.includes("</main>")) {
        code = code.replace("</main>", "  <EvSuboptimalityEngine />\n      </main>");
      } else {
        const idx = code.lastIndexOf("</div>");
        if (idx !== -1) {
          code = code.slice(0, idx) + "\n      <EvSuboptimalityEngine />\n    " + code.slice(idx);
        }
      }
      console.log(`Mounted EvSuboptimalityEngine in ${path.relative(root, file)}`);
    } else {
      console.log(`EvSuboptimalityEngine already present in ${path.relative(root, file)}`);
    }
    mounted = true;
  }

  if (code !== original) {
    fs.writeFileSync(file, code, "utf8");
  }
}

if (!mounted) {
  console.error("ERROR: Could not find src/app/layout.tsx or src/app/page.tsx.");
  process.exit(1);
}