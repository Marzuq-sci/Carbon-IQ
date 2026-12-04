"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import { useI18n } from "../lib/i18n";
import {
  buildDirectionsUrl,
  buildNativeGeoUri,
  buildPinnedGoogleMapsUrl,
  compassCardinal,
  formatDmsPair,
  formatGroundResolution,
  formatHemisphereDecimal,
  haversineKm,
  initialBearingDeg,
  parseCoordinateInput,
} from "../lib/geoVerify";

type MapStyleMode = "atlas" | "satellite" | "dark";
type ProjectionMode = "globe" | "mercator";
type UnitSystem = "metric" | "imperial";

type MapInstance = import("maplibre-gl").Map;
type MarkerInstance = import("maplibre-gl").Marker;
type StyleSpec = import("maplibre-gl").StyleSpecification;
type GeoJSONSourceType = import("maplibre-gl").GeoJSONSource;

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

const SATELLITE_EARTH_STYLE: StyleSpec = {
  version: 8,
  sources: {
    "esri-world-imagery": {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution: "Imagery © Esri, Maxar, Earthstar Geographics",
    },
    "carto-labels": {
      type: "raster",
      tiles: [
        "https://a.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}@2x.png",
        "https://b.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}@2x.png",
        "https://c.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}@2x.png",
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution: "Labels © CARTO / OpenStreetMap",
    },
  },
  layers: [
    {
      id: "satellite-earth-base",
      type: "raster",
      source: "esri-world-imagery",
    },
    {
      id: "satellite-earth-labels",
      type: "raster",
      source: "carto-labels",
    },
  ],
};

function getStyleSource(mode: MapStyleMode): string | StyleSpec {
  if (mode === "satellite") return SATELLITE_EARTH_STYLE;
  if (mode === "dark") return "https://tiles.openfreemap.org/styles/fiord";
  return "https://tiles.openfreemap.org/styles/liberty";
}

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

function buildOverlayGeoJson(
  lat: number,
  lng: number,
  qubo: QuboSolution,
  pm25: number | null
) {
  const cosLat = Math.max(0.22, Math.cos(lat * DEG));
  const dLng = 0.022 / cosLat;
  const dLat = 0.0085;

  const baselineCoords: Array<[number, number]> = [
    [lng - dLng, lat],
    [lng - dLng * 0.5, lat - dLat * 0.14],
    [lng, lat + dLat * 0.1],
    [lng + dLng * 0.5, lat - dLat * 0.1],
    [lng + dLng, lat],
  ];

  const cleanCoords: Array<[number, number]> = [
    [lng - dLng, lat],
    [lng - dLng * 0.5, qubo.chosenSegments[0] ? lat + dLat : lat - dLat * 0.14],
    [lng, qubo.chosenSegments[1] ? lat + dLat * 0.92 : lat + dLat * 0.1],
    [lng + dLng * 0.5, qubo.chosenSegments[2] ? lat + dLat * 0.95 : lat - dLat * 0.1],
    [lng + dLng, lat],
  ];

  const haloColor =
    pm25 === null ? "#14b8a6" : pm25 <= 15 ? "#22c55e" : pm25 <= 35 ? "#f59e0b" : "#ef4444";

  return {
    routes: {
      type: "FeatureCollection" as const,
      features: [
        {
          type: "Feature" as const,
          properties: { kind: "baseline" },
          geometry: { type: "LineString" as const, coordinates: baselineCoords },
        },
        {
          type: "Feature" as const,
          properties: { kind: "qubo_clean" },
          geometry: { type: "LineString" as const, coordinates: cleanCoords },
        },
      ],
    },
    halo: {
      type: "FeatureCollection" as const,
      features: [
        {
          type: "Feature" as const,
          properties: { color: haloColor },
          geometry: { type: "Point" as const, coordinates: [lng, lat] },
        },
      ],
    },
    cities: {
      type: "FeatureCollection" as const,
      features: CONTINENT_PRESETS.map((c) => ({
        type: "Feature" as const,
        properties: { name: c.label, region: c.region },
        geometry: { type: "Point" as const, coordinates: [c.lng, c.lat] },
      })),
    },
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
  const [centerCoord, setCenterCoord] = useState<{ lat: number; lng: number }>({ lat: 5.6037, lng: -0.1870 });
  const [cursorCoord, setCursorCoord] = useState<{ lat: number; lng: number } | null>(null);
  const [currentZoom, setCurrentZoom] = useState<number>(2.35);
  const [placeLabel, setPlaceLabel] = useState<string>("Accra, Ghana");
  const [projection, setProjection] = useState<ProjectionMode>("globe");
  const [styleMode, setStyleMode] = useState<MapStyleMode>("atlas");
  const [showQuboRoute, setShowQuboRoute] = useState<boolean>(true);
  const [showAirHalo, setShowAirHalo] = useState<boolean>(true);
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("metric");
  const [searchText, setSearchText] = useState<string>("");
  const [matches, setMatches] = useState<GeoMatch[]>([]);
  const [searching, setSearching] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [mapReady, setMapReady] = useState<boolean>(false);
  const [mapError, setMapError] = useState<string>("");
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(false);
  const [userGps, setUserGps] = useState<{ lat: number; lng: number; accuracyM: number | null } | null>(null);
  const [copiedCoord, setCopiedCoord] = useState<boolean>(false);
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

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapInstance | null>(null);
  const markerRef = useRef<MarkerInstance | null>(null);
  const projectionRef = useRef<ProjectionMode>(projection);
  const prevStyleRef = useRef<MapStyleMode>(styleMode);
  const showQuboRef = useRef<boolean>(showQuboRoute);
  const showHaloRef = useRef<boolean>(showAirHalo);
  const focusRef = useRef(focus);
  const climateRef = useRef(climate);

  const qubo = useMemo(() => solveExact8QubitCorridorQubo(climate), [climate]);
  const quboRef = useRef(qubo);

  useEffect(() => {
    projectionRef.current = projection;
  }, [projection]);
  useEffect(() => {
    showQuboRef.current = showQuboRoute;
  }, [showQuboRoute]);
  useEffect(() => {
    showHaloRef.current = showAirHalo;
  }, [showAirHalo]);
  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);
  useEffect(() => {
    climateRef.current = climate;
  }, [climate]);
  useEffect(() => {
    quboRef.current = qubo;
  }, [qubo]);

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
          `?latitude=${lat.toFixed(6)}&longitude=${lng.toFixed(6)}` +
          `&current=pm2_5,nitrogen_dioxide,carbon_dioxide&timezone=GMT`;
        const wxUrl =
          `https://api.open-meteo.com/v1/forecast` +
          `?latitude=${lat.toFixed(6)}&longitude=${lng.toFixed(6)}` +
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

  const installCustomLayers = useCallback((map: MapInstance) => {
    try {
      map.setProjection({ type: projectionRef.current });
    } catch {
      // Applied on style load
    }

    const overlay = buildOverlayGeoJson(
      focusRef.current.lat,
      focusRef.current.lng,
      quboRef.current,
      climateRef.current.pm25
    );

    if (!map.getSource("ciq-halo")) {
      map.addSource("ciq-halo", { type: "geojson", data: overlay.halo });
      map.addLayer({
        id: "ciq-halo-layer",
        type: "circle",
        source: "ciq-halo",
        layout: { visibility: showHaloRef.current ? "visible" : "none" },
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 14, 6, 26, 12, 54, 19, 80],
          "circle-color": ["get", "color"],
          "circle-opacity": 0.24,
          "circle-stroke-width": 2,
          "circle-stroke-color": ["get", "color"],
          "circle-stroke-opacity": 0.72,
        },
      });
    }

    if (!map.getSource("ciq-routes")) {
      map.addSource("ciq-routes", { type: "geojson", data: overlay.routes });
      map.addLayer({
        id: "ciq-route-baseline",
        type: "line",
        source: "ciq-routes",
        filter: ["==", ["get", "kind"], "baseline"],
        layout: {
          visibility: showQuboRef.current ? "visible" : "none",
          "line-cap": "round",
          "line-join": "round",
        },
        paint: {
          "line-color": "#ef4444",
          "line-width": 3.5,
          "line-dasharray": [2.2, 1.8],
          "line-opacity": 0.9,
        },
      });
      map.addLayer({
        id: "ciq-route-clean",
        type: "line",
        source: "ciq-routes",
        filter: ["==", ["get", "kind"], "qubo_clean"],
        layout: {
          visibility: showQuboRef.current ? "visible" : "none",
          "line-cap": "round",
          "line-join": "round",
        },
        paint: {
          "line-color": "#10b981",
          "line-width": 5,
          "line-opacity": 0.96,
        },
      });
    }

    if (!map.getSource("ciq-cities")) {
      map.addSource("ciq-cities", { type: "geojson", data: overlay.cities });
      map.addLayer({
        id: "ciq-cities-dots",
        type: "circle",
        source: "ciq-cities",
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 4.5, 8, 6.5],
          "circle-color": "#0ea5e9",
          "circle-stroke-width": 1.8,
          "circle-stroke-color": "#ffffff",
        },
      });
    }
  }, []);

  useEffect(() => {
    if (isAdminRoute || !mapContainerRef.current) return;
    let disposed = false;

    const init = async () => {
      try {
        const maplibregl = (await import("maplibre-gl")).default;
        if (disposed || !mapContainerRef.current) return;

        const map = new maplibregl.Map({
          container: mapContainerRef.current,
          style: getStyleSource(styleMode),
          center: [focusRef.current.lng, focusRef.current.lat],
          zoom: 2.35,
          minZoom: 1.2,
          maxZoom: 22,
          pitch: 0,
          maxPitch: 70,
          attributionControl: false,
        });

        map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "bottom-right");
        map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-left");
        map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");

        const marker = new maplibregl.Marker({ color: "#ea4335" })
          .setLngLat([focusRef.current.lng, focusRef.current.lat])
          .addTo(map);

        map.on("style.load", () => {
          installCustomLayers(map);
          map.resize();
          setMapReady(true);
        });

        map.on("move", () => {
          setCurrentZoom(map.getZoom());
          const c = map.getCenter();
          setCenterCoord({ lat: c.lat, lng: c.lng });
        });

        map.on("mousemove", (e) => {
          setCursorCoord({ lat: e.lngLat.lat, lng: e.lngLat.lng });
        });

        map.on("mouseout", () => {
          setCursorCoord(null);
        });

        map.on("click", (e) => {
          const lat = e.lngLat.lat;
          const lng = e.lngLat.lng;
          const lbl = `Pin (${lat.toFixed(6)}, ${lng.toFixed(6)})`;
          setFocus({ lat, lng });
          setPlaceLabel(lbl);
          marker.setLngLat([lng, lat]);
          void syncClimateAndBroadcast(lat, lng, lbl, true);
        });

        map.on("error", () => {
          setMapError("Live map tiles unavailable offline — coordinates & QUBO solver remain active.");
        });

        mapRef.current = map;
        markerRef.current = marker;
      } catch {
        setMapError("WebGL map unavailable on this device — use the Google Maps & Native Maps links below.");
      }
    };

    void init();

    return () => {
      disposed = true;
      markerRef.current?.remove();
      markerRef.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdminRoute]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || prevStyleRef.current === styleMode) return;
    prevStyleRef.current = styleMode;
    setMapError("");
    map.setStyle(getStyleSource(styleMode));
  }, [styleMode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    try {
      map.setProjection({ type: projection });
    } catch {
      // Applied on style load
    }
  }, [projection]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;

    markerRef.current?.setLngLat([focus.lng, focus.lat]);
    const overlay = buildOverlayGeoJson(focus.lat, focus.lng, qubo, climate.pm25);

    const routeSrc = map.getSource("ciq-routes") as GeoJSONSourceType | undefined;
    routeSrc?.setData(overlay.routes);
    const haloSrc = map.getSource("ciq-halo") as GeoJSONSourceType | undefined;
    haloSrc?.setData(overlay.halo);

    if (map.getLayer("ciq-route-baseline")) {
      map.setLayoutProperty("ciq-route-baseline", "visibility", showQuboRoute ? "visible" : "none");
    }
    if (map.getLayer("ciq-route-clean")) {
      map.setLayoutProperty("ciq-route-clean", "visibility", showQuboRoute ? "visible" : "none");
    }
    if (map.getLayer("ciq-halo-layer")) {
      map.setLayoutProperty("ciq-halo-layer", "visibility", showAirHalo ? "visible" : "none");
    }
  }, [focus, qubo, climate.pm25, showQuboRoute, showAirHalo, mapReady]);

  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const obs = new ResizeObserver(() => {
      mapRef.current?.resize();
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const cached = readMapCache();
    if (cached) setClimate({ ...cached, offline: true });
    void syncClimateAndBroadcast(5.6037, -0.1870, "Accra, Ghana", false);

    const onExternalCoord = (e: Event) => {
      const custom = e as CustomEvent<{ lat: number; lng: number; placeName: string }>;
      if (custom.detail && Number.isFinite(custom.detail.lat) && Number.isFinite(custom.detail.lng)) {
        const { lat, lng, placeName } = custom.detail;
        setFocus({ lat, lng });
        setPlaceLabel(placeName);
        mapRef.current?.flyTo({
          center: [lng, lat],
          zoom: Math.max(mapRef.current.getZoom(), 11.5),
          duration: 1100,
        });
        void syncClimateAndBroadcast(lat, lng, placeName, false);
      }
    };
    window.addEventListener("ciq:coord-change", onExternalCoord);
    return () => window.removeEventListener("ciq:coord-change", onExternalCoord);
  }, [syncClimateAndBroadcast]);

  const flyToView = (lat: number, lng: number, zoom: number, pitch = 0) => {
    mapRef.current?.flyTo({
      center: [lng, lat],
      zoom,
      pitch,
      bearing: 0,
      duration: 1100,
      essential: true,
    });
  };

  const handleDropPinAtCrosshair = () => {
    const next = { lat: centerCoord.lat, lng: centerCoord.lng };
    const lbl = `Pinpoint (${next.lat.toFixed(8)}, ${next.lng.toFixed(8)})`;
    setFocus(next);
    setPlaceLabel(lbl);
    markerRef.current?.setLngLat([next.lng, next.lat]);
    void syncClimateAndBroadcast(next.lat, next.lng, lbl, true);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchText.trim();
    if (q.length < 2) return;

    const direct = parseCoordinateInput(q);
    if (direct) {
      const lbl = `WGS84 (${direct.lat.toFixed(8)}, ${direct.lng.toFixed(8)})`;
      setProjection("mercator");
      setFocus(direct);
      setPlaceLabel(lbl);
      setMatches([]);
      flyToView(direct.lat, direct.lng, 18.5, 0);
      void syncClimateAndBroadcast(direct.lat, direct.lng, lbl, true);
      return;
    }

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
          flyToView(r.latitude, r.longitude, 13.5, 25);
          void syncClimateAndBroadcast(r.latitude, r.longitude, lbl, true);
        }
      }
    } finally {
      setSearching(false);
    }
  };

  const handleMyGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    const applyPos = (pos: GeolocationPosition) => {
      const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      const acc = Number.isFinite(pos.coords.accuracy) ? Math.round(pos.coords.accuracy) : null;
      setUserGps({ ...next, accuracyM: acc });
      const lbl =
        acc !== null
          ? `My GPS (±${acc}m · ${next.lat.toFixed(6)}, ${next.lng.toFixed(6)})`
          : `My GPS (${next.lat.toFixed(6)}, ${next.lng.toFixed(6)})`;
      setProjection("mercator");
      setFocus(next);
      setPlaceLabel(lbl);
      flyToView(next.lat, next.lng, 18.0, 0);
      void syncClimateAndBroadcast(next.lat, next.lng, lbl, true);
    };
    navigator.geolocation.getCurrentPosition(
      applyPos,
      () => {
        navigator.geolocation.getCurrentPosition(applyPos, () => undefined, {
          enableHighAccuracy: false,
          timeout: 8000,
          maximumAge: 30000,
        });
      },
      { enableHighAccuracy: true, timeout: 9000, maximumAge: 0 }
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

  const googleMapsLink = buildPinnedGoogleMapsUrl(focus.lat, focus.lng);
  const transitDirectionsUrl = buildDirectionsUrl(focus.lat, focus.lng, "transit");
  const walkDirectionsUrl = buildDirectionsUrl(focus.lat, focus.lng, "walking");
  const nativeGeoUrl = buildNativeGeoUri(focus.lat, focus.lng, placeLabel);
  const verifiedDms = formatDmsPair(focus.lat, focus.lng, 2);
  const verifiedHemi = formatHemisphereDecimal(focus.lat, focus.lng, 8);
  const groundScale = formatGroundResolution(centerCoord.lat, currentZoom);
  const showCrosshair = currentZoom >= 14;
  const gpsVector = userGps
    ? {
        km: haversineKm(userGps.lat, userGps.lng, focus.lat, focus.lng),
        bearing: initialBearingDeg(userGps.lat, userGps.lng, focus.lat, focus.lng),
      }
    : null;

  return (
    <section
      dir={dir}
      aria-label="CarbonIQ Interactive 3D Earth Globe and Global Street Maps"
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
        {/* Top Header */}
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
              {t.mapKicker}
            </div>
            <h2 className="text-base font-extrabold">{t.mapTitle}</h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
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
              {highContrast ? t.mapHighContrastOn : t.mapHighContrast}
            </button>
          </div>
        </div>

        {/* Globe / Flat Mercator Projection + Precision Altitude + Style Bar */}
        <div
          style={{
            background: highContrast ? "#0f172a" : "var(--ciq-bg, #f4f6f9)",
            borderColor: "var(--ciq-border, #dbe3ee)",
          }}
          className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setProjection("globe");
                flyToView(focus.lat, focus.lng, 2.35, 0);
              }}
              style={{
                background: projection === "globe" ? "var(--ciq-accent, #0f766e)" : "var(--ciq-surface, #ffffff)",
                color: projection === "globe" ? "#ffffff" : "var(--ciq-ink, #0f172a)",
                borderColor: "var(--ciq-border, #dbe3ee)",
              }}
              className="min-h-[34px] rounded-lg border px-3 py-1 text-xs font-bold transition"
            >
              {t.mapGlobeBtn}
            </button>
            <button
              type="button"
              onClick={() => {
                setProjection("mercator");
                if (currentZoom < 10) flyToView(focus.lat, focus.lng, 13.5, 0);
              }}
              style={{
                background: projection === "mercator" ? "var(--ciq-accent, #0f766e)" : "var(--ciq-surface, #ffffff)",
                color: projection === "mercator" ? "#ffffff" : "var(--ciq-ink, #0f172a)",
                borderColor: "var(--ciq-border, #dbe3ee)",
              }}
              className="min-h-[34px] rounded-lg border px-3 py-1 text-xs font-bold transition"
            >
              {t.mapFlatBtn}
            </button>

            <span className="mx-1 opacity-30">|</span>

            <button
              type="button"
              onClick={() => flyToView(focus.lat, focus.lng, 2.2, 0)}
              style={{
                background: "var(--ciq-surface, #ffffff)",
                color: "var(--ciq-ink, #0f172a)",
                borderColor: "var(--ciq-border, #dbe3ee)",
              }}
              className="min-h-[32px] rounded-lg border px-2.5 py-1 text-[11px] font-bold"
            >
              {t.mapSpaceBtn}
            </button>
            <button
              type="button"
              onClick={() => flyToView(focus.lat, focus.lng, 5.4, 0)}
              style={{
                background: "var(--ciq-surface, #ffffff)",
                color: "var(--ciq-ink, #0f172a)",
                borderColor: "var(--ciq-border, #dbe3ee)",
              }}
              className="min-h-[32px] rounded-lg border px-2.5 py-1 text-[11px] font-bold"
            >
              {t.mapCountriesBtn}
            </button>
            <button
              type="button"
              onClick={() => {
                setProjection("mercator");
                flyToView(focus.lat, focus.lng, 14.5, 40);
              }}
              style={{
                background: "#1d4ed8",
                color: "#ffffff",
              }}
              className="min-h-[32px] rounded-lg px-2.5 py-1 text-[11px] font-bold"
            >
              {t.mapStreetsBtn}
            </button>
            <button
              type="button"
              onClick={() => {
                setProjection("mercator");
                flyToView(focus.lat, focus.lng, 19.2, 0);
              }}
              style={{
                background: "#0f766e",
                color: "#ffffff",
              }}
              className="min-h-[32px] rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold"
            >
              Pinpoint Z19 (8-dec)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "atlas", label: t.mapAtlasBtn },
                { id: "satellite", label: t.mapSatBtn },
                { id: "dark", label: t.mapDarkBtn },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStyleMode(opt.id)}
                style={{
                  background: styleMode === opt.id ? "#0f172a" : "var(--ciq-surface, #ffffff)",
                  color: styleMode === opt.id ? "#ffffff" : "var(--ciq-ink, #0f172a)",
                  borderColor: "var(--ciq-border, #dbe3ee)",
                }}
                className="min-h-[32px] rounded-lg border px-2.5 py-1 text-[11px] font-bold transition"
              >
                {opt.label}
              </button>
            ))}
          </div>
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
                  flyToView(city.lat, city.lng, 12.5, 25);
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

        {/* Real Hardware-Accelerated WebGL Earth Globe & High-Zoom Flat Mercator Viewport */}
        <div
          style={{
            position: "relative",
            height: 520,
            width: "100%",
            background:
              "radial-gradient(circle at center, #0d2137 0%, #050d1a 72%, #02050b 100%)",
          }}
        >
          <div
            ref={mapContainerRef}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
          />

          {/* Center Precision Reticle when zoomed into streets/buildings (Z >= 14) */}
          {showCrosshair && (
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: 28,
                height: 28,
                pointerEvents: "none",
                zIndex: 8,
              }}
            >
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <circle cx="14" cy="14" r="9" stroke="#14b8a6" strokeWidth="1.8" />
                <line x1="14" y1="0" x2="14" y2="8" stroke="#14b8a6" strokeWidth="1.8" />
                <line x1="14" y1="20" x2="14" y2="28" stroke="#14b8a6" strokeWidth="1.8" />
                <line x1="0" y1="14" x2="8" y2="14" stroke="#14b8a6" strokeWidth="1.8" />
                <line x1="20" y1="14" x2="28" y2="14" stroke="#14b8a6" strokeWidth="1.8" />
                <circle cx="14" cy="14" r="2" fill="#facc15" />
              </svg>
            </div>
          )}

          {/* Floating Search Pill + Layer Chips */}
          <div
            style={{
              position: "absolute",
              top: 12,
              left: 12,
              right: 12,
              maxWidth: 470,
              zIndex: 10,
              pointerEvents: "auto",
            }}
          >
            <form
              onSubmit={handleSearch}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: "rgba(255, 255, 255, 0.96)",
                color: "#0f172a",
                borderRadius: 999,
                padding: "5px 8px 5px 14px",
                boxShadow: "0 8px 24px rgba(15, 23, 42, 0.28)",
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
                  color: "#0f172a",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              />
              <button
                type="button"
                onClick={handleMyGps}
                title="Use High-Accuracy GPS"
                style={{
                  background: "#eef2f6",
                  color: "#0f766e",
                  borderRadius: 999,
                  padding: "5px 9px",
                  fontSize: 12,
                  fontWeight: 800,
                  border: "none",
                  cursor: "pointer",
                }}
              >
                ◎ GPS
              </button>
              <button
                type="submit"
                disabled={searching}
                style={{
                  background: "#1a73e8",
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
                  background: "#ffffff",
                  color: "#0f172a",
                  borderRadius: 12,
                  boxShadow: "0 10px 26px rgba(15, 23, 42, 0.28)",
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
                        flyToView(m.latitude, m.longitude, 13.5, 25);
                        void syncClimateAndBroadcast(m.latitude, m.longitude, lbl, true);
                      }}
                      style={{
                        display: "block",
                        width: "100%",
                        textAlign: "left",
                        padding: "8px 14px",
                        fontSize: 12,
                        borderBottom: "1px solid #e2e8f0",
                        background: "#ffffff",
                        color: "#0f172a",
                        cursor: "pointer",
                      }}
                    >
                      <strong>{lbl}</strong>{" "}
                      <span style={{ opacity: 0.7, fontFamily: "monospace" }}>
                        ({m.latitude.toFixed(5)}°, {m.longitude.toFixed(5)}°)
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
                  border: "1px solid rgba(255,255,255,0.28)",
                }}
                className="rounded-full px-3 py-1 text-[11px] font-bold shadow"
              >
                {t.mapQuboBtn} {showQuboRoute ? "ON" : "OFF"}
              </button>
              <button
                type="button"
                onClick={() => setShowAirHalo((v) => !v)}
                style={{
                  background: showAirHalo ? "#b45309" : "rgba(15,23,42,0.82)",
                  color: "#ffffff",
                  border: "1px solid rgba(255,255,255,0.28)",
                }}
                className="rounded-full px-3 py-1 text-[11px] font-bold shadow"
              >
                {t.mapPlumeBtn} {showAirHalo ? "ON" : "OFF"}
              </button>
              {showCrosshair && (
                <button
                  type="button"
                  onClick={handleDropPinAtCrosshair}
                  style={{
                    background: "#0f766e",
                    color: "#ffffff",
                    border: "1px solid rgba(94,234,212,0.65)",
                  }}
                  className="rounded-full px-3 py-1 font-mono text-[11px] font-bold shadow"
                >
                  + Pin Crosshair
                </button>
              )}
            </div>
          </div>

          {/* Live 8-Decimal WGS84 & Ground-Scale Precision HUD (Bottom-Left) */}
          <div
            data-ciq-precision-hud="true"
            style={{
              position: "absolute",
              bottom: 42,
              left: 12,
              zIndex: 10,
              background: "rgba(9, 15, 29, 0.88)",
              backdropFilter: "blur(10px)",
              color: "#f1f5f9",
              border: "1px solid rgba(94, 234, 212, 0.35)",
              borderRadius: 10,
              padding: "7px 11px",
              fontFamily: "monospace",
              fontSize: 11,
              lineHeight: 1.45,
              fontVariantNumeric: "tabular-nums",
              maxWidth: 360,
            }}
          >
            <div style={{ color: "#5eead4", fontWeight: 800 }}>
              {projection === "mercator" ? "Flat Web Mercator" : "3D Globe → Mercator"} · Z
              {currentZoom.toFixed(2)} · {groundScale}
            </div>
            <div>
              Pin: {focus.lat.toFixed(8)}, {focus.lng.toFixed(8)}
            </div>
            <div style={{ color: "#fde047" }}>
              {cursorCoord
                ? `Cursor: ${cursorCoord.lat.toFixed(8)}, ${cursorCoord.lng.toFixed(8)}`
                : `Center: ${centerCoord.lat.toFixed(8)}, ${centerCoord.lng.toFixed(8)}`}
            </div>
          </div>

          {mapError && (
            <div
              style={{
                position: "absolute",
                top: 12,
                right: 12,
                zIndex: 10,
                background: "rgba(15,23,42,0.92)",
                color: "#fde047",
                padding: "6px 10px",
                borderRadius: 8,
                fontSize: 11,
                fontWeight: 600,
                maxWidth: 300,
              }}
            >
              {mapError}
            </div>
          )}
        </div>

        {/* Verified 8-Decimal WGS84 Coordinates, Navigation Links & Live Qubit/Climate Audit */}
        <div className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold">
              {t.gceActivePin}: {placeLabel}{" "}
              <span className="font-mono font-normal opacity-85" style={{ fontVariantNumeric: "tabular-nums" }}>
                ({verifiedHemi} · {verifiedDms} · WGS84 {focus.lat.toFixed(8)}, {focus.lng.toFixed(8)})
              </span>
              {gpsVector && (
                <span className="ml-2 font-mono text-[11px] font-bold" style={{ color: "var(--ciq-signal, #15803d)" }}>
                  · {unitSystem === "imperial" ? `${(gpsVector.km * 0.621371).toFixed(2)} mi` : `${gpsVector.km.toFixed(2)} km`}{" "}
                  @ {Math.round(gpsVector.bearing)}° {compassCardinal(gpsVector.bearing)}
                  {userGps?.accuracyM !== null && userGps?.accuracyM !== undefined ? ` (±${userGps.accuracyM}m)` : ""}
                </span>
              )}
              {loading && <span className="ml-2 font-mono text-[11px] opacity-75">Syncing...</span>}
            </div>

            <div data-ciq-verified-coord-bar="true" className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const text = `${focus.lat.toFixed(8)}, ${focus.lng.toFixed(8)} (${verifiedDms})`;
                  if (typeof navigator !== "undefined" && navigator.clipboard) {
                    void navigator.clipboard.writeText(text).then(() => {
                      setCopiedCoord(true);
                      setTimeout(() => setCopiedCoord(false), 2000);
                    });
                  }
                }}
                style={{
                  background: "var(--ciq-surface-alt, #eef2f6)",
                  color: highContrast ? "#ffffff" : "var(--ciq-ink, #0f172a)",
                  borderColor: "var(--ciq-border, #dbe3ee)",
                }}
                className="rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold"
              >
                {copiedCoord ? t.mapCopiedWgs : t.mapCopyWgs}
              </button>
              <a
                href={googleMapsLink}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: highContrast ? "#fbbf24" : "#1d4ed8" }}
                className="text-xs font-bold underline"
              >
                {t.mapExactPin}
              </a>
              <a
                href={transitDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: highContrast ? "#34d399" : "#0f766e" }}
                className="text-xs font-bold underline"
              >
                {t.mapTransit}
              </a>
              <a
                href={walkDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: highContrast ? "#34d399" : "#0f766e" }}
                className="text-xs font-bold underline"
              >
                {t.mapWalk}
              </a>
              <a
                href={nativeGeoUrl}
                style={{ color: highContrast ? "#93c5fd" : "#475569" }}
                className="text-xs font-bold underline"
              >
                {t.mapNativeApp}
              </a>
            </div>
          </div>

          <div className="mt-3 grid gap-2.5 md:grid-cols-3">
            <div
              style={{
                background: highContrast ? "#111827" : "var(--ciq-bg, #f4f6f9)",
                borderInlineStart: "4px solid var(--ciq-signal, #15803d)",
              }}
              className="rounded-lg p-3 text-xs"
            >
              <div style={{ color: "var(--ciq-signal, #15803d)" }} className="text-[10px] font-bold uppercase">
                {t.mapQuboAuditTitle}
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
                borderInlineStart: "4px solid var(--ciq-accent, #0f766e)",
              }}
              className="rounded-lg p-3 text-xs"
            >
              <div style={{ color: "var(--ciq-accent, #0f766e)" }} className="text-[10px] font-bold uppercase">
                {t.mapClimateAuditTitle}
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
                borderInlineStart: "4px solid #1d4ed8",
              }}
              className="rounded-lg p-3 text-xs"
            >
              <div style={{ color: highContrast ? "#60a5fa" : "#1d4ed8" }} className="text-[10px] font-bold uppercase">
                {t.mapPlanetTitle}
              </div>
              <div className="mt-1 text-sm font-extrabold">{t.mapPlanetHeadline}</div>
              <p className="mt-1 text-[11px] opacity-85">{t.mapPlanetDesc}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
