"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ActionIcon } from "@/components/ActionIcons";
import {
  REGISTRY_CUTOFF_LIMIT,
  computeRegistrySha256,
  deduplicateHausdorff,
  safeReadStorage,
  safeWriteStorage,
} from "@/lib/registryGuard";

interface HospitalNode {
  id: string;
  name: string;
  area: string;
  lat: number;
  lng: number;
  careNote: string;
}

interface CareLog {
  id: string;
  eventUuid: string;
  sha256: string;
  timestampIso: string;
  hospitalName: string;
  conditionTag: string;
  originCoords: string;
}

const HOSPITALS: HospitalNode[] = [
  {
    id: "ridge-garh",
    name: "Greater Accra Regional Hospital (Ridge)",
    area: "North Ridge, Accra",
    lat: 5.5616,
    lng: -0.1987,
    careNote: "Regional emergency & outpatient care",
  },
  {
    id: "37-military",
    name: "37 Military Hospital",
    area: "Liberation Rd / Neghelli Barracks, Accra",
    lat: 5.5881,
    lng: -0.1833,
    careNote: "24/7 emergency & specialty clinics",
  },
  {
    id: "korle-bu",
    name: "Korle Bu Teaching Hospital",
    area: "Korle Bu, Accra",
    lat: 5.5374,
    lng: -0.2274,
    careNote: "National referral & specialty center",
  },
  {
    id: "bank-hospital",
    name: "The Bank Hospital",
    area: "Cantonments, Accra",
    lat: 5.5851,
    lng: -0.162,
    careNote: "Urgent care & outpatient clinic",
  },
];

const STORAGE_CARE_TAG = "carboniq_chronic_care_tag_v1";
const STORAGE_CARE_LOGS = "carboniq_chronic_care_logs_v1";

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function buildUberHospitalUrl(h: HospitalNode): string {
  return (
    "https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=" +
    encodeURIComponent(h.name + ", " + h.area) +
    "&dropoff[latitude]=" +
    h.lat +
    "&dropoff[longitude]=" +
    h.lng
  );
}

function getUserCoords(): Promise<{ lat: number; lng: number } | null> {
  return new Promise((resolve) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 2500, maximumAge: 15000 }
    );
  });
}

export default function ChronicHospitalUber() {
  const [open, setOpen] = useState<boolean>(false);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState<boolean>(false);
  const [conditionTag, setConditionTag] = useState<string>("Chronic Care / Medication");
  const [logs, setLogs] = useState<CareLog[]>([]);

  useEffect(() => {
    const savedTag = safeReadStorage<string>(STORAGE_CARE_TAG, "Chronic Care / Medication");
    if (typeof savedTag === "string" && savedTag.trim()) setConditionTag(savedTag);

    const savedLogs = safeReadStorage<CareLog[]>(STORAGE_CARE_LOGS, [], Array.isArray);
    setLogs(deduplicateHausdorff(savedLogs, REGISTRY_CUTOFF_LIMIT));
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const rankedHospitals = useMemo(() => {
    if (!userCoords) return HOSPITALS.map((h) => ({ ...h, km: null as number | null }));
    return [...HOSPITALS]
      .map((h) => ({
        ...h,
        km: +haversineKm(userCoords.lat, userCoords.lng, h.lat, h.lng).toFixed(1),
      }))
      .sort((a, b) => (a.km ?? 9999) - (b.km ?? 9999));
  }, [userCoords]);

  const nearest = rankedHospitals[0];

  const locateAndOpen = async () => {
    setLocating(true);
    setOpen(true);
    const pos = await getUserCoords();
    if (pos) setUserCoords(pos);
    setLocating(false);
  };

  const launchUberToHospital = async (h: HospitalNode, coords: { lat: number; lng: number } | null) => {
    safeWriteStorage(STORAGE_CARE_TAG, conditionTag);
    const timestampIso = new Date().toISOString();
    const eventUuid =
      typeof window !== "undefined" && window.crypto && typeof window.crypto.randomUUID === "function"
        ? window.crypto.randomUUID()
        : "ciq-care-" + Date.now().toString(16);
    const originCoords = coords ? coords.lat.toFixed(5) + ", " + coords.lng.toFixed(5) : "Pickup my_location";
    const sha256 = await computeRegistrySha256(
      JSON.stringify({ eventUuid, timestampIso, hospital: h.id, conditionTag, originCoords })
    );
    const nextLogs = deduplicateHausdorff(
      [
        {
          id: "care-" + Date.now(),
          eventUuid,
          sha256,
          timestampIso,
          hospitalName: h.name,
          conditionTag,
          originCoords,
        },
        ...logs,
      ],
      REGISTRY_CUTOFF_LIMIT
    );
    setLogs(nextLogs);
    safeWriteStorage(STORAGE_CARE_LOGS, nextLogs);

    const url = buildUberHospitalUrl(h);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <button
        type="button"
        onClick={locateAndOpen}
        className="ciq-btn-hospital-uber"
        aria-label="Nearest hospital fast Uber ride for chronic illness care"
      >
        <ActionIcon name="HOSPITAL" />
        <span>Nearest Hospital (Uber)</span>
      </button>

      {open && (
        <div
          className="ciq-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ciq-hosp-modal-title"
          onClick={() => setOpen(false)}
        >
          <div className="ciq-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ciq-header">
              <div className="ciq-header-row" style={{ alignItems: "center" }}>
                <div>
                  <div className="ciq-pills-row" style={{ marginBottom: 6 }}>
                    <span className="ciq-pill-gold">â˜… Chronic Care Fast Ride Handoff</span>
                    <span className="ciq-pill-glass">
                      {locating ? "Checking GPS..." : userCoords ? "GPS Ranked" : "Accra Care Hubs"}
                    </span>
                  </div>
                  <h2 id="ciq-hosp-modal-title" className="ciq-title" style={{ fontSize: 18 }}>
                    Nearest Hospital via Uber
                  </h2>
                </div>
                <button
                  type="button"
                  className="ciq-btn-gold"
                  onClick={() => setOpen(false)}
                  aria-label="Close hospital ride window"
                >
                  <ActionIcon name="CLOSE" />
                  <span>Close</span>
                </button>
              </div>
            </div>

            <div className="ciq-modal-scroll">
              <div className="ciq-dual-notice">
                <strong>ETA &amp; Emergency Note:</strong> Tap <strong>Fast Uber Handoff</strong> to open your Uber app pre-filled to the closest hospital. Driver arrival time depends on live traffic and nearby drivers (a 5-minute pickup cannot be guaranteed prior to dispatch). For life-threatening emergencies, call <strong>112</strong>.
              </div>

              <div className="ciq-field">
                <label htmlFor="ciq-care-condition" className="ciq-label">
                  Chronic Care / Symptom Tag (Saved Locally)
                </label>
                <input
                  id="ciq-care-condition"
                  type="text"
                  className="ciq-input"
                  value={conditionTag}
                  onChange={(e) => {
                    setConditionTag(e.target.value);
                    safeWriteStorage(STORAGE_CARE_TAG, e.target.value);
                  }}
                  placeholder="e.g. Asthma / Inhaler, Diabetes, Dialysis, Cardiac"
                />
              </div>

              {nearest && (
                <div className="ciq-hosp-box">
                  <div className="ciq-batch-top">
                    <span className="ciq-kicker" style={{ color: "#003399" }}>
                      Recommended Closest Hub {nearest.km !== null ? "(" + nearest.km + " km away)" : ""}
                    </span>
                    <span className="ciq-badge-locked">1-Tap Uber</span>
                  </div>
                  <div className="ciq-batch-title">{nearest.name}</div>
                  <p className="ciq-note">
                    {nearest.area} Â· {nearest.careNote}
                  </p>
                  <div className="ciq-action-row" style={{ marginTop: 10 }}>
                    <button
                      type="button"
                      className="ciq-btn-primary"
                      onClick={() => launchUberToHospital(nearest, userCoords)}
                    >
                      <ActionIcon name="HOSPITAL" />
                      <span>Fast Uber to {nearest.name}</span>
                    </button>
                    <a
                      href="tel:112"
                      className="ciq-btn-outline"
                    >
                      Call 112 Emergency
                    </a>
                  </div>
                </div>
              )}

              <div>
                <div className="ciq-kicker" style={{ color: "#003399" }}>
                  All Accra Hospital Targets (Sorted by Distance When GPS Active)
                </div>
                {rankedHospitals.map((h) => (
                  <div key={h.id} className="ciq-hosp-row">
                    <div>
                      <div className="ciq-brand-name">
                        {h.name} {h.km !== null ? "Â· " + h.km + " km" : ""}
                      </div>
                      <div className="ciq-brand-sub">
                        {h.area} â€” {h.careNote}
                      </div>
                    </div>
                    <div className="ciq-agenda-actions">
                      <button
                        type="button"
                        className="ciq-mini-btn-primary"
                        onClick={() => launchUberToHospital(h, userCoords)}
                      >
                        Uber Here
                      </button>
                      <a
                        href={
                          "https://www.google.com/maps/dir/?api=1&destination=" +
                          h.lat +
                          "," +
                          h.lng
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ciq-mini-btn"
                        style={{ textDecoration: "none", display: "inline-flex", alignItems: "center" }}
                      >
                        Maps
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              {logs.length > 0 && (
                <div className="ciq-sos-log-list">
                  <div className="ciq-kicker" style={{ color: "#003399" }}>
                    Local Care Trip Logs ({logs.length} saved on device)
                  </div>
                  {logs.slice(0, 3).map((item) => (
                    <div key={item.id} className="ciq-sos-log-item">
                      <div className="ciq-batch-top">
                        <span className="ciq-mono-id">{item.hospitalName}</span>
                        <span className="ciq-note">{item.timestampIso.slice(0, 19).replace("T", " ")}</span>
                      </div>
                      <div className="ciq-note" style={{ marginTop: 4 }}>
                        Tag: {item.conditionTag} Â· Origin: {item.originCoords}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}