"use client";

import React, { useCallback, useEffect, useState } from "react";

interface GeoPreset {
  label: string;
  region: string;
  lat: number;
  lng: number;
}

interface GeoResult {
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

interface SatelliteSnapshot {
  placeName: string;
  lat: number;
  lng: number;
  fetchedAtUtc: string;
  source: "LIVE_CAMS" | "CACHED_OFFLINE";
  pm25: number | null;
  pm10: number | null;
  no2: number | null;
  co: number | null;
  so2: number | null;
  ozone: number | null;
  dust: number | null;
  uvIndex: number | null;
  co2Ppm: number | null;
  ch4Ppb: number | null;
  usAqi: number | null;
  euAqi: number | null;
}

interface TraceAssetSummary {
  name: string;
  sector: string;
  country: string;
  emissionsTonnes: number | null;
}

const CACHE_KEY = "ciq_global_satellite_cache_v1";

const GLOBAL_PRESETS: GeoPreset[] = [
  { label: "Accra", region: "Ghana", lat: 5.6037, lng: -0.1870 },
  { label: "London", region: "UK", lat: 51.5072, lng: -0.1276 },
  { label: "Nairobi", region: "Kenya", lat: -1.2921, lng: 36.8219 },
  { label: "New York", region: "USA", lat: 40.7128, lng: -74.0060 },
  { label: "Sao Paulo", region: "Brazil", lat: -23.5505, lng: -46.6333 },
  { label: "Mumbai", region: "India", lat: 19.0760, lng: 72.8777 },
  { label: "Tokyo", region: "Japan", lat: 35.6762, lng: 139.6503 },
];

const CLIMATE_US_BENCHMARKS = [
  {
    label: "Global Climate Dashboard",
    detail: "Atmospheric CO2, Annual Greenhouse Gas Index, surface temperature, ocean heat, sea level, and ENSO trackers.",
    href: "https://www.climate.us/",
  },
  {
    label: "Data Snapshots & Maps",
    detail: "Macro visual baselines for pairing local street/satellite telemetry with planetary climate indicators.",
    href: "https://www.climate.us/",
  },
  {
    label: "Climate TRACE Global Map",
    detail: "300+ satellite emissions inventory tracking power plants, urban areas, shipping, and heavy industry worldwide.",
    href: "https://climatetrace.org/map",
  },
];

function formatNum(val: number | null, digits = 1, unit = ""): string {
  if (val === null || !Number.isFinite(val)) return "—";
  return `${val.toFixed(digits)}${unit ? ` ${unit}` : ""}`;
}

function classifyExposure(pm25: number | null): { label: string; color: string; guidance: string } {
  if (pm25 === null || !Number.isFinite(pm25)) {
    return {
      label: "Awaiting Telemetry",
      color: "var(--ciq-muted, #57534e)",
      guidance: "Query any global city or GPS coordinate to inspect satellite atmospheric readings.",
    };
  }
  if (pm25 <= 15) {
    return {
      label: "Low Particulate Load (WHO 24h Band)",
      color: "var(--ciq-signal, #15803d)",
      guidance: "Favorable ambient corridor conditions for cycling, walking, and outdoor transit.",
    };
  }
  if (pm25 <= 35) {
    return {
      label: "Moderate Soot / Aerosol Load",
      color: "var(--ciq-accent, #b45309)",
      guidance: "Prefer off-peak transit corridors and verify street-level peaks with local humidity-calibrated nodes.",
    };
  }
  return {
    label: "Elevated Particulate / SLCP Alert",
    color: "#b91c1c",
    guidance: "High PM2.5 plume detected on regional grid; shift heavy exertion indoors and use clean-air transit routes.",
  };
}

function safeReadCache(): SatelliteSnapshot | null {
  try {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as SatelliteSnapshot) : null;
  } catch {
    return null;
  }
}

function safeWriteCache(snap: SatelliteSnapshot): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(snap));
  } catch {
    // Ignore storage restrictions
  }
}

export default function GlobalCoordinateEngine() {
  const [query, setQuery] = useState<string>("");
  const [geoMatches, setGeoMatches] = useState<GeoResult[]>([]);
  const [placeName, setPlaceName] = useState<string>("Accra, Ghana");
  const [latInput, setLatInput] = useState<string>("5.6037");
  const [lngInput, setLngInput] = useState<string>("-0.1870");
  const [snapshot, setSnapshot] = useState<SatelliteSnapshot | null>(null);
  const [traceAssets, setTraceAssets] = useState<TraceAssetSummary[]>([]);
  const [traceNote, setTraceNote] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [searchingCity, setSearchingCity] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const fetchGlobalTelemetry = useCallback(
    async (lat: number, lng: number, label: string) => {
      setLoading(true);
      setErrorMsg("");
      setTraceNote("");

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 9000);

      try {
        const camsUrl =
          `https://air-quality-api.open-meteo.com/v1/air-quality` +
          `?latitude=${encodeURIComponent(lat.toFixed(4))}` +
          `&longitude=${encodeURIComponent(lng.toFixed(4))}` +
          `&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,dust,uv_index,european_aqi,us_aqi,carbon_dioxide,methane` +
          `&timezone=GMT`;

        const res = await fetch(camsUrl, { signal: controller.signal });
        if (!res.ok) {
          throw new Error(`Satellite telemetry HTTP ${res.status}`);
        }
        const data = (await res.json()) as { current?: Record<string, number | null | undefined> };
        const cur = data.current || {};

        const nextSnap: SatelliteSnapshot = {
          placeName: label,
          lat,
          lng,
          fetchedAtUtc: new Date().toISOString(),
          source: "LIVE_CAMS",
          pm25: typeof cur.pm2_5 === "number" ? cur.pm2_5 : null,
          pm10: typeof cur.pm10 === "number" ? cur.pm10 : null,
          no2: typeof cur.nitrogen_dioxide === "number" ? cur.nitrogen_dioxide : null,
          co: typeof cur.carbon_monoxide === "number" ? cur.carbon_monoxide : null,
          so2: typeof cur.sulphur_dioxide === "number" ? cur.sulphur_dioxide : null,
          ozone: typeof cur.ozone === "number" ? cur.ozone : null,
          dust: typeof cur.dust === "number" ? cur.dust : null,
          uvIndex: typeof cur.uv_index === "number" ? cur.uv_index : null,
          co2Ppm: typeof cur.carbon_dioxide === "number" ? cur.carbon_dioxide : null,
          ch4Ppb: typeof cur.methane === "number" ? cur.methane : null,
          usAqi: typeof cur.us_aqi === "number" ? cur.us_aqi : null,
          euAqi: typeof cur.european_aqi === "number" ? cur.european_aqi : null,
        };

        setSnapshot(nextSnap);
        safeWriteCache(nextSnap);
      } catch {
        const cached = safeReadCache();
        if (cached) {
          setSnapshot({ ...cached, source: "CACHED_OFFLINE" });
          setErrorMsg(
            "Live satellite feed unreachable (offline or blocked) — displaying last cached telemetry snapshot."
          );
        } else {
          setErrorMsg(
            "Unable to reach live CAMS satellite API right now. Google Maps satellite deep-links still work below."
          );
        }
      } finally {
        clearTimeout(timer);
        setLoading(false);
      }

      // Optional non-blocking Climate TRACE nearby source lookup
      try {
        const traceController = new AbortController();
        const traceTimer = setTimeout(() => traceController.abort(), 7000);
        const traceUrl = `https://api.climatetrace.org/v6/assets?limit=4&lat=${encodeURIComponent(
          lat.toFixed(4)
        )}&lon=${encodeURIComponent(lng.toFixed(4))}`;
        const tRes = await fetch(traceUrl, { signal: traceController.signal });
        clearTimeout(traceTimer);

        if (tRes.ok) {
          const tData = (await tRes.json()) as {
            assets?: Array<{
              Name?: string;
              Sector?: string;
              Country?: string;
              EmissionsSummary?: Array<{ EmissionsQuantity?: number }>;
            }>;
          };
          const list = Array.isArray(tData.assets) ? tData.assets : [];
          if (list.length > 0) {
            setTraceAssets(
              list.slice(0, 4).map((a) => ({
                name: a.Name || "Tracked Emissions Asset",
                sector: a.Sector || "Satellite Monitored",
                country: a.Country || "Global",
                emissionsTonnes:
                  typeof a.EmissionsSummary?.[0]?.EmissionsQuantity === "number"
                    ? a.EmissionsSummary[0].EmissionsQuantity
                    : null,
              }))
            );
          } else {
            setTraceAssets([]);
            setTraceNote("No nearby point assets returned for this query — inspect the full global Climate TRACE map.");
          }
        }
      } catch {
        setTraceAssets([]);
        setTraceNote("Climate TRACE live lookup skipped offline — use the direct global map link below.");
      }
    },
    []
  );

  useEffect(() => {
    const cached = safeReadCache();
    if (cached) {
      setSnapshot({ ...cached, source: "CACHED_OFFLINE" });
      setPlaceName(cached.placeName);
      setLatInput(cached.lat.toFixed(4));
      setLngInput(cached.lng.toFixed(4));
    }
    void fetchGlobalTelemetry(5.6037, -0.1870, "Accra, Ghana");
  }, [fetchGlobalTelemetry]);

  const handleCitySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const term = query.trim();
    if (term.length < 2) return;
    setSearchingCity(true);
    setErrorMsg("");

    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        term
      )}&count=5&language=en&format=json`;
      const res = await fetch(geoUrl);
      if (!res.ok) throw new Error("Geocoding failed");
      const data = (await res.json()) as { results?: GeoResult[] };
      const results = Array.isArray(data.results) ? data.results : [];
      setGeoMatches(results);
      if (results.length === 0) {
        setErrorMsg(`No global city matched "${term}". Try entering latitude and longitude directly.`);
      } else if (results.length === 1) {
        const r = results[0];
        const label = [r.name, r.admin1, r.country].filter(Boolean).join(", ");
        setPlaceName(label);
        setLatInput(r.latitude.toFixed(4));
        setLngInput(r.longitude.toFixed(4));
        setGeoMatches([]);
        void fetchGlobalTelemetry(r.latitude, r.longitude, label);
      }
    } catch {
      setErrorMsg("City search unavailable offline — select a preset or enter GPS coordinates manually.");
    } finally {
      setSearchingCity(false);
    }
  };

  const handleSelectGeo = (r: GeoResult) => {
    const label = [r.name, r.admin1, r.country].filter(Boolean).join(", ");
    setPlaceName(label);
    setLatInput(r.latitude.toFixed(4));
    setLngInput(r.longitude.toFixed(4));
    setGeoMatches([]);
    void fetchGlobalTelemetry(r.latitude, r.longitude, label);
  };

  const handleCoordinateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = Number(latInput);
    const lng = Number(lngInput);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      setErrorMsg("Enter valid latitude (-90 to 90) and longitude (-180 to 180).");
      return;
    }
    const label = `GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
    setPlaceName(label);
    void fetchGlobalTelemetry(lat, lng, label);
  };

  const handleUseMyLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setErrorMsg("Geolocation is unavailable in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const label = `My GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
        setPlaceName(label);
        setLatInput(lat.toFixed(4));
        setLngInput(lng.toFixed(4));
        void fetchGlobalTelemetry(lat, lng, label);
      },
      () => setErrorMsg("Location permission denied — search any city or pick a global preset."),
      { enableHighAccuracy: false, timeout: 6000 }
    );
  };

  const activeLat = snapshot ? snapshot.lat : Number(latInput) || 5.6037;
  const activeLng = snapshot ? snapshot.lng : Number(lngInput) || -0.1870;
  const exposure = classifyExposure(snapshot?.pm25 ?? null);

  const googleSatUrl = `https://www.google.com/maps/@${activeLat.toFixed(5)},${activeLng.toFixed(
    5
  )},15z/data=!3m1!1e3`;
  const googleTransitUrl = `https://www.google.com/maps/dir/?api=1&destination=${activeLat.toFixed(
    5
  )},${activeLng.toFixed(5)}&travelmode=transit`;
  const googleCycleUrl = `https://www.google.com/maps/dir/?api=1&destination=${activeLat.toFixed(
    5
  )},${activeLng.toFixed(5)}&travelmode=bicycling`;

  return (
    <section
      aria-label="Global Coordinate and Satellite Telemetry Engine"
      style={{
        maxWidth: 1180,
        margin: "20px auto",
        padding: "0 16px",
      }}
    >
      <div
        style={{
          background: "var(--ciq-surface, #fffdf8)",
          color: "var(--ciq-ink, #1c1917)",
          borderColor: "var(--ciq-border, #d6cbb8)",
        }}
        className="rounded-xl border p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div
              style={{ color: "var(--ciq-accent, #b45309)" }}
              className="text-[11px] font-bold uppercase tracking-wider"
            >
              Global Coordinate Engine · Copernicus CAMS Satellite · Google Maps · Climate TRACE · Climate.us
            </div>
            <h2 className="mt-1 text-lg font-bold">
              Planetary Air, GHG &amp; Corridor Telemetry — Any City or GPS Coordinate
            </h2>
            <p
              style={{ color: "var(--ciq-muted, #57534e)" }}
              className="mt-1 text-xs leading-relaxed"
            >
              No hardcoded country lock-in: query any coordinate on Earth for live Copernicus CAMS
              satellite/reanalysis air and GHG telemetry, open Google Maps Satellite and low-emission
              corridors, cross-check Climate TRACE satellite inventories, and frame local readings
              against macro Climate.us global baselines.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              style={{
                background: "var(--ciq-surface-alt, #ede5d6)",
                borderColor: "var(--ciq-border, #d6cbb8)",
                color:
                  snapshot?.source === "LIVE_CAMS"
                    ? "var(--ciq-signal, #15803d)"
                    : "var(--ciq-muted, #57534e)",
              }}
              className="rounded-full border px-3 py-1 font-mono text-[11px] font-bold"
            >
              {loading
                ? "SYNCING SATELLITE..."
                : snapshot?.source === "LIVE_CAMS"
                ? "LIVE CAMS SATELLITE"
                : "OFFLINE CACHE READY"}
            </span>
            <button
              type="button"
              onClick={handleUseMyLocation}
              style={{
                background: "var(--ciq-accent, #b45309)",
                color: "#ffffff",
              }}
              className="min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold"
            >
              Use My GPS
            </button>
          </div>
        </div>

        {/* Global Presets across continents */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {GLOBAL_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                const label = `${p.label}, ${p.region}`;
                setPlaceName(label);
                setLatInput(p.lat.toFixed(4));
                setLngInput(p.lng.toFixed(4));
                void fetchGlobalTelemetry(p.lat, p.lng, label);
              }}
              style={{
                background:
                  placeName.startsWith(p.label)
                    ? "var(--ciq-accent, #b45309)"
                    : "var(--ciq-surface-alt, #ede5d6)",
                color:
                  placeName.startsWith(p.label)
                    ? "#ffffff"
                    : "var(--ciq-ink, #1c1917)",
                borderColor: "var(--ciq-border, #d6cbb8)",
              }}
              className="rounded-full border px-3 py-1 text-xs font-semibold transition"
            >
              {p.label} · {p.region}
            </button>
          ))}
        </div>

        {/* Search any city or enter raw Lat/Lng */}
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          <form onSubmit={handleCitySearch} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any city worldwide (e.g. Lagos, Berlin, Jakarta, Cairo)..."
              aria-label="Search any global city"
              style={{
                background: "var(--ciq-bg, #f6f1e7)",
                color: "var(--ciq-ink, #1c1917)",
                borderColor: "var(--ciq-border, #d6cbb8)",
              }}
              className="min-w-[200px] flex-1 rounded-lg border px-3 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={searchingCity}
              style={{
                background: "var(--ciq-accent, #b45309)",
                color: "#ffffff",
              }}
              className="min-h-[38px] rounded-lg px-4 py-2 text-xs font-semibold"
            >
              {searchingCity ? "Searching..." : "Locate City"}
            </button>
          </form>

          <form onSubmit={handleCoordinateSubmit} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={latInput}
              onChange={(e) => setLatInput(e.target.value)}
              placeholder="Latitude"
              aria-label="Latitude"
              style={{
                background: "var(--ciq-bg, #f6f1e7)",
                color: "var(--ciq-ink, #1c1917)",
                borderColor: "var(--ciq-border, #d6cbb8)",
              }}
              className="w-28 flex-1 rounded-lg border px-3 py-2 font-mono text-xs"
            />
            <input
              type="text"
              value={lngInput}
              onChange={(e) => setLngInput(e.target.value)}
              placeholder="Longitude"
              aria-label="Longitude"
              style={{
                background: "var(--ciq-bg, #f6f1e7)",
                color: "var(--ciq-ink, #1c1917)",
                borderColor: "var(--ciq-border, #d6cbb8)",
              }}
              className="w-28 flex-1 rounded-lg border px-3 py-2 font-mono text-xs"
            />
            <button
              type="submit"
              disabled={loading}
              style={{
                background: "var(--ciq-surface-alt, #ede5d6)",
                color: "var(--ciq-ink, #1c1917)",
                borderColor: "var(--ciq-border, #d6cbb8)",
              }}
              className="min-h-[38px] rounded-lg border px-4 py-2 text-xs font-semibold"
            >
              Fetch Coordinates
            </button>
          </form>
        </div>

        {/* City Disambiguation Picker */}
        {geoMatches.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-2">
            {geoMatches.map((g, idx) => {
              const lbl = [g.name, g.admin1, g.country].filter(Boolean).join(", ");
              return (
                <button
                  key={`${g.latitude}-${g.longitude}-${idx}`}
                  type="button"
                  onClick={() => handleSelectGeo(g)}
                  style={{
                    background: "var(--ciq-bg, #f6f1e7)",
                    borderColor: "var(--ciq-accent, #b45309)",
                  }}
                  className="rounded-md border px-2.5 py-1 text-xs font-semibold"
                >
                  {lbl} ({g.latitude.toFixed(2)}, {g.longitude.toFixed(2)})
                </button>
              );
            })}
          </div>
        )}

        {errorMsg && (
          <p className="mt-2.5 text-xs font-semibold text-red-700">{errorMsg}</p>
        )}

        {/* Active Coordinate Summary & Exposure Classification */}
        <div
          style={{
            background: "var(--ciq-bg, #f6f1e7)",
            borderColor: "var(--ciq-border, #d6cbb8)",
          }}
          className="mt-4 rounded-lg border p-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold">
              Active Pin: {snapshot?.placeName || placeName}{" "}
              <span className="font-mono text-xs font-normal opacity-80">
                ({activeLat.toFixed(4)}, {activeLng.toFixed(4)})
              </span>
            </div>
            <div
              style={{ color: exposure.color }}
              className="text-xs font-bold"
            >
              {exposure.label}
            </div>
          </div>
          <p
            style={{ color: "var(--ciq-muted, #57534e)" }}
            className="mt-1 text-xs leading-relaxed"
          >
            {exposure.guidance}
          </p>

          {/* Telemetry Grid */}
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: "PM2.5 (Soot)", val: formatNum(snapshot?.pm25 ?? null, 1, "ug/m3") },
              { label: "PM10 / Dust", val: formatNum(snapshot?.pm10 ?? null, 1, "ug/m3") },
              { label: "NO2 (Exhaust)", val: formatNum(snapshot?.no2 ?? null, 1, "ug/m3") },
              { label: "Ozone (O3)", val: formatNum(snapshot?.ozone ?? null, 1, "ug/m3") },
              { label: "CO2 (CAMS)", val: formatNum(snapshot?.co2Ppm ?? null, 0, "ppm") },
              { label: "US / EU AQI", val: `${formatNum(snapshot?.usAqi ?? null, 0)} / ${formatNum(snapshot?.euAqi ?? null, 0)}` },
            ].map((m) => (
              <div
                key={m.label}
                style={{
                  background: "var(--ciq-surface, #fffdf8)",
                  borderColor: "var(--ciq-border, #d6cbb8)",
                }}
                className="rounded-lg border p-2.5"
              >
                <div
                  style={{ color: "var(--ciq-muted, #57534e)" }}
                  className="text-[10px] font-semibold uppercase"
                >
                  {m.label}
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold">{m.val}</div>
              </div>
            ))}
          </div>

          <div
            style={{ color: "var(--ciq-muted, #57534e)" }}
            className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]"
          >
            <span>
              Satellite grid resolution (~10-45 km CAMS reanalysis). Pair with optional humidity-calibrated
              ESP32 street nodes for hyper-local verification.
            </span>
            {snapshot && (
              <span className="font-mono">
                UTC: {snapshot.fetchedAtUtc.slice(0, 19).replace("T", " ")}
              </span>
            )}
          </div>
        </div>

        {/* Google Maps Satellite & Low-Emission Corridor Deep-Links */}
        <div className="mt-3.5 flex flex-wrap gap-2">
          <a
            href={googleSatUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: "var(--ciq-accent, #b45309)",
              color: "#ffffff",
            }}
            className="inline-flex min-h-[38px] items-center rounded-lg px-3.5 py-2 text-xs font-semibold no-underline"
          >
            Open Google Maps Satellite View ↗
          </a>
          <a
            href={googleTransitUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: "var(--ciq-surface-alt, #ede5d6)",
              color: "var(--ciq-ink, #1c1917)",
              borderColor: "var(--ciq-border, #d6cbb8)",
            }}
            className="inline-flex min-h-[38px] items-center rounded-lg border px-3.5 py-2 text-xs font-semibold no-underline"
          >
            Google Maps Public Transit Corridor ↗
          </a>
          <a
            href={googleCycleUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: "var(--ciq-surface-alt, #ede5d6)",
              color: "var(--ciq-ink, #1c1917)",
              borderColor: "var(--ciq-border, #d6cbb8)",
            }}
            className="inline-flex min-h-[38px] items-center rounded-lg border px-3.5 py-2 text-xs font-semibold no-underline"
          >
            Clean-Air Cycling Corridor ↗
          </a>
        </div>

        {/* Climate TRACE + Climate.us Macro Global Context */}
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div
            style={{
              background: "var(--ciq-bg, #f6f1e7)",
              borderColor: "var(--ciq-border, #d6cbb8)",
            }}
            className="rounded-lg border p-3.5"
          >
            <div className="text-xs font-bold">
              Climate TRACE · Satellite Emissions Sources
            </div>
            {traceAssets.length > 0 ? (
              <ul className="mt-2 space-y-1.5 text-xs">
                {traceAssets.map((a, idx) => (
                  <li
                    key={`${a.name}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2"
                  >
                    <span>
                      <strong>{a.name}</strong> ({a.sector})
                    </span>
                    <span className="font-mono text-[11px]">
                      {a.emissionsTonnes !== null
                        ? `${Math.round(a.emissionsTonnes).toLocaleString()} t CO2e`
                        : a.country}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p
                style={{ color: "var(--ciq-muted, #57534e)" }}
                className="mt-1.5 text-xs leading-relaxed"
              >
                {traceNote ||
                  "Global satellite-verified source inventory across power, transport, waste, and heavy industry."}
              </p>
            )}
          </div>

          <div
            style={{
              background: "var(--ciq-bg, #f6f1e7)",
              borderColor: "var(--ciq-border, #d6cbb8)",
            }}
            className="rounded-lg border p-3.5"
          >
            <div className="text-xs font-bold">
              Climate.us &amp; Planetary Reference Baselines
            </div>
            <div className="mt-2 space-y-1.5">
              {CLIMATE_US_BENCHMARKS.map((item) => (
                <div key={item.label} className="text-xs leading-relaxed">
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "var(--ciq-accent, #b45309)" }}
                    className="font-semibold underline"
                  >
                    {item.label} ↗
                  </a>{" "}
                  <span style={{ color: "var(--ciq-muted, #57534e)" }}>
                    — {item.detail}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
