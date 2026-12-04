export const DEG = Math.PI / 180;
export const RAD = 180 / Math.PI;
export const EARTH_RADIUS_KM = 6371.0088; // IUGG WGS84 mean radius

export interface VerifiedCoord {
  lat: number;
  lng: number;
}

export function normalizeLat(lat: number): number {
  if (!Number.isFinite(lat)) return 0;
  return Math.max(-90, Math.min(90, lat));
}

export function normalizeLng(lng: number): number {
  if (!Number.isFinite(lng)) return 0;
  const wrapped = ((((lng + 180) % 360) + 360) % 360) - 180;
  return wrapped === -180 && lng > 0 ? 180 : wrapped;
}

export function isValidWgs84(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export function formatDmsSingle(value: number, isLat: boolean): string {
  const hemi = isLat ? (value >= 0 ? "N" : "S") : value >= 0 ? "E" : "W";
  const abs = Math.abs(value);
  let deg = Math.floor(abs);
  const minFloat = (abs - deg) * 60;
  let min = Math.floor(minFloat);
  let sec = Number(((minFloat - min) * 60).toFixed(1));
  if (sec >= 60) {
    sec = 0;
    min += 1;
  }
  if (min >= 60) {
    min = 0;
    deg += 1;
  }
  return `${deg}°${String(min).padStart(2, "0")}'${sec.toFixed(1).padStart(4, "0")}"${hemi}`;
}

export function formatDmsPair(lat: number, lng: number): string {
  return `${formatDmsSingle(lat, true)}, ${formatDmsSingle(lng, false)}`;
}

export function formatHemisphereDecimal(lat: number, lng: number, digits = 5): string {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lng >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(digits)}°${ns}, ${Math.abs(lng).toFixed(digits)}°${ew}`;
}

/**
 * Parses direct coordinate strings pasted into any search bar:
 *  - Signed decimal: "5.6037, -0.1870" or "5.6037 -0.1870"
 *  - Hemisphere decimal: "5.6037° N, 0.1870° W" or "5.6037N 0.1870W"
 *  - DMS: "5°36'13.3\"N 0°11'13.2\"W"
 * Returns null for ordinary city names so geocoding handles them cleanly.
 */
export function parseCoordinateInput(raw: string): VerifiedCoord | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // 1. DMS pair (e.g. 5°36'13.3"N, 0°11'13.2"W)
  const dmsRe =
    /^(\d{1,2})\s*[°d]\s*(\d{1,2})\s*['’m]\s*(\d{1,2}(?:\.\d+)?)\s*["”s]?\s*([NS])[\s,;]+(\d{1,3})\s*[°d]\s*(\d{1,2})\s*['’m]\s*(\d{1,2}(?:\.\d+)?)\s*["”s]?\s*([EW])$/i;
  const dms = trimmed.match(dmsRe);
  if (dms) {
    const latMag = Number(dms[1]) + Number(dms[2]) / 60 + Number(dms[3]) / 3600;
    const lngMag = Number(dms[5]) + Number(dms[6]) / 60 + Number(dms[7]) / 3600;
    const lat = dms[4].toUpperCase() === "S" ? -latMag : latMag;
    const lng = dms[8].toUpperCase() === "W" ? -lngMag : lngMag;
    return isValidWgs84(lat, lng) ? { lat, lng } : null;
  }

  // 2. Hemisphere decimal (e.g. 5.6037° N, 0.1870° W)
  const hemiRe =
    /^([+-]?\d{1,2}(?:\.\d+)?)\s*°?\s*([NS])[\s,;]+([+-]?\d{1,3}(?:\.\d+)?)\s*°?\s*([EW])$/i;
  const hemi = trimmed.match(hemiRe);
  if (hemi) {
    const latMag = Math.abs(Number(hemi[1]));
    const lngMag = Math.abs(Number(hemi[3]));
    const lat = hemi[2].toUpperCase() === "S" ? -latMag : latMag;
    const lng = hemi[4].toUpperCase() === "W" ? -lngMag : lngMag;
    return isValidWgs84(lat, lng) ? { lat, lng } : null;
  }

  // 3. Plain signed decimal pair (e.g. 5.6037, -0.1870)
  const decRe = /^([+-]?\d{1,2}(?:\.\d+)?)[\s,;]+([+-]?\d{1,3}(?:\.\d+)?)$/;
  const dec = trimmed.match(decRe);
  if (dec) {
    const lat = Number(dec[1]);
    const lng = Number(dec[2]);
    return isValidWgs84(lat, lng) ? { lat, lng } : null;
  }

  return null;
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = (lat2 - lat1) * DEG;
  const dLng = (lng2 - lng1) * DEG;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * DEG) * Math.cos(lat2 * DEG) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  return EARTH_RADIUS_KM * c;
}

export function initialBearingDeg(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const phi1 = lat1 * DEG;
  const phi2 = lat2 * DEG;
  const dLam = (lng2 - lng1) * DEG;
  const y = Math.sin(dLam) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLam);
  return ((Math.atan2(y, x) * RAD) + 360) % 360;
}

export function compassCardinal(bearingDeg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const idx = Math.round((((bearingDeg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

export function buildPinnedGoogleMapsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lng.toFixed(6)}`;
}

export function buildDirectionsUrl(
  lat: number,
  lng: number,
  mode: "transit" | "walking" | "bicycling" | "driving" = "transit"
): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat.toFixed(6)},${lng.toFixed(
    6
  )}&travelmode=${mode}`;
}

export function buildNativeGeoUri(lat: number, lng: number, label: string): string {
  const coords = `${lat.toFixed(6)},${lng.toFixed(6)}`;
  return `geo:${coords}?q=${coords}(${encodeURIComponent(label)})`;
}
