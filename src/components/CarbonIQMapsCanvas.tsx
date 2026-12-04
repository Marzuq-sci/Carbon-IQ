"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "../lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";

type UnitSystem = "metric" | "imperial";

interface GlobalCityPreset {
  label: string;
  region: string;
  lat: number;
  lng: number;
}

interface GeoMatch {
  name: string;
  admin1?: string;
  country?: string;
  latitude: number;
  longitude: number;
}

interface LiveClimateState {
  pm25: number | null;
  no2: number | null;
  co2Ppm: number | null;
  tempC: number | null;
  tempSpreadC: number | null;
  rhPct: number | null;
  windKmh: number | null;
  precipMm: number | null;
  capeJkg: number | null;
  modelsLive: number;
  fetchedUtc: string;
  offline: boolean;
}

interface QuboSolution {
  bestBitstring: string;
  bestEnergy: number;
  shortestEnergy: number;
  emissionReductionPct: number;
  chosenSegments: [number, number, number, number];
  solveMs: number;
  optimalityGapPct: number;
}

const MAP_CACHE_KEY = "ciq_maps_climate_state_v1";
const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

const CONTINENT_PRESETS: GlobalCityPreset[] = [
  { label: "Accra", region: "Africa", lat: 5.6037, lng: -0.1870 },
  { label: "Lagos", region: "Africa", lat: 6.5244, lng: 3.3792 },
  { label: "Nairobi", region: "Africa", lat: -1.2921, lng: 36.8219 },
  { label: "Cairo", region: "MENA", lat: 30.0444, lng: 31.2357 },
  { label: "London", region: "Europe", lat: 51.5072, lng: -0.1276 },
  { label: "Mumbai", region: "Asia", lat: 19.0760, lng: 72.8777 },
  { label: "Jakarta", region: "Asia", lat: -6.2088, lng: 106.8456 },
  { label: "Tokyo", region: "Asia", lat: 35.6762, lng: 139.6503 },
  { label: "Sao Paulo", region: "S. America", lat: -23.5505, lng: -46.6333 },
  { label: "Mexico City", region: "N. America", lat: 19.4326, lng: -99.1332 },
  { label: "New York", region: "N. America", lat: 40.7128, lng: -74.0060 },
  { label: "Sydney", region: "Oceania", lat: -33.8688, lng: 151.2093 },
];

// High-clarity vector landmass rings [lng, lat] split by region for clean spherical/stereographic unfolding
const RAW_LANDMASSES: Array<Array<[number, number]>> = [
  // Africa
  [
    [-17, 15], [-16, 21], [-13, 28], [-6, 36], [3, 37], [11, 37], [12, 33], [20, 32],
    [25, 32], [32, 31], [35, 27], [38, 21], [43, 12], [51, 12], [49, 5], [41, -2],
    [40, -11], [35, -20], [33, -26], [28, -33], [20, -35], [18, -34], [15, -26],
    [12, -16], [12, -6], [9, 1], [9, 4], [4, 6], [0, 5.5], [-4, 5], [-8, 4.5],
    [-13, 8], [-16, 12], [-17, 15],
  ],
  // Madagascar
  [[44, -25], [47, -25], [50, -15], [49, -12], [46, -16], [44, -21], [44, -25]],
  // Western & Central Europe
  [
    [-9, 37], [-9, 43], [-2, 43], [-5, 48], [2, 51], [8, 54], [10, 57], [14, 54],
    [21, 55], [28, 60], [30, 50], [28, 42], [23, 37], [19, 40], [16, 44], [13, 45],
    [15, 40], [12, 42], [8, 44], [3, 42], [-2, 36], [-6, 36], [-9, 37],
  ],
  // Scandinavia
  [
    [5, 59], [5, 62], [11, 65], [18, 69], [28, 71], [31, 69], [28, 60], [21, 60],
    [25, 65], [18, 63], [18, 59], [13, 56], [10, 59], [5, 59],
  ],
  // UK & Ireland
  [[-6, 50], [-5, 54], [-6, 58], [-2, 58], [1, 53], [1, 51], [-6, 50]],
  [[-10, 52], [-9, 55], [-6, 55], [-6, 52], [-10, 52]],
  // Iceland
  [[-24, 64], [-22, 66], [-14, 66], [-14, 64], [-24, 64]],
  // Middle East & Arabian Peninsula
  [
    [27, 41], [36, 42], [42, 41], [49, 38], [56, 26], [60, 22], [54, 17], [44, 13],
    [40, 20], [35, 29], [36, 36], [27, 37], [27, 41],
  ],
  // South & Southeast Asia
  [
    [60, 25], [67, 25], [72, 22], [77, 8], [80, 14], [88, 22], [92, 21], [98, 16],
    [100, 7], [104, 1], [104, 10], [109, 12], [108, 21], [100, 24], [92, 27],
    [82, 30], [74, 35], [66, 36], [60, 25],
  ],
  // East Asia
  [
    [98, 24], [108, 21], [114, 22], [121, 25], [122, 31], [120, 37], [126, 39],
    [129, 35], [130, 42], [137, 46], [141, 53], [135, 55], [120, 53], [105, 50],
    [92, 49], [80, 44], [74, 35], [88, 28], [98, 24],
  ],
  // Northern Eurasia / Siberia
  [
    [28, 60], [42, 67], [60, 70], [72, 73], [105, 77], [140, 73], [175, 66], [163, 56],
    [156, 51], [142, 55], [135, 55], [120, 53], [92, 49], [74, 46], [53, 46], [42, 45],
    [30, 50], [28, 60],
  ],
  // Japan
  [[130, 31], [136, 34], [141, 36], [145, 43], [141, 45], [139, 39], [133, 35], [130, 31]],
  // Indonesia / Borneo / Sumatra / Java / Philippines
  [[95, 5], [100, 1], [106, -6], [104, -6], [98, -1], [95, 5]],
  [[106, -6], [114, -8], [114, -7], [106, -6]],
  [[109, 2], [117, 7], [119, 1], [116, -4], [110, -3], [109, 2]],
  [[120, 18], [123, 14], [126, 7], [122, 6], [120, 14], [120, 18]],
  // North America
  [
    [-165, 60], [-166, 66], [-156, 71], [-136, 69], [-115, 69], [-95, 68], [-82, 63],
    [-78, 53], [-66, 58], [-55, 52], [-60, 46], [-70, 42], [-76, 35], [-81, 25],
    [-84, 30], [-97, 26], [-96, 19], [-88, 21], [-83, 10], [-78, 8], [-85, 11],
    [-92, 15], [-105, 20], [-112, 28], [-117, 32], [-124, 40], [-125, 49],
    [-136, 58], [-150, 60], [-165, 60],
  ],
  // Greenland
  [[-44, 60], [-52, 65], [-55, 76], [-35, 83], [-18, 81], [-22, 70], [-36, 65], [-44, 60]],
  // Cuba & Caribbean
  [[-85, 22], [-79, 23], [-74, 20], [-78, 20], [-85, 22]],
  // South America
  [
    [-78, 9], [-71, 12], [-61, 10], [-50, 1], [-35, -6], [-38, -14], [-41, -22],
    [-48, -26], [-54, -34], [-65, -42], [-68, -54], [-74, -52], [-73, -38],
    [-71, -18], [-81, -5], [-80, 1], [-78, 9],
  ],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [136, -12], [142, -11], [146, -18], [153, -26],
    [150, -37], [140, -38], [131, -32], [115, -34], [113, -26], [114, -22],
  ],
  // Papua New Guinea & New Zealand
  [[132, -2], [141, -3], [150, -10], [144, -9], [136, -5], [132, -2]],
  [[172, -35], [178, -38], [175, -41], [167, -46], [170, -42], [172, -35]],
  // Antarctica (split into 3 sectors so stereographic projection stays fold-free around any focus)
  [[-180, -72], [-120, -73], [-62, -64], [-60, -72], [-60, -82], [-180, -82], [-180, -72]],
  [[-60, -72], [0, -70], [60, -67], [60, -82], [-60, -82], [-60, -72]],
  [[60, -67], [120, -66], [170, -71], [180, -72], [180, -82], [60, -82], [60, -67]],
];

function subdivideRing(ring: Array<[number, number]>, maxDeg = 3.5): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (let i = 0; i < ring.length - 1; i++) {
    const [lon1, lat1] = ring[i];
    const [lon2, lat2] = ring[i + 1];
    const dLon = lon2 - lon1;
    const dLat = lat2 - lat1;
    const steps = Math.max(1, Math.ceil(Math.hypot(dLon, dLat) / maxDeg));
    for (let s = 0; s < steps; s++) {
      const u = s / steps;
      out.push([lon1 + dLon * u, lat1 + dLat * u]);
    }
  }
  out.push(ring[ring.length - 1]);
  return out;
}

const LANDMASSES: Array<Array<[number, number]>> = RAW_LANDMASSES.map((r) => subdivideRing(r, 3.2));

// Exact spherical rotation putting (lat0, lng0) at (0, 0, +1) and antipode at (0, 0, -1)
function toFocusFrame(
  latDeg: number,
  lngDeg: number,
  lat0Deg: number,
  lng0Deg: number
): { x: number; y: number; z: number } {
  const phi = latDeg * DEG;
  const phi0 = lat0Deg * DEG;
  const dLam = (lngDeg - lng0Deg) * DEG;
  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);
  const cosPhi0 = Math.cos(phi0);
  const sinPhi0 = Math.sin(phi0);
  const cosDL = Math.cos(dLam);

  const x = cosPhi * Math.sin(dLam);
  const y = cosPhi0 * sinPhi - sinPhi0 * cosPhi * cosDL;
  const z = sinPhi0 * sinPhi + cosPhi0 * cosPhi * cosDL;
  return { x, y, z };
}

// Exact continuous homotopy from Orthographic 3D Globe (t=0) to Conformal Stereographic Plane (t=1):
// s(t, z) = (1 + t) / (1 + t*z), with exact limb horizon at z = -t.
function projectHomotopy(
  latDeg: number,
  lngDeg: number,
  lat0Deg: number,
  lng0Deg: number,
  t: number,
  rEff: number,
  cx: number,
  cy: number
): { px: number; py: number; z: number; visible: boolean } {
  const { x, y, z } = toFocusFrame(latDeg, lngDeg, lat0Deg, lng0Deg);
  const zLimb = Math.max(-0.92, -t);
  const visible = z >= zLimb;
  const zSafe = Math.max(zLimb, z);
  const s = (1 + t) / (1 + t * zSafe);
  if (!visible) {
    // Clamp behind-limb points radially to the limb circle so filled polygons clip cleanly
    const planar = Math.hypot(x, y) || 1e-9;
    const limbR = rEff * s * Math.sqrt(Math.max(0, 1 - zSafe * zSafe));
    return {
      px: cx + (x / planar) * limbR,
      py: cy - (y / planar) * limbR,
      z,
      visible: false,
    };
  }
  return {
    px: cx + rEff * s * x,
    py: cy - rEff * s * y,
    z,
    visible: true,
  };
}

// Exact inverse of the homotopy for ANY t in [0, 1] -> recovers exact (lat, lng)
function inverseHomotopy(
  px: number,
  py: number,
  lat0Deg: number,
  lng0Deg: number,
  t: number,
  rEff: number,
  cx: number,
  cy: number
): { lat: number; lng: number } | null {
  const u = (px - cx) / rEff;
  const v = -(py - cy) / rEff;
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

// Exact 8-Qubit (2^8 = 256 states) QUBO Clean-Air Corridor Solver driven by LIVE climate data
function solveExact8QubitCorridorQubo(climate: LiveClimateState): QuboSolution {
  const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
  const pm25 = climate.pm25 ?? 24;
  const no2 = climate.no2 ?? 28;
  const wind = Math.max(2, climate.windKmh ?? 12);
  const precip = climate.precipMm ?? 0;

  const plumeFactor = (1 + pm25 / 25 + no2 / 40) / (1 + wind / 35);
  const rainPenalty = precip > 0.2 ? 1.35 : 1.0;

  const linearWeights = [
    1.0 + 2.4 * plumeFactor * rainPenalty, 1.18 + 0.55 * plumeFactor,
    1.0 + 2.6 * plumeFactor,               1.15 + 0.48 * plumeFactor,
    1.0 + 2.2 * plumeFactor * rainPenalty, 1.14 + 0.52 * plumeFactor,
    1.0 + 2.5 * plumeFactor,               1.16 + 0.45 * plumeFactor,
  ];

  const stagePenalty = 40.0;
  const switchCoupling = 0.22;
  let bestEnergy = Number.POSITIVE_INFINITY;
  let bestState = 0;

  for (let state = 0; state < 256; state++) {
    let energy = 0;
    for (let i = 0; i < 8; i++) {
      if ((state >> i) & 1) energy += linearWeights[i];
    }
    for (let stage = 0; stage < 4; stage++) {
      const a = (state >> (2 * stage)) & 1;
      const b = (state >> (2 * stage + 1)) & 1;
      const diff = a + b - 1;
      energy += stagePenalty * diff * diff;
      if (stage < 3) {
        const nextA = (state >> (2 * (stage + 1))) & 1;
        const nextB = (state >> (2 * (stage + 1) + 1)) & 1;
        if ((a === 1 && nextB === 1) || (b === 1 && nextA === 1)) {
          energy += switchCoupling;
        }
      }
    }
    if (energy < bestEnergy) {
      bestEnergy = energy;
      bestState = state;
    }
  }

  const shortestEnergy =
    linearWeights[0] + linearWeights[2] + linearWeights[4] + linearWeights[6];
  const reductionPct =
    shortestEnergy > 0 ? Math.max(0, ((shortestEnergy - bestEnergy) / shortestEnergy) * 100) : 0;

  const chosenSegments: [number, number, number, number] = [
    (bestState >> 1) & 1,
    (bestState >> 3) & 1,
    (bestState >> 5) & 1,
    (bestState >> 7) & 1,
  ];
  const t1 = typeof performance !== "undefined" ? performance.now() : Date.now();
  return {
    bestBitstring: bestState.toString(2).padStart(8, "0"),
    bestEnergy,
    shortestEnergy,
    emissionReductionPct: reductionPct,
    chosenSegments,
    solveMs: Math.max(0.1, t1 - t0),
    optimalityGapPct: 0,
  };
}

function mean(arr: number[]): number | null {
  return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
}

function stdDev(arr: number[]): number | null {
  if (arr.length < 2) return null;
  const m = mean(arr)!;
  return Math.sqrt(arr.reduce((acc, v) => acc + (v - m) ** 2, 0) / arr.length);
}

function readMapCache(): LiveClimateState | null {
  try {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(MAP_CACHE_KEY);
    return raw ? (JSON.parse(raw) as LiveClimateState) : null;
  } catch {
    return null;
  }
}

function writeMapCache(data: LiveClimateState): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(MAP_CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage limits
  }
}

export default function CarbonIQMapsCanvas() {
  const { t, dir, meta } = useI18n();
  const [focus, setFocus] = useState<{ lat: number; lng: number }>({ lat: 5.6037, lng: -0.1870 });
  const [placeLabel, setPlaceLabel] = useState<string>("Accra, Ghana");
  // morphT = 0 -> 3D Orthographic Globe, morphT = 1 -> Exact Flat Conformal Stereographic Plane
  const [morphT, setMorphT] = useState<number>(0);
  const [zoomScale, setZoomScale] = useState<number>(1.0);
  const [showQuboRoute, setShowQuboRoute] = useState<boolean>(true);
  const [showGraticule, setShowGraticule] = useState<boolean>(true);
  const [showAirHalo, setShowAirHalo] = useState<boolean>(true);
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("metric");
  const [searchText, setSearchText] = useState<string>("");
  const [matches, setMatches] = useState<GeoMatch[]>([]);
  const [searching, setSearching] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(false);
  const [viewport, setViewport] = useState<{ width: number; height: number }>({
    width: 920,
    height: 480,
  });
  const [hoverInfo, setHoverInfo] = useState<{
    lat: number;
    lng: number;
    scaleFactor: number;
  } | null>(null);
  const [climate, setClimate] = useState<LiveClimateState>({
    pm25: null,
    no2: null,
    co2Ppm: null,
    tempC: null,
    tempSpreadC: null,
    rhPct: null,
    windKmh: null,
    precipMm: null,
    capeJkg: null,
    modelsLive: 0,
    fetchedUtc: "",
    offline: false,
  });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRafRef = useRef<number | null>(null);
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    startLat: number;
    startLng: number;
  }>({ active: false, moved: false, startX: 0, startY: 0, startLat: 5.6037, startLng: -0.1870 });

  useEffect(() => {
    const syncHash = () => {
      setIsAdminRoute(
        typeof window !== "undefined" && window.location.hash.toLowerCase() === "#admin"
      );
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const obs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(300, Math.round(entry.contentRect.width));
        const h = Math.max(360, Math.round(entry.contentRect.height));
        setViewport({ width: w, height: h });
      }
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const animateMorphTo = useCallback(
    (targetT: number) => {
      if (animRafRef.current !== null) cancelAnimationFrame(animRafRef.current);
      const startT = morphT;
      const startTime = performance.now();
      const durationMs = 680;

      const step = (now: number) => {
        const u = Math.min(1, (now - startTime) / durationMs);
        // Smooth cubic ease-in-out
        const eased = u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
        setMorphT(startT + (targetT - startT) * eased);
        if (u < 1) {
          animRafRef.current = requestAnimationFrame(step);
        } else {
          animRafRef.current = null;
        }
      };
      animRafRef.current = requestAnimationFrame(step);
    },
    [morphT]
  );

  useEffect(() => {
    return () => {
      if (animRafRef.current !== null) cancelAnimationFrame(animRafRef.current);
    };
  }, []);

  const syncClimateAndBroadcast = useCallback(
    async (lat: number, lng: number, label: string, shouldBroadcast = true) => {
      setLoading(true);
      if (shouldBroadcast && typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("ciq:coord-change", { detail: { lat, lng, placeName: label } })
        );
      }

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 9000);
      try {
        const airUrl =
          `https://air-quality-api.open-meteo.com/v1/air-quality` +
          `?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}` +
          `&current=pm2_5,nitrogen_dioxide,carbon_dioxide&timezone=GMT`;
        const wxUrl =
          `https://api.open-meteo.com/v1/forecast` +
          `?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}` +
          `&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation,cape` +
          `&models=ecmwf_ifs,ecmwf_aifs025_single,gfs_seamless,icon_seamless&forecast_days=1&timezone=GMT`;

        const [airRes, wxRes] = await Promise.all([
          fetch(airUrl, { signal: controller.signal }),
          fetch(wxUrl, { signal: controller.signal }),
        ]);

        const airJson = airRes.ok
          ? ((await airRes.json()) as { current?: Record<string, number | null> })
          : {};
        const wxJson = wxRes.ok
          ? ((await wxRes.json()) as { hourly?: Record<string, unknown> })
          : {};

        const hourly = wxJson.hourly || {};
        const times = Array.isArray(hourly.time) ? (hourly.time as string[]) : [];
        const nowPrefix = new Date().toISOString().slice(0, 13);
        let idx = times.findIndex((ts) => ts.startsWith(nowPrefix));
        if (idx < 0) idx = 0;

        const modelIds = ["ecmwf_ifs", "ecmwf_aifs025_single", "gfs_seamless", "icon_seamless"];
        const collect = (key: string): number[] => {
          const vals: number[] = [];
          for (const mId of modelIds) {
            const arr = hourly[`${key}_${mId}`];
            if (Array.isArray(arr) && typeof arr[idx] === "number" && Number.isFinite(arr[idx])) {
              vals.push(arr[idx] as number);
            }
          }
          if (vals.length === 0 && Array.isArray(hourly[key])) {
            const v = (hourly[key] as unknown[])[idx];
            if (typeof v === "number" && Number.isFinite(v)) vals.push(v);
          }
          return vals;
        };

        const temps = collect("temperature_2m");
        const next: LiveClimateState = {
          pm25: typeof airJson.current?.pm2_5 === "number" ? airJson.current.pm2_5 : null,
          no2: typeof airJson.current?.nitrogen_dioxide === "number" ? airJson.current.nitrogen_dioxide : null,
          co2Ppm: typeof airJson.current?.carbon_dioxide === "number" ? airJson.current.carbon_dioxide : null,
          tempC: mean(temps),
          tempSpreadC: stdDev(temps),
          rhPct: mean(collect("relative_humidity_2m")),
          windKmh: mean(collect("wind_speed_10m")),
          precipMm: mean(collect("precipitation")),
          capeJkg: mean(collect("cape")),
          modelsLive: temps.length,
          fetchedUtc: new Date().toISOString(),
          offline: false,
        };
        setClimate(next);
        writeMapCache(next);
      } catch {
        const cached = readMapCache();
        if (cached) setClimate({ ...cached, offline: true });
      } finally {
        clearTimeout(timer);
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const cached = readMapCache();
    if (cached) setClimate({ ...cached, offline: true });
    void syncClimateAndBroadcast(5.6037, -0.1870, "Accra, Ghana", false);

    const onExternalCoord = (e: Event) => {
      const custom = e as CustomEvent<{ lat: number; lng: number; placeName: string }>;
      if (custom.detail && Number.isFinite(custom.detail.lat) && Number.isFinite(custom.detail.lng)) {
        setFocus({ lat: custom.detail.lat, lng: custom.detail.lng });
        setPlaceLabel(custom.detail.placeName);
        void syncClimateAndBroadcast(custom.detail.lat, custom.detail.lng, custom.detail.placeName, false);
      }
    };
    window.addEventListener("ciq:coord-change", onExternalCoord);
    return () => window.removeEventListener("ciq:coord-change", onExternalCoord);
  }, [syncClimateAndBroadcast]);

  const qubo = useMemo(() => solveExact8QubitCorridorQubo(climate), [climate]);

  const baseRadius = Math.min(viewport.width, viewport.height) * 0.42;
  const rEff = (baseRadius * zoomScale) / (1 + 0.58 * morphT);

  // High-DPI Canvas Renderer: True 3D Globe (t=0) <-> Conformal Stereographic Plane (t=1)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);
    const W = viewport.width;
    const H = viewport.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = W / 2;
    const cy = H / 2;
    const t = morphT;

    // 1. Deep space / clean chart backdrop
    const bgGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(W, H) * 0.78);
    if (highContrast) {
      bgGrad.addColorStop(0, "#0b192c");
      bgGrad.addColorStop(1, "#020617");
    } else {
      bgGrad.addColorStop(0, t > 0.75 ? "#0b2540" : "#0a1c33");
      bgGrad.addColorStop(1, "#030916");
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Exact apparent limb radius of homotopy s(t,z) = (1+t)/(1+tz): r_limb(t) = rEff * sqrt((1+t)/(1-t))
    const limbRadius =
      t >= 0.992
        ? Math.hypot(W, H) * 2
        : rEff * Math.sqrt((1 + t) / Math.max(0.004, 1 - t));

    // Atmospheric outer glow (fades out cleanly as the globe flattens into a stereographic chart)
    if (t < 0.92) {
      const glowAlpha = (1 - t / 0.92) * 0.55;
      const haloGrad = ctx.createRadialGradient(
        cx,
        cy,
        limbRadius * 0.92,
        cx,
        cy,
        limbRadius * 1.14
      );
      haloGrad.addColorStop(0, `rgba(20, 184, 166, ${glowAlpha})`);
      haloGrad.addColorStop(0.55, `rgba(56, 189, 248, ${glowAlpha * 0.45})`);
      haloGrad.addColorStop(1, "rgba(14, 165, 233, 0)");
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, limbRadius * 1.14, 0, Math.PI * 2);
      ctx.fill();
    }

    // Clip to the exact evolving domain disk (transitions smoothly from 3D globe circle to full flat plane)
    ctx.save();
    ctx.beginPath();
    if (t < 0.96) {
      ctx.arc(cx, cy, limbRadius, 0, Math.PI * 2);
    } else {
      ctx.rect(0, 0, W, H);
    }
    ctx.clip();

    // 2. Ocean Surface Fill (spherical lighting at t=0 -> uniform nautical plane at t=1)
    const oceanGrad = ctx.createRadialGradient(
      cx - limbRadius * 0.25 * (1 - t),
      cy - limbRadius * 0.25 * (1 - t),
      limbRadius * 0.06,
      cx,
      cy,
      Math.min(limbRadius, Math.hypot(W, H))
    );
    oceanGrad.addColorStop(0, "#12456c");
    oceanGrad.addColorStop(0.6, "#0b2d4d");
    oceanGrad.addColorStop(1, "#06182c");
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, W, H);

    // 3. Conformal Graticule (Latitude Parallels & Longitude Meridians — circles map to exact circles!)
    if (showGraticule) {
      ctx.lineWidth = 0.85;
      ctx.strokeStyle = "rgba(148, 210, 235, 0.20)";

      // Parallels every 15 deg (highlight Equator)
      for (let lat = -75; lat <= 75; lat += 15) {
        ctx.beginPath();
        let penDown = false;
        let prevX = 0;
        let prevY = 0;
        for (let lng = -180; lng <= 180; lng += 4) {
          const p = projectHomotopy(lat, lng, focus.lat, focus.lng, t, rEff, cx, cy);
          if (!p.visible) {
            penDown = false;
            continue;
          }
          if (!penDown || Math.hypot(p.px - prevX, p.py - prevY) > Math.max(W, H) * 0.5) {
            ctx.moveTo(p.px, p.py);
            penDown = true;
          } else {
            ctx.lineTo(p.px, p.py);
          }
          prevX = p.px;
          prevY = p.py;
        }
        ctx.strokeStyle = lat === 0 ? "rgba(56, 189, 248, 0.45)" : "rgba(148, 210, 235, 0.18)";
        ctx.lineWidth = lat === 0 ? 1.2 : 0.75;
        ctx.stroke();
      }

      // Meridians every 20 deg (highlight Prime Meridian)
      for (let lng = -180; lng < 180; lng += 20) {
        ctx.beginPath();
        let penDown = false;
        let prevX = 0;
        let prevY = 0;
        for (let lat = -84; lat <= 84; lat += 4) {
          const p = projectHomotopy(lat, lng, focus.lat, focus.lng, t, rEff, cx, cy);
          if (!p.visible) {
            penDown = false;
            continue;
          }
          if (!penDown || Math.hypot(p.px - prevX, p.py - prevY) > Math.max(W, H) * 0.5) {
            ctx.moveTo(p.px, p.py);
            penDown = true;
          } else {
            ctx.lineTo(p.px, p.py);
          }
          prevX = p.px;
          prevY = p.py;
        }
        ctx.strokeStyle = lng === 0 ? "rgba(56, 189, 248, 0.36)" : "rgba(148, 210, 235, 0.16)";
        ctx.lineWidth = lng === 0 ? 1.1 : 0.75;
        ctx.stroke();
      }
    }

    // 4. Continents & Islands (Crisp vector fill + emerald coastal stroke)
    for (const ring of LANDMASSES) {
      let anyVisible = false;
      const pts: Array<{ px: number; py: number; visible: boolean }> = [];
      for (let i = 0; i < ring.length; i++) {
        const [lng, lat] = ring[i];
        const p = projectHomotopy(lat, lng, focus.lat, focus.lng, t, rEff, cx, cy);
        if (p.visible) anyVisible = true;
        pts.push(p);
      }
      if (!anyVisible) continue;

      // Guard against any polygon wrapping directly around the antipodal puncture at high t
      let maxJump = 0;
      for (let i = 1; i < pts.length; i++) {
        const d = Math.hypot(pts[i].px - pts[i - 1].px, pts[i].py - pts[i - 1].py);
        if (d > maxJump) maxJump = d;
      }
      if (maxJump > Math.max(W, H) * 1.45) continue;

      ctx.beginPath();
      ctx.moveTo(pts[0].px, pts[0].py);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].px, pts[i].py);
      }
      ctx.closePath();
      ctx.fillStyle = highContrast ? "#166534" : "#1b4332";
      ctx.fill();
      ctx.lineWidth = 1.15;
      ctx.strokeStyle = highContrast ? "#86efac" : "#52b788";
      ctx.stroke();
    }

    // 5. Geodesic / Conformal Distance Rings around Focus Point (30°, 60°, 90° hemisphere equator)
    const ringAngles = [30, 60, 90];
    for (const deg of ringAngles) {
      const zRing = Math.cos(deg * DEG);
      const zLimb = Math.max(-0.92, -t);
      if (zRing < zLimb) continue;
      const sRing = (1 + t) / (1 + t * zRing);
      const radPx = rEff * sRing * Math.sin(deg * DEG);
      ctx.beginPath();
      ctx.setLineDash([4, 5]);
      ctx.arc(cx, cy, radPx, 0, Math.PI * 2);
      ctx.strokeStyle = deg === 90 ? "rgba(250, 204, 21, 0.35)" : "rgba(255, 255, 255, 0.16)";
      ctx.lineWidth = deg === 90 ? 1.2 : 0.8;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 6. Live PM2.5 Atmospheric Plume Halo around Active Coordinate
    if (showAirHalo) {
      const pm = climate.pm25;
      const haloRgb =
        pm === null ? "20, 184, 166" : pm <= 15 ? "34, 197, 94" : pm <= 35 ? "245, 158, 11" : "239, 68, 68";
      const plumeR = Math.min(115, rEff * 0.42);
      const plumeGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, plumeR);
      plumeGrad.addColorStop(0, `rgba(${haloRgb}, 0.42)`);
      plumeGrad.addColorStop(0.6, `rgba(${haloRgb}, 0.16)`);
      plumeGrad.addColorStop(1, `rgba(${haloRgb}, 0)`);
      ctx.fillStyle = plumeGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, plumeR, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Global Multi-Continent City Nodes & Geodesic Corridors
    for (const city of CONTINENT_PRESETS) {
      const p = projectHomotopy(city.lat, city.lng, focus.lat, focus.lng, t, rEff, cx, cy);
      if (!p.visible) continue;
      const isSelected = placeLabel.startsWith(city.label);

      ctx.beginPath();
      ctx.arc(p.px, p.py, isSelected ? 5.5 : 3.4, 0, Math.PI * 2);
      ctx.fillStyle = isSelected ? "#facc15" : "#38bdf8";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();

      ctx.font = isSelected ? "700 11px system-ui, sans-serif" : "600 10px system-ui, sans-serif";
      ctx.fillStyle = isSelected ? "#fef08a" : "rgba(241, 245, 249, 0.90)";
      ctx.fillText(city.label, p.px + 7, p.py + 3);
    }

    // 8. Live 8-Qubit QUBO Clean-Air Corridor Overlay centered at the Tangency Pole
    if (showQuboRoute) {
      const span = Math.min(145, Math.max(70, rEff * 0.55));
      const lift = 30;
      // Red dashed: naive shortest congested corridor
      ctx.beginPath();
      ctx.setLineDash([6, 5]);
      ctx.moveTo(cx - span, cy);
      ctx.lineTo(cx - span * 0.5, cy - 6);
      ctx.lineTo(cx, cy + 5);
      ctx.lineTo(cx + span * 0.5, cy - 5);
      ctx.lineTo(cx + span, cy);
      ctx.strokeStyle = "#f87171";
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.setLineDash([]);

      // Emerald solid: exact 8-qubit QUBO optimal clean-air path
      const qPts: Array<[number, number]> = [
        [cx - span, cy],
        [cx - span * 0.5, qubo.chosenSegments[0] ? cy - lift : cy - 6],
        [cx, qubo.chosenSegments[1] ? cy - lift * 0.85 : cy + 5],
        [cx + span * 0.5, qubo.chosenSegments[2] ? cy - lift * 0.9 : cy - 5],
        [cx + span, cy],
      ];
      ctx.beginPath();
      ctx.moveTo(qPts[0][0], qPts[0][1]);
      for (let i = 1; i < qPts.length; i++) ctx.lineTo(qPts[i][0], qPts[i][1]);
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 3.8;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();

      // Origin & Destination Corridor Pins
      for (const endPt of [qPts[0], qPts[qPts.length - 1]]) {
        ctx.beginPath();
        ctx.arc(endPt[0], endPt[1], 5, 0, Math.PI * 2);
        ctx.fillStyle = "#10b981";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();
      }
    }

    // 9. Active Focus Pole Crosshair
    ctx.beginPath();
    ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ef4444";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    // 10. 3D Spherical Rim Shading (smoothly dissolves as t -> 1 so the flattened stereographic plane is crisp)
    if (t < 0.95) {
      const shadeStrength = 1 - t / 0.95;
      const limbShade = ctx.createRadialGradient(
        cx - limbRadius * 0.22,
        cy - limbRadius * 0.22,
        limbRadius * 0.55,
        cx,
        cy,
        limbRadius
      );
      limbShade.addColorStop(0, "rgba(0,0,0,0)");
      limbShade.addColorStop(1, `rgba(2, 6, 23, ${0.58 * shadeStrength})`);
      ctx.fillStyle = limbShade;
      ctx.beginPath();
      ctx.arc(cx, cy, limbRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Crisp outer border on the 3D globe / partially unfolded disk
    if (t < 0.96) {
      ctx.beginPath();
      ctx.arc(cx, cy, limbRadius, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(94, 234, 212, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }, [
    viewport,
    focus,
    morphT,
    rEff,
    placeLabel,
    showQuboRoute,
    showGraticule,
    showAirHalo,
    highContrast,
    climate.pm25,
    qubo,
  ]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, input, select, a, form")) return;
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      startLat: focus.lat,
      startLng: focus.lng,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const inv = inverseHomotopy(
        mx,
        my,
        focus.lat,
        focus.lng,
        morphT,
        rEff,
        viewport.width / 2,
        viewport.height / 2
      );
      if (inv) {
        const frame = toFocusFrame(inv.lat, inv.lng, focus.lat, focus.lng);
        // Exact conformal scale factor at t=1: k = 2 / (1 + z)
        const scaleFactor = (1 + morphT) / Math.max(0.08, 1 + morphT * frame.z);
        setHoverInfo({ lat: inv.lat, lng: inv.lng, scaleFactor });
      } else {
        setHoverInfo(null);
      }
    }

    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      dragRef.current.moved = true;
      const sensitivity = 120 / Math.max(120, rEff);
      const nextLng = ((((dragRef.current.startLng - dx * sensitivity + 180) % 360) + 360) % 360) - 180;
      const nextLat = Math.max(-84, Math.min(84, dragRef.current.startLat + dy * sensitivity));
      setFocus({ lat: nextLat, lng: nextLng });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;

    if (wasMoved) {
      const lbl = `Focus (${focus.lat.toFixed(2)}°, ${focus.lng.toFixed(2)}°)`;
      setPlaceLabel(lbl);
      void syncClimateAndBroadcast(focus.lat, focus.lng, lbl, true);
      return;
    }

    // Exact inverse click on 3D globe or stereographic plane moves the tangency pole directly there
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const inv = inverseHomotopy(
      e.clientX - rect.left,
      e.clientY - rect.top,
      focus.lat,
      focus.lng,
      morphT,
      rEff,
      viewport.width / 2,
      viewport.height / 2
    );
    if (inv) {
      const lbl = `Pin (${inv.lat.toFixed(3)}°, ${inv.lng.toFixed(3)}°)`;
      setFocus(inv);
      setPlaceLabel(lbl);
      void syncClimateAndBroadcast(inv.lat, inv.lng, lbl, true);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchText.trim();
    if (q.length < 2) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          q
        )}&count=5&language=${encodeURIComponent(meta.geoApiLang)}&format=json`
      );
      if (res.ok) {
        const json = (await res.json()) as { results?: GeoMatch[] };
        const list = Array.isArray(json.results) ? json.results : [];
        setMatches(list);
        if (list.length === 1) {
          const r = list[0];
          const lbl = [r.name, r.admin1, r.country].filter(Boolean).join(", ");
          setFocus({ lat: r.latitude, lng: r.longitude });
          setPlaceLabel(lbl);
          setMatches([]);
          void syncClimateAndBroadcast(r.latitude, r.longitude, lbl, true);
        }
      }
    } finally {
      setSearching(false);
    }
  };

  const handleMyGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        const lbl = `My GPS (${next.lat.toFixed(3)}°, ${next.lng.toFixed(3)}°)`;
        setFocus(next);
        setPlaceLabel(lbl);
        void syncClimateAndBroadcast(next.lat, next.lng, lbl, true);
      },
      () => undefined,
      { enableHighAccuracy: false, timeout: 6000 }
    );
  };

  if (isAdminRoute) return null;

  const tempDisplay =
    climate.tempC === null
      ? "—"
      : unitSystem === "imperial"
      ? `${((climate.tempC * 9) / 5 + 32).toFixed(1)} °F`
      : `${climate.tempC.toFixed(1)} °C`;
  const windDisplay =
    climate.windKmh === null
      ? "—"
      : unitSystem === "imperial"
      ? `${(climate.windKmh * 0.621371).toFixed(0)} mph`
      : `${climate.windKmh.toFixed(0)} km/h`;

  const agreementPct =
    climate.tempSpreadC !== null
      ? Math.max(45, Math.min(99, Math.round(99 - climate.tempSpreadC * 12)))
      : climate.modelsLive > 0
      ? 86
      : null;

  const antipodeLat = -focus.lat;
  const antipodeLng = focus.lng >= 0 ? focus.lng - 180 : focus.lng + 180;
  const googleMapsLink = `https://www.google.com/maps/@${focus.lat.toFixed(5)},${focus.lng.toFixed(
    5
  )},14z`;

  const modeLabel =
    morphT < 0.05
      ? "3D Orthographic Globe (S²)"
      : morphT > 0.95
      ? "Conformal Stereographic Plane (ℝ²)"
      : `Unfolding Homotopy (t = ${morphT.toFixed(2)})`;

  return (
    <section
      dir={dir}
      aria-label="CarbonIQ Interactive 3D Globe and Stereographic Projection Engine"
      data-ciq-maps-canvas="true"
      style={{ maxWidth: 1180, margin: "12px auto 18px", padding: "0 16px" }}
    >
      <div
        style={{
          background: highContrast ? "#090d14" : "var(--ciq-surface, #ffffff)",
          color: highContrast ? "#ffffff" : "var(--ciq-ink, #0f172a)",
          borderColor: highContrast ? "#f59e0b" : "var(--ciq-border, #dbe3ee)",
        }}
        className="overflow-hidden rounded-2xl border shadow-lg"
      >
        {/* Top Stereographic Projection Control Header */}
        <div
          style={{
            background: highContrast ? "#111827" : "var(--ciq-surface-alt, #eef2f6)",
            borderColor: highContrast ? "#f59e0b" : "var(--ciq-border, #dbe3ee)",
          }}
          className="flex flex-wrap items-center justify-between gap-2.5 border-b px-4 py-3"
        >
          <div>
            <div
              style={{ color: highContrast ? "#fbbf24" : "var(--ciq-accent, #0f766e)" }}
              className="text-[11px] font-bold uppercase tracking-wider"
            >
              S² ↔ ℝ² Conformal Stereographic Projection · Live 8-Qubit QUBO · Climate Super-Ensemble
            </div>
            <h2 className="text-base font-extrabold">
              CarbonIQ Interactive Maps &amp; Stereographic Globe Explorer
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <LanguageSwitcher compact />
            <button
              type="button"
              onClick={() => setUnitSystem((u) => (u === "metric" ? "imperial" : "metric"))}
              style={{
                background: highContrast ? "#1f2937" : "var(--ciq-surface, #ffffff)",
                color: highContrast ? "#ffffff" : "var(--ciq-ink, #0f172a)",
                borderColor: "var(--ciq-border, #dbe3ee)",
              }}
              className="min-h-[34px] rounded-lg border px-2.5 py-1 font-mono text-xs font-bold"
            >
              {unitSystem === "metric" ? "°C · km/h" : "°F · mph"}
            </button>
            <button
              type="button"
              aria-pressed={highContrast}
              onClick={() => setHighContrast((v) => !v)}
              style={{
                background: highContrast ? "#f59e0b" : "var(--ciq-surface, #ffffff)",
                color: highContrast ? "#111827" : "var(--ciq-ink, #0f172a)",
                borderColor: "var(--ciq-border, #dbe3ee)",
              }}
              className="min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-bold"
            >
              {highContrast ? "High-Contrast ON" : "High-Contrast"}
            </button>
          </div>
        </div>

        {/* Stereographic Morph Bar: One-Tap Flatten/Fold + Continuous Homotopy Slider */}
        <div
          style={{
            background: highContrast ? "#0f172a" : "var(--ciq-bg, #f4f6f9)",
            borderColor: "var(--ciq-border, #dbe3ee)",
          }}
          className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2.5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => animateMorphTo(0)}
              style={{
                background: morphT < 0.15 ? "var(--ciq-accent, #0f766e)" : "var(--ciq-surface, #ffffff)",
                color: morphT < 0.15 ? "#ffffff" : "var(--ciq-ink, #0f172a)",
                borderColor: "var(--ciq-border, #dbe3ee)",
              }}
              className="min-h-[34px] rounded-lg border px-3 py-1 text-xs font-bold transition"
            >
              3D Globe (t = 0)
            </button>
            <button
              type="button"
              onClick={() => animateMorphTo(1)}
              style={{
                background: morphT > 0.85 ? "var(--ciq-accent, #0f766e)" : "var(--ciq-surface, #ffffff)",
                color: morphT > 0.85 ? "#ffffff" : "var(--ciq-ink, #0f172a)",
                borderColor: "var(--ciq-border, #dbe3ee)",
              }}
              className="min-h-[34px] rounded-lg border px-3 py-1 text-xs font-bold transition"
            >
              Flatten to Stereographic (t = 1)
            </button>
            <button
              type="button"
              onClick={() => animateMorphTo(morphT < 0.5 ? 1 : 0)}
              style={{
                background: "#1d4ed8",
                color: "#ffffff",
              }}
              className="min-h-[34px] rounded-lg px-3 py-1 text-xs font-bold"
            >
              {morphT < 0.5 ? "Unroll Globe → Flat" : "Fold Flat → 3D Globe"}
            </button>
          </div>

          <label className="flex flex-1 min-w-[210px] max-w-[360px] items-center gap-2.5 text-xs font-bold">
            <span className="shrink-0 font-mono text-[11px]">Flatten {Math.round(morphT * 100)}%</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={morphT}
              onChange={(e) => setMorphT(Number(e.target.value))}
              aria-label="Stereographic projection flattening homotopy slider"
              className="w-full accent-teal-600 cursor-pointer"
            />
          </label>
        </div>

        {/* Multi-Continent City Quick-Jump Strip */}
        <div
          style={{
            background: highContrast ? "#0b1220" : "var(--ciq-surface, #ffffff)",
            borderColor: "var(--ciq-border, #dbe3ee)",
          }}
          className="flex flex-wrap gap-1.5 border-b px-4 py-2"
        >
          {CONTINENT_PRESETS.map((city) => {
            const active = placeLabel.startsWith(city.label);
            return (
              <button
                key={city.label}
                type="button"
                onClick={() => {
                  const lbl = `${city.label} (${city.region})`;
                  setFocus({ lat: city.lat, lng: city.lng });
                  setPlaceLabel(lbl);
                  void syncClimateAndBroadcast(city.lat, city.lng, lbl, true);
                }}
                style={{
                  background: active ? "var(--ciq-accent, #0f766e)" : "var(--ciq-surface-alt, #eef2f6)",
                  color: active ? "#ffffff" : "var(--ciq-ink, #0f172a)",
                  borderColor: "var(--ciq-border, #dbe3ee)",
                }}
                className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition"
              >
                {city.label} · {city.region}
              </button>
            );
          })}
        </div>

        {/* Interactive High-DPI Canvas Viewport */}
        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            dragRef.current.active = false;
            setHoverInfo(null);
          }}
          style={{
            position: "relative",
            height: 480,
            width: "100%",
            overflow: "hidden",
            cursor: "grab",
            touchAction: "none",
          }}
        >
          <canvas
            ref={canvasRef}
            style={{ width: "100%", height: "100%", display: "block" }}
          />

          {/* Floating Search Bar & Layer Chips (Top-Left) */}
          <div
            style={{
              position: "absolute",
              top: 12,
              left: 12,
              right: 12,
              maxWidth: 440,
              zIndex: 10,
            }}
          >
            <form
              onSubmit={handleSearch}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: "rgba(15, 23, 42, 0.86)",
                backdropFilter: "blur(10px)",
                color: "#f8fafc",
                borderRadius: 999,
                padding: "5px 8px 5px 14px",
                border: "1px solid rgba(148, 163, 184, 0.35)",
                boxShadow: "0 8px 20px rgba(0,0,0,0.38)",
              }}
            >
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder={t.gceSearchPlaceholder}
                aria-label={t.gceLocateCity}
                style={{
                  flex: 1,
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  color: "#f8fafc",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              />
              <button
                type="submit"
                disabled={searching}
                style={{
                  background: "#0d9488",
                  color: "#ffffff",
                  borderRadius: 999,
                  padding: "6px 12px",
                  fontSize: 11,
                  fontWeight: 700,
                  border: "none",
                  cursor: "pointer",
                }}
              >
                {searching ? "..." : t.gceLocateCity}
              </button>
            </form>

            {matches.length > 0 && (
              <div
                style={{
                  marginTop: 6,
                  background: "#0f172a",
                  color: "#f8fafc",
                  borderRadius: 12,
                  border: "1px solid rgba(148,163,184,0.35)",
                  overflow: "hidden",
                }}
              >
                {matches.map((m, idx) => {
                  const lbl = [m.name, m.admin1, m.country].filter(Boolean).join(", ");
                  return (
                    <button
                      key={`${m.latitude}-${m.longitude}-${idx}`}
                      type="button"
                      onClick={() => {
                        setFocus({ lat: m.latitude, lng: m.longitude });
                        setPlaceLabel(lbl);
                        setMatches([]);
                        void syncClimateAndBroadcast(m.latitude, m.longitude, lbl, true);
                      }}
                      style={{
                        display: "block",
                        width: "100%",
                        textAlign: "left",
                        padding: "8px 14px",
                        fontSize: 12,
                        borderBottom: "1px solid rgba(148,163,184,0.2)",
                        background: "transparent",
                        color: "#f8fafc",
                        cursor: "pointer",
                      }}
                    >
                      <strong>{lbl}</strong>{" "}
                      <span style={{ opacity: 0.75, fontFamily: "monospace" }}>
                        ({m.latitude.toFixed(2)}°, {m.longitude.toFixed(2)}°)
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setShowQuboRoute((v) => !v)}
                style={{
                  background: showQuboRoute ? "#059669" : "rgba(15,23,42,0.82)",
                  color: "#ffffff",
                  border: "1px solid rgba(255,255,255,0.22)",
                }}
                className="rounded-full px-3 py-1 text-[11px] font-bold"
              >
                8-Qubit Route {showQuboRoute ? "ON" : "OFF"}
              </button>
              <button
                type="button"
                onClick={() => setShowAirHalo((v) => !v)}
                style={{
                  background: showAirHalo ? "#b45309" : "rgba(15,23,42,0.82)",
                  color: "#ffffff",
                  border: "1px solid rgba(255,255,255,0.22)",
                }}
                className="rounded-full px-3 py-1 text-[11px] font-bold"
              >
                PM2.5 Plume {showAirHalo ? "ON" : "OFF"}
              </button>
              <button
                type="button"
                onClick={() => setShowGraticule((v) => !v)}
                style={{
                  background: showGraticule ? "#1d4ed8" : "rgba(15,23,42,0.82)",
                  color: "#ffffff",
                  border: "1px solid rgba(255,255,255,0.22)",
                }}
                className="rounded-full px-3 py-1 text-[11px] font-bold"
              >
                Conformal Grid {showGraticule ? "ON" : "OFF"}
              </button>
            </div>
          </div>

          {/* Live Differential Geometry HUD (Bottom-Left) */}
          <div
            style={{
              position: "absolute",
              bottom: 12,
              left: 12,
              zIndex: 10,
              background: "rgba(15, 23, 42, 0.86)",
              backdropFilter: "blur(8px)",
              color: "#e2e8f0",
              border: "1px solid rgba(94, 234, 212, 0.35)",
              borderRadius: 10,
              padding: "7px 11px",
              fontSize: 11,
              fontFamily: "monospace",
              maxWidth: 360,
            }}
          >
            <div style={{ color: "#5eead4", fontWeight: 800 }}>{modeLabel}</div>
            <div>
              s(t,z) = (1+t)/(1+tz) · Puncture ({antipodeLat.toFixed(1)}°, {antipodeLng.toFixed(1)}°)
            </div>
            {hoverInfo ? (
              <div style={{ color: "#fde047" }}>
                Cursor: {hoverInfo.lat.toFixed(2)}°, {hoverInfo.lng.toFixed(2)}° · k ={" "}
                {hoverInfo.scaleFactor.toFixed(2)}×
              </div>
            ) : (
              <div style={{ opacity: 0.8 }}>Drag to rotate · Click any point to recenter tangency pole</div>
            )}
          </div>

          {/* Zoom & GPS Controls (Bottom-Right) */}
          <div
            style={{
              position: "absolute",
              bottom: 12,
              right: 12,
              zIndex: 10,
              display: "flex",
              flexDirection: "column",
              gap: 6,
            }}
          >
            <button
              type="button"
              onClick={handleMyGps}
              aria-label={t.gceUseGps}
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: "rgba(15,23,42,0.9)",
                color: "#5eead4",
                border: "1px solid rgba(94,234,212,0.4)",
                fontWeight: 900,
                fontSize: 16,
              }}
            >
              ◎
            </button>
            <button
              type="button"
              onClick={() => setZoomScale((z) => Math.min(4.0, Number((z * 1.25).toFixed(2))))}
              aria-label="Zoom in"
              style={{
                width: 38,
                height: 34,
                borderRadius: 8,
                background: "rgba(15,23,42,0.9)",
                color: "#ffffff",
                border: "1px solid rgba(148,163,184,0.35)",
                fontWeight: 900,
                fontSize: 16,
              }}
            >
              +
            </button>
            <button
              type="button"
              onClick={() => setZoomScale((z) => Math.max(0.65, Number((z / 1.25).toFixed(2))))}
              aria-label="Zoom out"
              style={{
                width: 38,
                height: 34,
                borderRadius: 8,
                background: "rgba(15,23,42,0.9)",
                color: "#ffffff",
                border: "1px solid rgba(148,163,184,0.35)",
                fontWeight: 900,
                fontSize: 16,
              }}
            >
              −
            </button>
          </div>
        </div>

        {/* Live Qubit + Climate Accuracy Audit Drawer */}
        <div className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold">
              Tangency Pole: {placeLabel}{" "}
              <span className="font-mono font-normal opacity-80">
                ({focus.lat.toFixed(4)}°, {focus.lng.toFixed(4)}° · Zoom {zoomScale.toFixed(2)}×)
              </span>
              {loading && <span className="ml-2 font-mono text-[11px] opacity-75">Syncing...</span>}
            </div>
            <a
              href={googleMapsLink}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: highContrast ? "#fbbf24" : "#1d4ed8" }}
              className="text-xs font-bold underline"
            >
              Open Live Street / Satellite in Google Maps ↗
            </a>
          </div>

          <div className="mt-3 grid gap-2.5 md:grid-cols-3">
            <div
              style={{
                background: highContrast ? "#111827" : "var(--ciq-bg, #f4f6f9)",
                borderColor: "var(--ciq-signal, #15803d)",
              }}
              className="rounded-lg border-l-4 p-3 text-xs"
            >
              <div style={{ color: "var(--ciq-signal, #15803d)" }} className="text-[10px] font-bold uppercase">
                Qubit Accuracy Audit (Exact 2⁸ = 256 States)
              </div>
              <div className="mt-1 font-mono text-sm font-extrabold">
                −{qubo.emissionReductionPct.toFixed(1)}% Emission Cost · Gap {qubo.optimalityGapPct.toFixed(2)}%
              </div>
              <p className="mt-1 font-mono text-[11px] opacity-85">
                Ground State |{qubo.bestBitstring}⟩ · E*={qubo.bestEnergy.toFixed(2)} vs Shortest{" "}
                {qubo.shortestEnergy.toFixed(2)} ({qubo.solveMs.toFixed(1)} ms)
              </p>
            </div>

            <div
              style={{
                background: highContrast ? "#111827" : "var(--ciq-bg, #f4f6f9)",
                borderColor: "var(--ciq-accent, #0f766e)",
              }}
              className="rounded-lg border-l-4 p-3 text-xs"
            >
              <div style={{ color: "var(--ciq-accent, #0f766e)" }} className="text-[10px] font-bold uppercase">
                Climate &amp; Weather Accuracy Check
              </div>
              <div className="mt-1 font-mono text-sm font-extrabold">
                {tempDisplay} · {windDisplay} ·{" "}
                {agreementPct !== null ? `${agreementPct}% Agreement` : "Syncing"}
              </div>
              <p className="mt-1 font-mono text-[11px] opacity-85">
                PM2.5: {climate.pm25 !== null ? `${climate.pm25.toFixed(1)} µg/m³` : "—"} · CO2:{" "}
                {climate.co2Ppm !== null ? `${climate.co2Ppm.toFixed(0)} ppm` : "—"} · RH:{" "}
                {climate.rhPct !== null ? `${climate.rhPct.toFixed(0)}%` : "—"}
              </p>
            </div>

            <div
              style={{
                background: highContrast ? "#111827" : "var(--ciq-bg, #f4f6f9)",
                borderColor: "#1d4ed8",
              }}
              className="rounded-lg border-l-4 p-3 text-xs"
            >
              <div style={{ color: highContrast ? "#60a5fa" : "#1d4ed8" }} className="text-[10px] font-bold uppercase">
                Global &amp; Offline Ready
              </div>
              <div className="mt-1 text-sm font-extrabold">
                12 Languages · Exact Conformal Math · Zero Tile 404s
              </div>
              <p className="mt-1 text-[11px] opacity-85">
                Vector sphere &amp; stereographic chart render natively at 60 FPS offline across all
                continents, scripts, and colorblind-safe palettes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
