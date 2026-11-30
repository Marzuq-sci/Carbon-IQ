import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

// Cleanly replace earlier stacked helper sections with single unified MomoUberWorkspace
for (const oldName of [
  "CarbonIqDocumentationPortal.tsx",
  "EvSuboptimalityEngine.tsx",
  "LocalChatAnalyzerLab.tsx",
]) {
  const full = path.join(root, "src", "components", oldName);
  if (fs.existsSync(full)) {
    fs.unlinkSync(full);
    console.log("Removed stacked component:", oldName);
  }
}

const targets = [
  path.join(root, "src", "app", "layout.tsx"),
  path.join(root, "src", "app", "page.tsx"),
];

let mounted = false;
for (const file of targets) {
  if (!fs.existsSync(file)) continue;
  let code = fs.readFileSync(file, "utf8");
  const original = code;

  code = code.replace(/^import\s+(CarbonIqDocumentationPortal|EvSuboptimalityEngine|LocalChatAnalyzerLab)\s+from\s+["']@\/components\/(CarbonIqDocumentationPortal|EvSuboptimalityEngine|LocalChatAnalyzerLab)["'];?\r?\n/gm, "");
  code = code.replace(/^\s*<(CarbonIqDocumentationPortal|EvSuboptimalityEngine|LocalChatAnalyzerLab)\s*\/>\r?\n?/gm, "");

  if (!mounted) {
    if (!code.includes("MomoUberWorkspace")) {
      const importLine = `import MomoUberWorkspace from "@/components/MomoUberWorkspace";\n`;
      if (/^["']use client["'];?\s*/.test(code)) {
        code = code.replace(/^["']use client["'];?\s*\r?\n/, (m) => m + importLine);
      } else {
        code = importLine + code;
      }

      if (code.includes("{children}")) {
        code = code.replace("{children}", "{children}\n        <MomoUberWorkspace />");
      } else if (code.includes("</main>")) {
        code = code.replace("</main>", "  <MomoUberWorkspace />\n      </main>");
      } else {
        const idx = code.lastIndexOf("</div>");
        if (idx !== -1) {
          code = code.slice(0, idx) + "\n      <MomoUberWorkspace />\n    " + code.slice(idx);
        }
      }
      console.log("Mounted MomoUberWorkspace in", path.relative(root, file));
    } else {
      console.log("MomoUberWorkspace already mounted in", path.relative(root, file));
    }
    mounted = true;
  }

  if (code !== original) {
    fs.writeFileSync(file, code, "utf8");
  }
}

if (!mounted) {
  console.error("ERROR: Could not locate src/app/layout.tsx or src/app/page.tsx.");
  process.exit(1);
}