import assert from "node:assert/strict";

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;
const EARTH_RADIUS_KM = 6371.0088;

const PRESETS = [
  { label: "Accra", lat: 5.6037, lng: -0.1870, box: [4.5, 6.5, -1.5, 1.0] },
  { label: "Lagos", lat: 6.5244, lng: 3.3792, box: [6.0, 7.0, 2.8, 4.0] },
  { label: "Nairobi", lat: -1.2921, lng: 36.8219, box: [-2.0, -0.5, 36.0, 37.5] },
  { label: "Cairo", lat: 30.0444, lng: 31.2357, box: [29.5, 30.5, 30.5, 32.0] },
  { label: "London", lat: 51.5072, lng: -0.1276, box: [51.0, 52.0, -1.0, 0.5] },
  { label: "Mumbai", lat: 19.0760, lng: 72.8777, box: [18.5, 19.6, 72.5, 73.5] },
  { label: "Jakarta", lat: -6.2088, lng: 106.8456, box: [-6.8, -5.8, 106.2, 107.4] },
  { label: "Tokyo", lat: 35.6762, lng: 139.6503, box: [35.2, 36.2, 139.0, 140.2] },
  { label: "Sao Paulo", lat: -23.5505, lng: -46.6333, box: [-24.2, -23.0, -47.2, -46.0] },
  { label: "Mexico City", lat: 19.4326, lng: -99.1332, box: [18.8, 20.0, -99.8, -98.5] },
  { label: "New York", lat: 40.7128, lng: -74.0060, box: [40.2, 41.2, -74.5, -73.5] },
  { label: "Sydney", lat: -33.8688, lng: 151.2093, box: [-34.5, -33.3, 150.5, 151.8] },
];

function toFocusFrame(latDeg, lngDeg, lat0Deg, lng0Deg) {
  const phi = latDeg * DEG;
  const phi0 = lat0Deg * DEG;
  const dLam = (lngDeg - lng0Deg) * DEG;
  return {
    x: Math.cos(phi) * Math.sin(dLam),
    y: Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * Math.cos(phi) * Math.cos(dLam),
    z: Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(dLam),
  };
}

function projectHomotopy(latDeg, lngDeg, lat0Deg, lng0Deg, t) {
  const { x, y, z } = toFocusFrame(latDeg, lngDeg, lat0Deg, lng0Deg);
  const zLimb = Math.max(-0.92, -t);
  if (z < zLimb) return null;
  const s = (1 + t) / (1 + t * z);
  return { u: s * x, v: s * y, z };
}

function inverseHomotopy(u, v, lat0Deg, lng0Deg, t) {
  const rho2 = u * u + v * v;
  const disc = (1 + t) * (1 + t) - rho2 * (1 - t * t);
  if (disc < 0) return null;
  const denom = (1 + t) * (1 + t) + rho2 * t * t;
  const z = (-rho2 * t + (1 + t) * Math.sqrt(disc)) / denom;
  const factor = (1 + t * z) / (1 + t);
  const x = u * factor;
  const y = v * factor;
  const phi0 = lat0Deg * DEG;
  const sinPhi = Math.max(-1, Math.min(1, y * Math.cos(phi0) + z * Math.sin(phi0)));
  const lat = Math.asin(sinPhi) * RAD;
  const dLam = Math.atan2(x, z * Math.cos(phi0) - y * Math.sin(phi0)) * RAD;
  const lng = ((((lng0Deg + dLam + 180) % 360) + 360) % 360) - 180;
  return { lat, lng };
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const dLat = (lat2 - lat1) * DEG;
  const dLng = (lng2 - lng1) * DEG;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * DEG) * Math.cos(lat2 * DEG) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
}

// 1. Verify all 12 city presets lie strictly inside their verified regional land bounding boxes
for (const c of PRESETS) {
  const [minLat, maxLat, minLng, maxLng] = c.box;
  assert.ok(c.lat >= minLat && c.lat <= maxLat, `${c.label} latitude out of verified box`);
  assert.ok(c.lng >= minLng && c.lng <= maxLng, `${c.label} longitude out of verified box`);
}
console.log(`[PASS] All ${PRESETS.length} global city presets verified inside WGS84 regional boxes.`);

// 2. Verify forward -> inverse homotopy round-trip error < 1e-9 deg across t = 0, 0.25, 0.5, 0.75, 1.0
let checkedPairs = 0;
let maxErrDeg = 0;
for (const t of [0, 0.25, 0.5, 0.75, 1.0]) {
  for (const focus of PRESETS) {
    for (const target of PRESETS) {
      const proj = projectHomotopy(target.lat, target.lng, focus.lat, focus.lng, t);
      if (!proj) continue;
      const inv = inverseHomotopy(proj.u, proj.v, focus.lat, focus.lng, t);
      assert.ok(inv, `Inverse failed for ${target.label} from ${focus.label} at t=${t}`);
      const dLat = Math.abs(inv.lat - target.lat);
      let dLng = Math.abs(inv.lng - target.lng);
      if (dLng > 180) dLng = 360 - dLng;
      const err = Math.hypot(dLat, dLng);
      if (err > maxErrDeg) maxErrDeg = err;
      assert.ok(err < 1e-9, `Round-trip error ${err} too high at t=${t}`);
      checkedPairs++;
    }
  }
}
console.log(
  `[PASS] Stereographic homotopy forward/inverse verified across ${checkedPairs} pairs (max error = ${maxErrDeg.toExponential(2)} deg).`
);

// 3. Verify reference geodesic distances (WGS84 sphere)
const accToLon = haversineKm(5.6037, -0.1870, 51.5072, -0.1276);
assert.ok(Math.abs(accToLon - 5104.2) < 5, `Accra->London distance mismatch: ${accToLon}`);
const eq1Deg = haversineKm(0, 0, 0, 1);
assert.ok(Math.abs(eq1Deg - 111.195) < 0.05, `Equator 1 deg mismatch: ${eq1Deg}`);
console.log(
  `[PASS] Haversine geodesics verified (Accra->London = ${accToLon.toFixed(1)} km; 1° Equator = ${eq1Deg.toFixed(3)} km).`
);
