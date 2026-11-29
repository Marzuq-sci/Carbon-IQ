import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const appDir = path.join(root, "src", "app");
const compDir = path.join(root, "src", "components");
fs.mkdirSync(compDir, { recursive: true });

const cssPath = path.join(appDir, "globals.css");
let css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, "utf8") : "";
const startMarker = "/* === CIQ_SOS_SHIELD_CSS_START === */";
const endMarker = "/* === CIQ_SOS_SHIELD_CSS_END === */";

const sosCss = `${startMarker}
.ciq-sos-fab {
  position: fixed;
  left: 16px;
  bottom: 18px;
  z-index: 950;
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 46px;
  padding: 10px 16px;
  border-radius: 999px;
  border: 2px solid #FFCC00;
  background: #991B1B;
  color: #FFFFFF;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.02em;
  box-shadow: 0 10px 24px rgba(127, 29, 29, 0.42);
  cursor: pointer;
}

.ciq-sos-fab:hover {
  background: #7F1D1D;
}

.ciq-sos-banner {
  background: linear-gradient(135deg, #7F1D1D 0%, #991B1B 65%, #001F5C 100%);
  border-bottom: 3px solid #FFCC00;
  padding: 18px 20px;
  color: #FFFFFF;
}

.ciq-sos-alert-box {
  background: #FEF2F2;
  border: 2px solid #991B1B;
  border-radius: 12px;
  padding: 14px 16px;
  color: #450A0A;
}

.ciq-sos-link-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 10px 16px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 800;
  text-decoration: none;
  cursor: pointer;
}

.ciq-sos-call-btn {
  background: #991B1B;
  color: #FFFFFF;
  border: 2px solid #FFCC00;
}

.ciq-sos-call-btn:hover {
  background: #7F1D1D;
}

.ciq-sos-sms-btn {
  background: #003399;
  color: #FFCC00;
  border: 2px solid #003399;
}

.ciq-sos-sms-btn:hover {
  background: #001F5C;
}

.ciq-sos-log-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
}

.ciq-sos-log-item {
  background: #F2F6FC;
  border: 1px solid #C9D8EE;
  border-radius: 12px;
  padding: 12px 14px;
}
${endMarker}
`;

if (css.includes(startMarker) && css.includes(endMarker)) {
  css = css.replace(
    new RegExp(
      `${startMarker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[\\s\\S]*?${endMarker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`
    ),
    sosCss
  );
} else {
  css = css + "\n\n" + sosCss;
}
fs.writeFileSync(cssPath, css, "utf8");

const sosTsx = `"use client";

import React, { useEffect, useState } from "react";
import {
  REGISTRY_CUTOFF_LIMIT,
  computeRegistrySha256,
  deduplicateHausdorff,
  safeReadStorage,
  safeWriteStorage,
} from "@/lib/registryGuard";

interface TrustedContact {
  name: string;
  phone: string;
}

interface SosSnapshot {
  id: string;
  eventUuid: string;
  sha256: string;
  capturedAtIso: string;
  provider: string;
  coordsText: string;
  mapsLink: string;
  note: string;
}

const STORAGE_SOS_LOGS = "carboniq_sos_snapshots_v1";
const STORAGE_TRUSTED_CONTACT = "carboniq_trusted_contact_v1";

function makeUuid(): string {
  if (typeof window !== "undefined" && window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return \`ciq-sos-\${Date.now().toString(16)}-\${Math.random().toString(16).slice(2, 8)}\`;
}

function readCurrentCoords(): Promise<{ lat: number; lng: number } | null> {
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

export default function RideSafetyShield() {
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [provider, setProvider] = useState<string>("Yango / Bolt Ride");
  const [emergencyNumber, setEmergencyNumber] = useState<string>("112");
  const [contact, setContact] = useState<TrustedContact>({ name: "", phone: "" });
  const [snapshots, setSnapshots] = useState<SosSnapshot[]>([]);
  const [latest, setLatest] = useState<SosSnapshot | null>(null);
  const [triggering, setTriggering] = useState<boolean>(false);
  const [showFullScreenHelp, setShowFullScreenHelp] = useState<boolean>(false);

  useEffect(() => {
    const savedLogs = safeReadStorage<SosSnapshot[]>(STORAGE_SOS_LOGS, [], Array.isArray);
    const deduped = deduplicateHausdorff(savedLogs, REGISTRY_CUTOFF_LIMIT);
    setSnapshots(deduped);
    if (deduped.length > 0) setLatest(deduped[0]);

    const savedContact = safeReadStorage<TrustedContact>(STORAGE_TRUSTED_CONTACT, { name: "", phone: "" });
    if (savedContact && typeof savedContact.phone === "string") {
      setContact({
        name: typeof savedContact.name === "string" ? savedContact.name : "",
        phone: savedContact.phone,
      });
    }
  }, []);

  useEffect(() => {
    if (!modalOpen && !showFullScreenHelp) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowFullScreenHelp(false);
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, showFullScreenHelp]);

  const saveContact = (next: TrustedContact) => {
    setContact(next);
    safeWriteStorage(STORAGE_TRUSTED_CONTACT, next);
  };

  const triggerOneTapSave = async () => {
    setTriggering(true);
    setModalOpen(true);

    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate([200, 80, 200, 80, 200]);
      } catch {
        // Ignore vibration restrictions
      }
    }

    const coords = await readCurrentCoords();
    const capturedAtIso = new Date().toISOString();
    const eventUuid = makeUuid();
    const coordsText = coords
      ? \`\${coords.lat.toFixed(5)}, \${coords.lng.toFixed(5)}\`
      : "GPS unavailable / offline";
    const mapsLink = coords
      ? \`https://www.google.com/maps/search/?api=1&query=\${coords.lat.toFixed(5)},\${coords.lng.toFixed(5)}\`
      : "https://www.google.com/maps";

    const canonical = JSON.stringify({
      eventUuid,
      capturedAtIso,
      provider,
      coordsText,
      mapsLink,
    });
    const sha256 = await computeRegistrySha256(canonical);

    const snap: SosSnapshot = {
      id: \`sos-\${Date.now()}\`,
      eventUuid,
      sha256,
      capturedAtIso,
      provider,
      coordsText,
      mapsLink,
      note: "Local safety snapshot saved on device (works offline).",
    };

    const nextLogs = deduplicateHausdorff([snap, ...snapshots], REGISTRY_CUTOFF_LIMIT);
    setSnapshots(nextLogs);
    setLatest(snap);
    safeWriteStorage(STORAGE_SOS_LOGS, nextLogs);
    setTriggering(false);
  };

  const cleanPhone = emergencyNumber.replace(/[^0-9+]/g, "") || "112";
  const cleanTrustedPhone = contact.phone.replace(/[^0-9+]/g, "");
  const smsBody = latest
    ? \`CARBONIQ SAFETY ALERT: Feeling unsafe during \${latest.provider} trip at \${latest.capturedAtIso}. GPS: \${latest.coordsText}. Map: \${latest.mapsLink} (ID: \${latest.eventUuid.slice(0, 8)})\`
    : \`CARBONIQ SAFETY ALERT: I need help during a \${provider} ride.\`;

  const smsHref = cleanTrustedPhone
    ? \`sms:\${encodeURIComponent(cleanTrustedPhone)}?body=\${encodeURIComponent(smsBody)}\`
    : \`sms:?body=\${encodeURIComponent(smsBody)}\`;

  const downloadSosBundle = (snap: SosSnapshot) => {
    const payload = {
      schema: "carboniq.ride_safety_snapshot.v1",
      ...snap,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = \`carboniq-sos-\${snap.capturedAtIso.slice(0, 19).replace(/:/g, "-")}.json\`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <>
      <button
        type="button"
        onClick={triggerOneTapSave}
        className="ciq-sos-fab"
        aria-label="One-tap safety save and emergency options for ride-hail trips"
      >
        <span style={{ color: "#FFCC00" }} aria-hidden="true">!</span>
        <span>SOS Save Me</span>
      </button>

      {modalOpen && (
        <div
          className="ciq-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ciq-sos-modal-title"
          onClick={() => setModalOpen(false)}
        >
          <div className="ciq-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ciq-sos-banner">
              <div className="ciq-header-row" style={{ alignItems: "center" }}>
                <div>
                  <div className="ciq-pills-row" style={{ marginBottom: 6 }}>
                    <span className="ciq-pill-gold">★ 1-Tap Ride Safety &amp; Evidence Shield</span>
                    <span className="ciq-pill-glass">
                      {triggering ? "Capturing GPS..." : "Snapshot Saved Locally"}
                    </span>
                  </div>
                  <h2 id="ciq-sos-modal-title" className="ciq-title" style={{ fontSize: 18 }}>
                    Ride Safety Actions &amp; Instant Location Log
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="ciq-btn-gold"
                  aria-label="Close safety window"
                >
                  Close ✕
                </button>
              </div>
            </div>

            <div className="ciq-modal-scroll">
              <div className="ciq-sos-alert-box">
                <div className="ciq-kicker" style={{ color: "#991B1B" }}>
                  {latest ? \`Saved Snapshot · \${latest.capturedAtIso}\` : "Capturing Location Snapshot"}
                </div>
                <div className="ciq-batch-title" style={{ color: "#450A0A" }}>
                  Provider: {latest ? latest.provider : provider} · GPS: {latest ? latest.coordsText : "Checking..."}
                </div>
                <p className="ciq-note" style={{ color: "#450A0A", marginTop: 4 }}>
                  Stored on-device with SHA-256 integrity hash even if mobile data drops. If you are in immediate danger, call emergency services and exit at a safe, lit public spot.
                </p>
              </div>

              <div className="ciq-action-row" style={{ marginTop: 4 }}>
                <a
                  href={\`tel:\${encodeURIComponent(cleanPhone)}\`}
                  className="ciq-sos-link-btn ciq-sos-call-btn"
                  style={{ flex: "1 1 170px" }}
                >
                  Call Emergency ({cleanPhone}) ↗
                </a>
                <a
                  href={smsHref}
                  className="ciq-sos-link-btn ciq-sos-sms-btn"
                  style={{ flex: "1 1 190px" }}
                >
                  Send GPS Alert SMS ↗
                </a>
                <button
                  type="button"
                  className="ciq-btn-primary"
                  style={{ width: "auto", flex: "1 1 170px" }}
                  onClick={() => setShowFullScreenHelp(true)}
                >
                  Show Help / Stop Card
                </button>
              </div>

              <div className="ciq-form-grid" style={{ marginTop: 12 }}>
                <div className="ciq-field">
                  <label htmlFor="ciq-sos-provider" className="ciq-label">Ride Service</label>
                  <select
                    id="ciq-sos-provider"
                    className="ciq-select"
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                  >
                    <option value="Yango Ride">Yango</option>
                    <option value="Bolt Ride">Bolt</option>
                    <option value="Uber Ride">Uber</option>
                    <option value="Other Transit">Other Transit</option>
                  </select>
                </div>
                <div className="ciq-field">
                  <label htmlFor="ciq-sos-emg-num" className="ciq-label">Emergency Number</label>
                  <input
                    id="ciq-sos-emg-num"
                    type="tel"
                    className="ciq-input"
                    value={emergencyNumber}
                    onChange={(e) => setEmergencyNumber(e.target.value)}
                    placeholder="112"
                  />
                </div>
                <div className="ciq-field">
                  <label htmlFor="ciq-sos-trusted" className="ciq-label">Trusted Contact Phone (SMS)</label>
                  <input
                    id="ciq-sos-trusted"
                    type="tel"
                    className="ciq-input"
                    value={contact.phone}
                    onChange={(e) => saveContact({ ...contact, phone: e.target.value })}
                    placeholder="+233..."
                  />
                </div>
              </div>

              {latest && (
                <div className="ciq-action-row" style={{ marginTop: 2 }}>
                  <a
                    href={latest.mapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ciq-btn-outline"
                    style={{ flex: "1 1 180px" }}
                  >
                    Open GPS Pin in Maps ↗
                  </a>
                  <button
                    type="button"
                    className="ciq-btn-outline"
                    style={{ flex: "1 1 180px" }}
                    onClick={() => downloadSosBundle(latest)}
                  >
                    Export Snapshot JSON
                  </button>
                </div>
              )}

              {snapshots.length > 0 && (
                <div className="ciq-sos-log-list">
                  <div className="ciq-kicker" style={{ color: "#003399" }}>
                    Saved Safety Snapshots ({snapshots.length} on device)
                  </div>
                  {snapshots.slice(0, 4).map((s) => (
                    <div key={s.id} className="ciq-sos-log-item">
                      <div className="ciq-batch-top">
                        <span className="ciq-mono-id">{s.provider} · {s.coordsText}</span>
                        <span className="ciq-note">{s.capturedAtIso.slice(0, 19).replace("T", " ")}</span>
                      </div>
                      <div className="ciq-note" style={{ marginTop: 4, fontFamily: "monospace" }}>
                        SHA-256: {s.sha256.slice(0, 24)}...
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showFullScreenHelp && (
        <div
          className="ciq-modal-backdrop"
          style={{ zIndex: 1100 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="ciq-sos-help-title"
          onClick={() => setShowFullScreenHelp(false)}
        >
          <div className="ciq-modal" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
            <div className="ciq-cue-fullscreen" style={{ borderColor: "#FFCC00" }}>
              <div className="ciq-pill-gold">★ CARBONIQ RIDER SAFETY CARD</div>
              <h2 id="ciq-sos-help-title" className="ciq-cue-text">
                PLEASE STOP AT A SAFE, WELL-LIT PUBLIC PLACE NOW
              </h2>
              <p className="ciq-cue-sub">
                Trip location and timestamp are logged. Contacting emergency / trusted contact.
              </p>
              <div style={{ marginTop: 22, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10 }}>
                <a
                  href={\`tel:\${encodeURIComponent(cleanPhone)}\`}
                  className="ciq-sos-link-btn ciq-sos-call-btn"
                >
                  Call {cleanPhone} ↗
                </a>
                <button
                  type="button"
                  className="ciq-btn-gold"
                  onClick={() => setShowFullScreenHelp(false)}
                >
                  Close Card ✕
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
`;

fs.writeFileSync(path.join(compDir, "RideSafetyShield.tsx"), sosTsx, "utf8");

const layoutPath = path.join(appDir, "layout.tsx");
if (fs.existsSync(layoutPath)) {
  let layout = fs.readFileSync(layoutPath, "utf8");
  if (!layout.includes("RideSafetyShield")) {
    const importLines = [...layout.matchAll(/^import .*;?\r?\n/gm)];
    const importStmt = 'import RideSafetyShield from "@/components/RideSafetyShield";\n';
    if (importLines.length > 0) {
      const last = importLines[importLines.length - 1];
      const idx = last.index + last[0].length;
      layout = layout.slice(0, idx) + importStmt + layout.slice(idx);
    } else {
      layout = importStmt + layout;
    }

    const hasBoundary = layout.includes("RegistryFaultBoundary");
    const mountTag = hasBoundary
      ? '<RegistryFaultBoundary moduleName="Ride Safety Shield" storageKeysToClear={["carboniq_sos_snapshots_v1", "carboniq_trusted_contact_v1"]}><RideSafetyShield /></RegistryFaultBoundary>'
      : "<RideSafetyShield />";

    if (layout.includes("</body>")) {
      layout = layout.replace("</body>", \`        \${mountTag}\\n      </body>\`);
    }

    fs.writeFileSync(layoutPath, layout, "utf8");
  }
}