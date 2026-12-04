import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const pubDir = path.join(root, "public");
fs.mkdirSync(pubDir, { recursive: true });

// A. Guarantee public/favicon.ico exists (valid minimal 1x1 PNG-in-ICO) so browsers never 404
const favPath = path.join(pubDir, "favicon.ico");
if (!fs.existsSync(favPath)) {
  const icoBase64 =
    "AAABAAEAAQEAAAEAIABKAAAAFgAAAACJUE5HDQoaCgAAAA1JSERSAAAAAQAAAAEIBgAAAB8VwgYAAAAMSURBVAiZY2Bg+A8AAQMBAQ9f7+gAAAAASUVORK5CYII=";
  fs.writeFileSync(favPath, Buffer.from(icoBase64, "base64"));
  console.log("[ASSET] Created missing public/favicon.ico");
} else {
  console.log("[KEEP] public/favicon.ico present");
}

// B. Audit public/manifest.json icons so no icon points to a missing file
const manifestPath = path.join(pubDir, "manifest.json");
if (fs.existsSync(manifestPath)) {
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    let changed = false;
    if (manifest.start_url && manifest.start_url.startsWith("/")) {
      manifest.start_url = "./";
      changed = true;
    }
    if (Array.isArray(manifest.icons)) {
      const validIcons = manifest.icons.filter((icon) => {
        if (!icon || typeof icon.src !== "string") return false;
        const cleanRel = icon.src.replace(/^(\.\/|\/)+/, "");
        const exists = fs.existsSync(path.join(pubDir, cleanRel));
        if (!exists) {
          console.log(`[FIX] Removed missing manifest icon reference: ${icon.src}`);
          changed = true;
        }
        return exists;
      });
      for (const icon of validIcons) {
        if (icon.src.startsWith("/")) {
          icon.src = "./" + icon.src.replace(/^\/+/, "");
          changed = true;
        }
      }
      if (validIcons.length === 0) {
        validIcons.push({ src: "./favicon.ico", sizes: "any", type: "image/x-icon" });
        changed = true;
      }
      manifest.icons = validIcons;
    }
    if (changed) {
      fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
      console.log("[FIX] Updated public/manifest.json to reference only existing relative assets");
    }
  } catch (err) {
    console.warn("[WARN] Could not parse public/manifest.json:", err.message);
  }
}

// C. Ensure public/sw.js only pre-caches files that actually exist in public/
const swPath = path.join(pubDir, "sw.js");
const coreAssets = ["./"];
for (const candidate of ["manifest.json", "favicon.ico", "icon-512.png", "icon-192.png"]) {
  if (fs.existsSync(path.join(pubDir, candidate))) {
    coreAssets.push(`./${candidate}`);
  }
}

const swCode = `const CACHE_NAME = "carboniq-offline-v3";
const CORE_ASSETS = ${JSON.stringify(coreAssets)};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        CORE_ASSETS.map((url) =>
          cache.add(url).catch(() => undefined)
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request).then((hit) => hit || caches.match("./")))
  );
});
`;
fs.writeFileSync(swPath, swCode, "utf8");
console.log("[WRITE] Hardened public/sw.js (zero-404 pre-cache list):", coreAssets.join(", "));
