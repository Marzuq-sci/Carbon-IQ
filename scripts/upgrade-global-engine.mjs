import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

// A. Mount GlobalCoordinateEngine in src/app/layout.tsx without displacing existing modules
const layoutPath = path.join(root, "src", "app", "layout.tsx");
if (fs.existsSync(layoutPath)) {
  let layout = fs.readFileSync(layoutPath, "utf8");
  if (!layout.includes("GlobalCoordinateEngine")) {
    const importLines = [...layout.matchAll(/^import .*;?\r?\n/gm)];
    const importStmt = 'import GlobalCoordinateEngine from "@/components/GlobalCoordinateEngine";\n';
    if (importLines.length > 0) {
      const last = importLines[importLines.length - 1];
      const idx = last.index + last[0].length;
      layout = layout.slice(0, idx) + importStmt + layout.slice(idx);
    } else {
      layout = importStmt + layout;
    }

    const mountBlock = layout.includes("RegistryFaultBoundary")
      ? '        <RegistryFaultBoundary moduleName="Global Coordinate & Satellite Engine" storageKeysToClear={["ciq_global_satellite_cache_v1"]}><GlobalCoordinateEngine /></RegistryFaultBoundary>\n'
      : "        <GlobalCoordinateEngine />\n";

    if (layout.includes("<GlobalCorridorPortability")) {
      layout = layout.replace("<GlobalCorridorPortability", `${mountBlock}        <GlobalCorridorPortability`);
    } else if (layout.includes("{children}")) {
      layout = layout.replace("{children}", `{children}\n${mountBlock}`);
    } else if (layout.includes("</body>")) {
      layout = layout.replace("</body>", `${mountBlock}      </body>`);
    }

    fs.writeFileSync(layoutPath, layout, "utf8");
    console.log("[WIRE] Mounted GlobalCoordinateEngine in src/app/layout.tsx");
  } else {
    console.log("[KEEP] GlobalCoordinateEngine already mounted in src/app/layout.tsx");
  }
}

// B. Replace hardcoded Finland-centric display copy across src/ safely (keeps TS symbols intact)
function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", ".git", ".next", "out", "dist", "build", "secrets"].includes(entry.name)) continue;
      out.push(...walk(full));
    } else if (/\.(ts|tsx|js|jsx)$/.test(entry.name) && !entry.name.includes(".bak.")) {
      out.push(full);
    }
  }
  return out;
}

const replacements = [
  [/Finland\s+hub/gi, "Global Satellite Hub"],
  [/Helsinki\s*\/\s*Finland/gi, "Global / EU Corridor"],
  [/Finland\s*\/\s*Slovakia/gi, "Global / EU Corridors"],
  [/Finland\s+and\s+Slovakia/gi, "Global and EU Corridors"],
  [/VR\s+Finland/g, "Global Rail Search"],
  [/Finnair/g, "Global Flights"],
  [/Helsinki\s*\(HEL\)/g, "Global Hub (GPS)"],
  [/\bHelsinki\b/g, "Global Hub"],
  [/\bFinland\b/g, "Global Corridor"],
];

let touchedUiFiles = 0;
for (const file of walk(path.join(root, "src"))) {
  const before = fs.readFileSync(file, "utf8");
  let after = before;
  for (const [re, rep] of replacements) {
    after = after.replace(re, rep);
  }
  if (after !== before) {
    fs.writeFileSync(file, after, "utf8");
    touchedUiFiles++;
    console.log("[GLOBALIZE] Replaced regional Finland labels in:", path.relative(root, file));
  }
}
console.log(`[GLOBALIZE] Updated ${touchedUiFiles} source file(s) to global coordinate framing.`);

// C. Extend connect-src in any CSP builder script under scripts/ so live CAMS & Climate TRACE fetches work on GitHub Pages
const allowedOrigins = [
  "https://air-quality-api.open-meteo.com",
  "https://geocoding-api.open-meteo.com",
  "https://api.climatetrace.org",
];
const scriptsDir = path.join(root, "scripts");
if (fs.existsSync(scriptsDir)) {
  for (const entry of fs.readdirSync(scriptsDir)) {
    if (!/csp/i.test(entry) || !/\.(mjs|js|cjs)$/.test(entry)) continue;
    const cspPath = path.join(scriptsDir, entry);
    const before = fs.readFileSync(cspPath, "utf8");
    let after = before;
    const originList = allowedOrigins.join(" ");

    if (/connect-src\s+[^;"'`]+/.test(after)) {
      after = after.replace(/connect-src\s+([^;"'`]+)/g, (match, existing) => {
        const missing = allowedOrigins.filter((o) => !existing.includes(o));
        return missing.length > 0 ? `connect-src ${existing.trim()} ${missing.join(" ")}` : match;
      });
    } else if (/default-src\s+'self'\s*;/.test(after)) {
      after = after.replace(
        /default-src\s+'self'\s*;/g,
        `default-src 'self'; connect-src 'self' ${originList};`
      );
    }

    if (after !== before) {
      fs.writeFileSync(cspPath, after, "utf8");
      console.log("[CSP] Extended connect-src for live satellite APIs in:", path.relative(root, cspPath));
    }
  }
}
