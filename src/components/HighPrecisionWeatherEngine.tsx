"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useI18n } from "../lib/i18n";

interface ModelReading {
  id: string;
  label: string;
  kind: "Physics NWP" | "AI Model";
  resolution: string;
  tempC: number | null;
  precipMm: number | null;
  windKmh: number | null;
}

interface HourlyPoint {
  timeIso: string;
  tempMean: number | null;
  tempSpread: number | null;
  precipMean: number | null;
  solarWm2: number | null;
  rhPct: number | null;
}

interface DailyPoint {
  date: string;
  tempMax: number | null;
  tempMin: number | null;
  precipSum: number | null;
  precipProbMax: number | null;
  windMax: number | null;
}

interface EnsembleBands {
  memberCount: number;
  tempP10: number | null;
  tempP50: number | null;
  tempP90: number | null;
  rainMemberPct: number | null;
}

interface WeatherSnapshot {
  placeName: string;
  lat: number;
  lng: number;
  fetchedAtUtc: string;
  source: "LIVE_SUPER_ENSEMBLE" | "LIVE_SINGLE_FALLBACK" | "CACHED_OFFLINE";
  models: ModelReading[];
  consensusTempC: number | null;
  tempSpreadC: number | null;
  confidencePct: number | null;
  humidityPct: number | null;
  dewPointC: number | null;
  pressureHpa: number | null;
  windKmh: number | null;
  gustsKmh: number | null;
  solarWm2: number | null;
  capeJkg: number | null;
  cloudPct: number | null;
  bestSolarWindow: string;
  hourly12: HourlyPoint[];
  daily5: DailyPoint[];
  ensemble: EnsembleBands | null;
}

const WEATHER_CACHE_KEY = "ciq_weather_superensemble_v1";

const MODEL_SPECS: Array<{
  id: string;
  label: string;
  kind: "Physics NWP" | "AI Model";
  resolution: string;
}> = [
  { id: "ecmwf_ifs", label: "ECMWF IFS HRES", kind: "Physics NWP", resolution: "9 km" },
  { id: "ecmwf_aifs025_single", label: "ECMWF AIFS", kind: "AI Model", resolution: "0.25° AI" },
  { id: "gfs_seamless", label: "NOAA GFS", kind: "Physics NWP", resolution: "Global" },
  { id: "icon_seamless", label: "DWD ICON", kind: "Physics NWP", resolution: "2–11 km" },
];

function numOrNull(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

function meanOf(nums: number[]): number | null {
  if (nums.length === 0) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function stdDevOf(nums: number[]): number | null {
  if (nums.length < 2) return null;
  const m = meanOf(nums)!;
  return Math.sqrt(nums.reduce((acc, x) => acc + (x - m) ** 2, 0) / nums.length);
}

function quantileOf(sorted: number[], q: number): number | null {
  if (sorted.length === 0) return null;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

function fmt(val: number | null, digits = 1, unit = ""): string {
  if (val === null || !Number.isFinite(val)) return "—";
  return `${val.toFixed(digits)}${unit ? ` ${unit}` : ""}`;
}

function readCache(): WeatherSnapshot | null {
  try {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(WEATHER_CACHE_KEY);
    return raw ? (JSON.parse(raw) as WeatherSnapshot) : null;
  } catch {
    return null;
  }
}

function writeCache(snap: WeatherSnapshot): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(snap));
  } catch {
    // Ignore storage restrictions
  }
}

function getModelArr(
  obj: Record<string, unknown>,
  baseKey: string,
  modelId: string
): unknown[] | null {
  const suffixed = obj[`${baseKey}_${modelId}`];
  if (Array.isArray(suffixed)) return suffixed;
  const plain = obj[baseKey];
  if (Array.isArray(plain)) return plain;
  return null;
}

export default function HighPrecisionWeatherEngine() {
  const { t, dir } = useI18n();
  const [coords, setCoords] = useState({ lat: 5.6037, lng: -0.1870, placeName: "Accra, Ghana" });
  const [snap, setSnap] = useState<WeatherSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusNote, setStatusNote] = useState("");
  const [isAdminRoute, setIsAdminRoute] = useState(false);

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

  const fetchWeather = useCallback(async (lat: number, lng: number, placeName: string) => {
    setLoading(true);
    setStatusNote("");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 11000);

    try {
      const modelList = MODEL_SPECS.map((m) => m.id).join(",");
      const hourlyVars = [
        "temperature_2m",
        "relative_humidity_2m",
        "dew_point_2m",
        "precipitation",
        "surface_pressure",
        "cloud_cover",
        "wind_speed_10m",
        "wind_gusts_10m",
        "shortwave_radiation",
        "cape",
      ].join(",");
      const dailyVars = [
        "temperature_2m_max",
        "temperature_2m_min",
        "precipitation_sum",
        "precipitation_probability_max",
        "wind_speed_10m_max",
      ].join(",");

      const baseParams =
        `latitude=${encodeURIComponent(lat.toFixed(4))}` +
        `&longitude=${encodeURIComponent(lng.toFixed(4))}` +
        `&hourly=${hourlyVars}&daily=${dailyVars}&forecast_days=5&timezone=GMT`;

      let sourceMode: "LIVE_SUPER_ENSEMBLE" | "LIVE_SINGLE_FALLBACK" = "LIVE_SUPER_ENSEMBLE";
      let res = await fetch(`https://api.open-meteo.com/v1/forecast?${baseParams}&models=${modelList}`, {
        signal: controller.signal,
      });

      if (!res.ok) {
        sourceMode = "LIVE_SINGLE_FALLBACK";
        res = await fetch(`https://api.open-meteo.com/v1/forecast?${baseParams}`, {
          signal: controller.signal,
        });
      }

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as {
        hourly?: Record<string, unknown>;
        daily?: Record<string, unknown>;
      };

      const hourly = data.hourly || {};
      const daily = data.daily || {};
      const times = Array.isArray(hourly.time) ? (hourly.time as string[]) : [];
      const nowPrefix = new Date().toISOString().slice(0, 13);
      let nowIdx = times.findIndex((ts) => ts.startsWith(nowPrefix));
      if (nowIdx < 0) nowIdx = 0;

      const models: ModelReading[] = MODEL_SPECS.map((spec) => ({
        id: spec.id,
        label: spec.label,
        kind: spec.kind,
        resolution: spec.resolution,
        tempC: numOrNull(getModelArr(hourly, "temperature_2m", spec.id)?.[nowIdx]),
        precipMm: numOrNull(getModelArr(hourly, "precipitation", spec.id)?.[nowIdx]),
        windKmh: numOrNull(getModelArr(hourly, "wind_speed_10m", spec.id)?.[nowIdx]),
      }));

      const currentTemps = models.map((m) => m.tempC).filter((v): v is number => v !== null);
      const consensusTempC = meanOf(currentTemps);
      const tempSpreadC = stdDevOf(currentTemps);

      const meanHourlyVar = (key: string, idx: number): number | null => {
        const vals: number[] = [];
        for (const spec of MODEL_SPECS) {
          const v = numOrNull(getModelArr(hourly, key, spec.id)?.[idx]);
          if (v !== null) vals.push(v);
        }
        return meanOf(vals);
      };

      const hourly12: HourlyPoint[] = [];
      let bestSolarVal = -1;
      let bestSolarHour = "";

      for (let off = 0; off < 24 && nowIdx + off < times.length; off++) {
        const idx = nowIdx + off;
        const solarMean = meanHourlyVar("shortwave_radiation", idx);
        if (solarMean !== null && solarMean > bestSolarVal) {
          bestSolarVal = solarMean;
          bestSolarHour = times[idx]?.slice(11, 16) || "";
        }
        if (off < 12) {
          const tVals = MODEL_SPECS.map((s) =>
            numOrNull(getModelArr(hourly, "temperature_2m", s.id)?.[idx])
          ).filter((v): v is number => v !== null);
          hourly12.push({
            timeIso: times[idx] || "",
            tempMean: meanOf(tVals),
            tempSpread: stdDevOf(tVals),
            precipMean: meanHourlyVar("precipitation", idx),
            solarWm2: solarMean,
            rhPct: meanHourlyVar("relative_humidity_2m", idx),
          });
        }
      }

      const dailyDates = Array.isArray(daily.time) ? (daily.time as string[]) : [];
      const daily5: DailyPoint[] = dailyDates.slice(0, 5).map((date, idx) => {
        const meanDaily = (key: string): number | null => {
          const vals: number[] = [];
          for (const spec of MODEL_SPECS) {
            const v = numOrNull(getModelArr(daily, key, spec.id)?.[idx]);
            if (v !== null) vals.push(v);
          }
          return meanOf(vals);
        };
        return {
          date,
          tempMax: meanDaily("temperature_2m_max"),
          tempMin: meanDaily("temperature_2m_min"),
          precipSum: meanDaily("precipitation_sum"),
          precipProbMax: meanDaily("precipitation_probability_max"),
          windMax: meanDaily("wind_speed_10m_max"),
        };
      });

      const confidencePct =
        tempSpreadC !== null
          ? Math.max(45, Math.min(99, Math.round(99 - tempSpreadC * 12)))
          : sourceMode === "LIVE_SINGLE_FALLBACK"
          ? 78
          : 90;

      const bestSolarWindow =
        bestSolarVal > 120 && bestSolarHour
          ? `${bestSolarHour} GMT (${Math.round(bestSolarVal)} W/m² peak)`
          : "Low-irradiance window (<120 W/m²)";

      const nextSnap: WeatherSnapshot = {
        placeName,
        lat,
        lng,
        fetchedAtUtc: new Date().toISOString(),
        source: sourceMode,
        models,
        consensusTempC,
        tempSpreadC,
        confidencePct,
        humidityPct: meanHourlyVar("relative_humidity_2m", nowIdx),
        dewPointC: meanHourlyVar("dew_point_2m", nowIdx),
        pressureHpa: meanHourlyVar("surface_pressure", nowIdx),
        windKmh: meanHourlyVar("wind_speed_10m", nowIdx),
        gustsKmh: meanHourlyVar("wind_gusts_10m", nowIdx),
        solarWm2: meanHourlyVar("shortwave_radiation", nowIdx),
        capeJkg: meanHourlyVar("cape", nowIdx),
        cloudPct: meanHourlyVar("cloud_cover", nowIdx),
        bestSolarWindow,
        hourly12,
        daily5,
        ensemble: null,
      };

      setSnap(nextSnap);
      writeCache(nextSnap);

      // Progressive ECMWF Ensemble member spread (P10 / P50 / P90 & 6h rain probability)
      try {
        const ensCtrl = new AbortController();
        const ensTimer = setTimeout(() => ensCtrl.abort(), 8000);
        const ensUrl =
          `https://ensemble-api.open-meteo.com/v1/ensemble` +
          `?latitude=${encodeURIComponent(lat.toFixed(4))}` +
          `&longitude=${encodeURIComponent(lng.toFixed(4))}` +
          `&hourly=temperature_2m,precipitation&models=ecmwf_ifs025&forecast_days=2&timezone=GMT`;
        const ensRes = await fetch(ensUrl, { signal: ensCtrl.signal });
        clearTimeout(ensTimer);

        if (ensRes.ok) {
          const ensJson = (await ensRes.json()) as { hourly?: Record<string, unknown> };
          const eh = ensJson.hourly || {};
          const eTimes = Array.isArray(eh.time) ? (eh.time as string[]) : [];
          let eIdx = eTimes.findIndex((ts) => ts.startsWith(nowPrefix));
          if (eIdx < 0) eIdx = 0;

          const tempMembers: number[] = [];
          const rainHits: number[] = [];

          for (const [k, arr] of Object.entries(eh)) {
            if (!Array.isArray(arr)) continue;
            if (k.startsWith("temperature_2m_member")) {
              const v = numOrNull(arr[eIdx]);
              if (v !== null) tempMembers.push(v);
            } else if (k.startsWith("precipitation_member")) {
              let max6h = 0;
              for (let step = 0; step < 6 && eIdx + step < arr.length; step++) {
                const pv = numOrNull(arr[eIdx + step]);
                if (pv !== null && pv > max6h) max6h = pv;
              }
              rainHits.push(max6h >= 0.2 ? 1 : 0);
            }
          }

          if (tempMembers.length >= 5) {
            tempMembers.sort((a, b) => a - b);
            const bands: EnsembleBands = {
              memberCount: tempMembers.length,
              tempP10: quantileOf(tempMembers, 0.1),
              tempP50: quantileOf(tempMembers, 0.5),
              tempP90: quantileOf(tempMembers, 0.9),
              rainMemberPct:
                rainHits.length > 0
                  ? Math.round((rainHits.reduce((a, b) => a + b, 0) / rainHits.length) * 100)
                  : null,
            };
            setSnap((prev) => {
              if (!prev) return prev;
              const merged = { ...prev, ensemble: bands };
              writeCache(merged);
              return merged;
            });
          }
        }
      } catch {
        // Ensemble quantiles are progressive enhancement
      }
    } catch {
      const cached = readCache();
      if (cached) {
        setSnap({ ...cached, source: "CACHED_OFFLINE" });
        setStatusNote("Offline mode: showing cached multi-model forecast.");
      } else {
        setStatusNote("Weather models temporarily unreachable. Try again once online.");
      }
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const cached = readCache();
    if (cached) {
      setSnap({ ...cached, source: "CACHED_OFFLINE" });
      setCoords({ lat: cached.lat, lng: cached.lng, placeName: cached.placeName });
    }
    void fetchWeather(5.6037, -0.1870, "Accra, Ghana");

    const onCoordChange = (e: Event) => {
      const custom = e as CustomEvent<{ lat: number; lng: number; placeName: string }>;
      if (
        custom.detail &&
        Number.isFinite(custom.detail.lat) &&
        Number.isFinite(custom.detail.lng)
      ) {
        setCoords(custom.detail);
        void fetchWeather(custom.detail.lat, custom.detail.lng, custom.detail.placeName);
      }
    };
    window.addEventListener("ciq:coord-change", onCoordChange);
    return () => window.removeEventListener("ciq:coord-change", onCoordChange);
  }, [fetchWeather]);

  if (isAdminRoute) return null;

  const rh = snap?.humidityPct ?? null;
  const cape = snap?.capeJkg ?? null;
  const gusts = snap?.gustsKmh ?? null;

  const hygroscopicMsg =
    rh !== null && rh >= 75
      ? `High RH (${rh.toFixed(0)}%) — apply coastal hygroscopic correction to optical PM2.5 sensors.`
      : rh !== null
      ? `RH ${rh.toFixed(0)}% — low hygroscopic bias on optical particulate nodes.`
      : "Awaiting humidity telemetry.";

  const stormState =
    (cape !== null && cape >= 1000) || (gusts !== null && gusts >= 50)
      ? { label: "Elevated Convective / Storm Risk", color: "#b91c1c" }
      : (cape !== null && cape >= 400) || (gusts !== null && gusts >= 32)
      ? { label: "Moderate Instability / Showers", color: "var(--ciq-accent, #b45309)" }
      : { label: "Stable Boundary Layer", color: "var(--ciq-signal, #15803d)" };

  return (
    <section
      dir={dir}
      aria-label={t.wxTitle}
      data-ciq-weather-engine="true"
      style={{ maxWidth: 1180, margin: "18px auto", padding: "0 16px" }}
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
              {t.wxKicker}
            </div>
            <h2 className="mt-1 text-lg font-bold">
              {t.wxTitle} — {snap?.placeName || coords.placeName}
            </h2>
            <p
              style={{ color: "var(--ciq-muted, #57534e)" }}
              className="mt-1 text-xs leading-relaxed"
            >
              {t.wxSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              style={{
                background: "var(--ciq-surface-alt, #ede5d6)",
                borderColor: "var(--ciq-border, #d6cbb8)",
                color:
                  snap?.source === "LIVE_SUPER_ENSEMBLE"
                    ? "var(--ciq-signal, #15803d)"
                    : "var(--ciq-muted, #57534e)",
              }}
              className="rounded-full border px-3 py-1 font-mono text-[11px] font-bold"
            >
              {loading
                ? t.wxSyncing
                : snap?.source === "LIVE_SUPER_ENSEMBLE"
                ? `4-MODEL LIVE · ${snap.confidencePct ?? "—"}% ${t.wxConfidence}`
                : snap?.source === "LIVE_SINGLE_FALLBACK"
                ? "LIVE BEST-MATCH"
                : t.wxOffline}
            </span>
            <button
              type="button"
              onClick={() => void fetchWeather(coords.lat, coords.lng, coords.placeName)}
              disabled={loading}
              style={{ background: "var(--ciq-accent, #b45309)", color: "#ffffff" }}
              className="min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold"
            >
              {t.wxRefresh}
            </button>
          </div>
        </div>

        {statusNote && (
          <p className="mt-2 text-xs font-semibold" style={{ color: "var(--ciq-accent, #b45309)" }}>
            {statusNote}
          </p>
        )}

        {/* Consensus KPI Grid */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {[
            {
              label: t.wxConsensusTemp,
              val: fmt(snap?.consensusTempC ?? null, 1, "°C"),
              sub:
                snap?.tempSpreadC !== null && snap?.tempSpreadC !== undefined
                  ? `±${snap.tempSpreadC.toFixed(2)}°C σ`
                  : "4-model mean",
            },
            {
              label: "RH / Dew Point",
              val: `${fmt(snap?.humidityPct ?? null, 0, "%")} / ${fmt(snap?.dewPointC ?? null, 1, "°C")}`,
              sub: "PM2.5 drift check",
            },
            {
              label: "Wind / Gusts",
              val: fmt(snap?.windKmh ?? null, 0, "km/h"),
              sub: `Gusts ${fmt(snap?.gustsKmh ?? null, 0, "km/h")}`,
            },
            {
              label: "Solar GHI",
              val: fmt(snap?.solarWm2 ?? null, 0, "W/m²"),
              sub: `Cloud ${fmt(snap?.cloudPct ?? null, 0, "%")}`,
            },
            {
              label: "CAPE / Pressure",
              val: fmt(snap?.capeJkg ?? null, 0, "J/kg"),
              sub: fmt(snap?.pressureHpa ?? null, 0, "hPa"),
            },
            {
              label: "Ensemble P10–P90",
              val: snap?.ensemble
                ? `${fmt(snap.ensemble.tempP10, 1)}–${fmt(snap.ensemble.tempP90, 1, "°C")}`
                : "Syncing...",
              sub:
                snap?.ensemble?.rainMemberPct !== null && snap?.ensemble?.rainMemberPct !== undefined
                  ? `${snap.ensemble.rainMemberPct}% rain (${snap.ensemble.memberCount}m)`
                  : "Probabilistic spread",
            },
          ].map((k) => (
            <div
              key={k.label}
              style={{
                background: "var(--ciq-bg, #f6f1e7)",
                borderColor: "var(--ciq-border, #d6cbb8)",
              }}
              className="rounded-lg border p-2.5"
            >
              <div
                style={{ color: "var(--ciq-muted, #57534e)" }}
                className="text-[10px] font-semibold uppercase"
              >
                {k.label}
              </div>
              <div className="mt-0.5 font-mono text-sm font-bold">{k.val}</div>
              <div style={{ color: "var(--ciq-muted, #57534e)" }} className="mt-0.5 text-[10px]">
                {k.sub}
              </div>
            </div>
          ))}
        </div>

        {/* CarbonIQ Atmospheric Physics Coupling Cards */}
        <div className="mt-3.5 grid gap-2.5 md:grid-cols-3">
          <div
            style={{ background: "var(--ciq-bg, #f6f1e7)", borderColor: "var(--ciq-border, #d6cbb8)" }}
            className="rounded-lg border p-3 text-xs"
          >
            <div style={{ color: "var(--ciq-signal, #15803d)" }} className="text-[10px] font-bold uppercase">
              {t.wxSolarWindow}
            </div>
            <div className="mt-1 font-mono font-bold">{snap?.bestSolarWindow || "Calculating..."}</div>
            <p style={{ color: "var(--ciq-muted, #57534e)" }} className="mt-1 text-[11px]">
              Optimal 24h solar window for shifting household VPP loads out of fossil evening peaks.
            </p>
          </div>

          <div
            style={{ background: "var(--ciq-bg, #f6f1e7)", borderColor: "var(--ciq-border, #d6cbb8)" }}
            className="rounded-lg border p-3 text-xs"
          >
            <div style={{ color: "var(--ciq-accent, #b45309)" }} className="text-[10px] font-bold uppercase">
              Hygroscopic PM2.5 Calibration
            </div>
            <p className="mt-1 leading-relaxed">{hygroscopicMsg}</p>
          </div>

          <div
            style={{ background: "var(--ciq-bg, #f6f1e7)", borderColor: "var(--ciq-border, #d6cbb8)" }}
            className="rounded-lg border p-3 text-xs"
          >
            <div style={{ color: stormState.color }} className="text-[10px] font-bold uppercase">
              {stormState.label}
            </div>
            <p style={{ color: "var(--ciq-muted, #57534e)" }} className="mt-1 leading-relaxed">
              CAPE {fmt(cape, 0, "J/kg")} · Wind gusts {fmt(gusts, 0, "km/h")} ·{" "}
              {fmt(snap?.pressureHpa ?? null, 0, "hPa")}
            </p>
          </div>
        </div>

        {/* Side-by-Side 4-Model AI + Physics Comparison */}
        <div className="mt-4">
          <div
            style={{ color: "var(--ciq-muted, #57534e)" }}
            className="text-[11px] font-bold uppercase tracking-wider"
          >
            {t.wxModelMatrix}
          </div>
          <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {(snap?.models || MODEL_SPECS.map((s) => ({ ...s, tempC: null, precipMm: null, windKmh: null }))).map(
              (m) => (
                <div
                  key={m.id}
                  style={{
                    background: "var(--ciq-surface-alt, #ede5d6)",
                    borderColor: "var(--ciq-border, #d6cbb8)",
                  }}
                  className="rounded-lg border p-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-1">
                    <strong>{m.label}</strong>
                    <span
                      style={{
                        background: m.kind === "AI Model" ? "var(--ciq-accent, #b45309)" : "var(--ciq-surface, #fffdf8)",
                        color: m.kind === "AI Model" ? "#ffffff" : "var(--ciq-muted, #57534e)",
                      }}
                      className="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold"
                    >
                      {m.resolution}
                    </span>
                  </div>
                  <div className="mt-1.5 flex justify-between font-mono text-[11px]">
                    <span>{fmt(m.tempC, 1, "°C")}</span>
                    <span>{fmt(m.precipMm, 1, "mm")}</span>
                    <span>{fmt(m.windKmh, 0, "km/h")}</span>
                  </div>
                </div>
              )
            )}
          </div>
        </div>

        {/* 12h Consensus Trajectory + 5-Day Outlook */}
        {snap && snap.daily5.length > 0 && (
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            <div
              style={{ background: "var(--ciq-bg, #f6f1e7)", borderColor: "var(--ciq-border, #d6cbb8)" }}
              className="rounded-lg border p-3"
            >
              <div className="text-xs font-bold">{t.wxHourly12}</div>
              <div className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                {snap.hourly12.slice(0, 6).map((h) => (
                  <div
                    key={h.timeIso}
                    style={{ background: "var(--ciq-surface, #fffdf8)", borderColor: "var(--ciq-border, #d6cbb8)" }}
                    className="rounded border p-2 text-center font-mono text-[11px]"
                  >
                    <div style={{ color: "var(--ciq-muted, #57534e)" }}>{h.timeIso.slice(11, 16)}</div>
                    <div className="mt-0.5 font-bold">{fmt(h.tempMean, 1, "°")}</div>
                    <div className="text-[10px] opacity-80">{fmt(h.precipMean, 1, "mm")}</div>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{ background: "var(--ciq-bg, #f6f1e7)", borderColor: "var(--ciq-border, #d6cbb8)" }}
              className="rounded-lg border p-3"
            >
              <div className="text-xs font-bold">{t.wxDaily5}</div>
              <div className="mt-2 space-y-1">
                {snap.daily5.map((d) => (
                  <div
                    key={d.date}
                    className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]"
                  >
                    <span className="font-bold">{d.date}</span>
                    <span>
                      {fmt(d.tempMin, 0, "°")} / {fmt(d.tempMax, 0, "°C")}
                    </span>
                    <span>{fmt(d.precipSum, 1, "mm")}</span>
                    <span>{fmt(d.precipProbMax, 0, "%")} rain</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
