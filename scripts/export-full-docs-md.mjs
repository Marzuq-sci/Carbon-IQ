import fs from "node:fs";
import path from "node:path";

const tsPath = path.join(process.cwd(), "src", "lib", "carboniqFullDocs.ts");
const docsDir = path.join(process.cwd(), "docs");
if (!fs.existsSync(docsDir)) fs.mkdirSync(docsDir, { recursive: true });

const src = fs.readFileSync(tsPath, "utf8");
const chapters = [];
const rx = /number:\s*"([^"]+)",\s*title:\s*"([^"]+)",\s*subtitle:\s*"([^"]+)",\s*body:\s*\[([\s\S]*?)\]\.join\("\\n"\)/g;
let m;
while ((m = rx.exec(src)) !== null) {
  const lines = [...m[4].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((x) =>
    x[1].replace(/\\"/g, '"').replace(/\\\\/g, "\\")
  );
  chapters.push({ number: m[1], title: m[2], subtitle: m[3], body: lines.join("\n") });
}

const md = [
  "# CarbonIQ — Complete System, Mathematical, Security & Accra Ground-Truth Documentation",
  "",
  "> **Author:** Marzuq Yussif Etsie Adam · University of Ghana, Legon, Accra",
  "> **Scope:** Offline-First Urban Mobility, Dual-PQC MRV Telemetry, Two-Stage Waste Provenance & Tier-3 QUBO Optimization",
  "",
  "---",
  "",
  ...chapters.flatMap((ch) => [
    `## ${ch.number}. ${ch.title}`,
    `_${ch.subtitle}_`,
    "",
    ch.body,
    "",
    "---",
    "",
  ]),
].join("\n");

fs.writeFileSync(path.join(docsDir, "CARBONIQ_FULL_DOCUMENTATION.md"), md, "utf8");
console.log(`Exported ${chapters.length} chapters to docs/CARBONIQ_FULL_DOCUMENTATION.md.`);