import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve("out");

function walkHtmlFiles(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtmlFiles(full, acc);
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      acc.push(full);
    }
  }
  return acc;
}

if (!fs.existsSync(outDir)) {
  console.error("ERROR: out/ directory not found. Run next build first.");
  process.exit(1);
}

const htmlFiles = walkHtmlFiles(outDir);
let lockedCount = 0;

for (const filePath of htmlFiles) {
  let html = fs.readFileSync(filePath, "utf8");

  // Strip any previously injected CSP meta tag for idempotency
  html = html.replace(
    /<meta\s+http-equiv="Content-Security-Policy"[^>]*>\s*/gi,
    ""
  );

  // Hash every inline <script> (excluding external <script src="...">)
  const hashes = new Set();
  const inlineScriptRe = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = inlineScriptRe.exec(html)) !== null) {
    const body = match[1];
    if (body && body.length > 0) {
      const digest = crypto
        .createHash("sha256")
        .update(body, "utf8")
        .digest("base64");
      hashes.add(`'sha256-${digest}'`);
    }
  }

  const scriptSrc = ["'self'", ...hashes].join(" ");
  const csp = [
    "default-src 'self'",
    "worker-src 'self' blob:",
    "child-src 'self' blob:",
    "img-src 'self' data: blob: https://tiles.openfreemap.org https://server.arcgisonline.com https://a.basemaps.cartocdn.com https://b.basemaps.cartocdn.com https://c.basemaps.cartocdn.com https://tile.openstreetmap.org",
    "connect-src 'self' data: blob: https://tiles.openfreemap.org https://server.arcgisonline.com https://a.basemaps.cartocdn.com https://b.basemaps.cartocdn.com https://c.basemaps.cartocdn.com https://tile.openstreetmap.org https://air-quality-api.open-meteo.com https://geocoding-api.open-meteo.com https://api.climatetrace.org https://api.open-meteo.com https://ensemble-api.open-meteo.com",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ].join("; ");

  const metaTag = `<meta http-equiv="Content-Security-Policy" content="${csp}">`;

  if (/<head[^>]*>/i.test(html)) {
    html = html.replace(/<head([^>]*)>/i, `<head$1>${metaTag}`);
  } else {
    throw new Error(`No <head> tag found in ${filePath}`);
  }

  fs.writeFileSync(filePath, html, "utf8");
  lockedCount++;
  console.log(
    `  CSP hash-locked ${path.relative(outDir, filePath)} (${hashes.size} inline script hashes, zero unsafe-inline scripts)`
  );
}

console.log(`Strict hash-locked CSP injected across ${lockedCount} HTML file(s).`);
// Ensure GitHub Pages serves _next/ static assets
fs.writeFileSync(path.join(process.cwd(), "out", ".nojekyll"), "", "utf8");
