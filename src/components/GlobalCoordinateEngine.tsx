"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useI18n } from "../lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";
import { buildPinnedGoogleMapsUrl, formatDmsPair, parseCoordinateInput } from "../lib/geoVerify";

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
  { label: "Cairo", region: "Egypt", lat: 30.0444, lng: 31.2357 },
  { label: "Sao Paulo", region: "Brazil", lat: -23.5505, lng: -46.6333 },
  { label: "Mumbai", region: "India", lat: 19.0760, lng: 72.8777 },
  { label: "Tokyo", region: "Japan", lat: 35.6762, lng: 139.6503 },
];

const CLIMATE_US_BENCHMARKS = [
  {
    label: "Global Climate Dashboard (Climate.us)",
    detail: "Atmospheric CO2, Annual Greenhouse Gas Index, surface temperature, ocean heat, sea level, and ENSO trackers.",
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
    // Ignore restricted storage
  }
}

export default function GlobalCoordinateEngine() {
  const { t, dir, meta } = useI18n();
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
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("ciq:coord-change", { detail: { lat, lng, placeName: label } }));
      }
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
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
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
          setErrorMsg("Offline cache loaded.");
        } else {
          setErrorMsg("Satellite feed unreachable right now. Google Maps deep-links remain active.");
        }
      } finally {
        clearTimeout(timer);
        setLoading(false);
      }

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
            setTraceNote("Inspect full global inventory on Climate TRACE.");
          }
        }
      } catch {
        setTraceAssets([]);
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
    const direct = parseCoordinateInput(term);
    if (direct) {
      const lbl = `WGS84 (${formatDmsPair(direct.lat, direct.lng)})`;
      setPlaceName(lbl);
      setLatInput(direct.lat.toFixed(6));
      setLngInput(direct.lng.toFixed(6));
      setGeoMatches([]);
      void fetchGlobalTelemetry(direct.lat, direct.lng, lbl);
      return;
    }
    setSearchingCity(true);
    setErrorMsg("");

    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        term
      )}&count=5&language=${encodeURIComponent(meta.geoApiLang)}&format=json`;
      const res = await fetch(geoUrl);
      if (!res.ok) throw new Error("Geocoding failed");
      const data = (await res.json()) as { results?: GeoResult[] };
      const results = Array.isArray(data.results) ? data.results : [];
      setGeoMatches(results);
      if (results.length === 0) {
        setErrorMsg(`No match for "${term}".`);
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
      setErrorMsg("Geocoding unavailable offline.");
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
      setErrorMsg("Invalid latitude/longitude.");
      return;
    }
    const label = `GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
    setPlaceName(label);
    void fetchGlobalTelemetry(lat, lng, label);
  };

  const handleUseMyLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setErrorMsg("Geolocation unavailable.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const label = `GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
        setPlaceName(label);
        setLatInput(lat.toFixed(4));
        setLngInput(lng.toFixed(4));
        void fetchGlobalTelemetry(lat, lng, label);
      },
      () => setErrorMsg("Location permission denied."),
      { enableHighAccuracy: true, timeout: 9000, maximumAge: 0 }
    );
  };

  const activeLat = snapshot ? snapshot.lat : Number(latInput) || 5.6037;
  const activeLng = snapshot ? snapshot.lng : Number(lngInput) || -0.1870;

  const pm25Val = snapshot?.pm25 ?? null;
  const exposureLabel =
    pm25Val === null
      ? t.gceExpAwait
      : pm25Val <= 15
      ? t.gceExpLow
      : pm25Val <= 35
      ? t.gceExpMod
      : t.gceExpHigh;
  const exposureColor =
    pm25Val === null
      ? "var(--ciq-muted, #57534e)"
      : pm25Val <= 15
      ? "var(--ciq-signal, #15803d)"
      : pm25Val <= 35
      ? "var(--ciq-accent, #b45309)"
      : "#b91c1c";

  const googleSatUrl = buildPinnedGoogleMapsUrl(activeLat, activeLng);
  const googleTransitUrl = `https://www.google.com/maps/dir/?api=1&destination=${activeLat.toFixed(
    5
  )},${activeLng.toFixed(5)}&travelmode=transit`;
  const googleCycleUrl = `https://www.google.com/maps/dir/?api=1&destination=${activeLat.toFixed(
    5
  )},${activeLng.toFixed(5)}&travelmode=bicycling`;

  return (
    <section
      dir={dir}
      aria-label={t.gceTitle}
      style={{ maxWidth: 1180, margin: "20px auto", padding: "0 16px" }}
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
              {t.gceKicker}
            </div>
            <h2 className="mt-1 text-lg font-bold">{t.gceTitle}</h2>
            <p
              style={{ color: "var(--ciq-muted, #57534e)" }}
              className="mt-1 text-xs leading-relaxed"
            >
              {t.gceSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LanguageSwitcher compact />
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
              {loading ? t.gceSyncing : snapshot?.source === "LIVE_CAMS" ? t.gceLive : t.gceOffline}
            </span>
            <button
              type="button"
              onClick={handleUseMyLocation}
              style={{ background: "var(--ciq-accent, #b45309)", color: "#ffffff" }}
              className="min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold"
            >
              {t.gceUseGps}
            </button>
          </div>
        </div>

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
                background: placeName.startsWith(p.label)
                  ? "var(--ciq-accent, #b45309)"
                  : "var(--ciq-surface-alt, #ede5d6)",
                color: placeName.startsWith(p.label) ? "#ffffff" : "var(--ciq-ink, #1c1917)",
                borderColor: "var(--ciq-border, #d6cbb8)",
              }}
              className="rounded-full border px-3 py-1 text-xs font-semibold transition"
            >
              {p.label} · {p.region}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          <form onSubmit={handleCitySearch} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.gceSearchPlaceholder}
              aria-label={t.gceLocateCity}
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
              style={{ background: "var(--ciq-accent, #b45309)", color: "#ffffff" }}
              className="min-h-[38px] rounded-lg px-4 py-2 text-xs font-semibold"
            >
              {searchingCity ? t.gceSearching : t.gceLocateCity}
            </button>
          </form>

          <form onSubmit={handleCoordinateSubmit} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={latInput}
              onChange={(e) => setLatInput(e.target.value)}
              placeholder="Lat"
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
              placeholder="Lng"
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
              {t.gceFetchCoords}
            </button>
          </form>
        </div>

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

        {errorMsg && <p className="mt-2.5 text-xs font-semibold text-red-700">{errorMsg}</p>}

        <div
          style={{
            background: "var(--ciq-bg, #f6f1e7)",
            borderColor: "var(--ciq-border, #d6cbb8)",
          }}
          className="mt-4 rounded-lg border p-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold">
              {t.gceActivePin}: {snapshot?.placeName || placeName}{" "}
              <span className="font-mono text-xs font-normal opacity-80">
                ({activeLat.toFixed(4)}, {activeLng.toFixed(4)})
              </span>
            </div>
            <div style={{ color: exposureColor }} className="text-xs font-bold">
              {exposureLabel}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: "PM2.5", val: formatNum(snapshot?.pm25 ?? null, 1, "ug/m3") },
              { label: "PM10", val: formatNum(snapshot?.pm10 ?? null, 1, "ug/m3") },
              { label: "NO2", val: formatNum(snapshot?.no2 ?? null, 1, "ug/m3") },
              { label: "O3", val: formatNum(snapshot?.ozone ?? null, 1, "ug/m3") },
              { label: "CO2 (CAMS)", val: formatNum(snapshot?.co2Ppm ?? null, 0, "ppm") },
              {
                label: "US / EU AQI",
                val: `${formatNum(snapshot?.usAqi ?? null, 0)} / ${formatNum(snapshot?.euAqi ?? null, 0)}`,
              },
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
        </div>

        <div className="mt-3.5 flex flex-wrap gap-2">
          <a
            href={googleSatUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ background: "var(--ciq-accent, #b45309)", color: "#ffffff" }}
            className="inline-flex min-h-[38px] items-center rounded-lg px-3.5 py-2 text-xs font-semibold no-underline"
          >
            {t.gceOpenSat}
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
            {t.gceOpenTransit}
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
            {t.gceOpenCycle}
          </a>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div
            style={{
              background: "var(--ciq-bg, #f6f1e7)",
              borderColor: "var(--ciq-border, #d6cbb8)",
            }}
            className="rounded-lg border p-3.5"
          >
            <div className="text-xs font-bold">{t.gceTraceTitle}</div>
            {traceAssets.length > 0 ? (
              <ul className="mt-2 space-y-1.5 text-xs">
                {traceAssets.map((a, idx) => (
                  <li key={`${a.name}-${idx}`} className="flex flex-wrap items-center justify-between gap-2">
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
              <p style={{ color: "var(--ciq-muted, #57534e)" }} className="mt-1.5 text-xs leading-relaxed">
                {traceNote || "Global satellite-verified source inventory across power, transport, waste, and heavy industry."}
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
            <div className="text-xs font-bold">{t.gceClimateUsTitle}</div>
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
                  <span style={{ color: "var(--ciq-muted, #57534e)" }}>— {item.detail}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
