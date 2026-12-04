"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  REGISTRY_CUTOFF_LIMIT,
  computeRegistrySha256,
  deduplicateHausdorff,
  safeReadStorage,
  safeWriteStorage,
} from "@/lib/registryGuard";

type EmergencyRegion = "ALL" | "GHANA" | "EU_SCHENGEN" | "UK" | "GLOBAL";
type EmergencyCategory = "ALL" | "URGENT" | "SAFETY_CRIME" | "MENTAL_CRISIS" | "UTILITIES_CYBER";

interface EmergencyLine {
  id: string;
  region: Exclude<EmergencyRegion, "ALL">;
  category: Exclude<EmergencyCategory, "ALL">;
  service: string;
  number: string;
  channel: "CALL" | "SMS";
  availability: string;
  description: string;
}

interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isPrimary?: boolean;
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
const STORAGE_LEGACY_CONTACT = "carboniq_trusted_contact_v1";
const STORAGE_CONTACTS_V2 = "carboniq_emergency_contacts_v2";
const STORAGE_ACTIVE_REGION = "ciq_onboarding_region_v2";

const EMERGENCY_DIRECTORY: EmergencyLine[] = [
  // GHANA
  {
    id: "gh-112",
    region: "GHANA",
    category: "URGENT",
    service: "Ghana National Unified Emergency (SOS)",
    number: "112",
    channel: "CALL",
    availability: "24/7 Toll-Free (All Networks)",
    description: "General emergency dispatch (Police, Fire, Ambulance, Disasters). Note: 999 is not operational in Ghana; dial 112.",
  },
  {
    id: "gh-191",
    region: "GHANA",
    category: "URGENT",
    service: "Ghana Police Service (Emergency)",
    number: "191",
    channel: "CALL",
    availability: "24/7 Toll-Free (All Networks)",
    description: "Crime in progress, immediate threat to life, ride-hail danger, or urgent police assistance.",
  },
  {
    id: "gh-18555",
    region: "GHANA",
    category: "URGENT",
    service: "Ghana Police Helpline (MTN & Telecel)",
    number: "18555",
    channel: "CALL",
    availability: "24/7 Toll-Free (MTN / Telecel)",
    description: "Direct toll-free Ghana Police emergency and reporting line on MTN and Telecel.",
  },
  {
    id: "gh-193",
    region: "GHANA",
    category: "URGENT",
    service: "Ghana National Ambulance Service",
    number: "193",
    channel: "CALL",
    availability: "24/7 Toll-Free",
    description: "Medical emergencies, severe injuries, chronic illness crises, and casualty transport.",
  },
  {
    id: "gh-192",
    region: "GHANA",
    category: "URGENT",
    service: "Ghana National Fire Service",
    number: "192",
    channel: "CALL",
    availability: "24/7 Toll-Free",
    description: "Fire outbreaks, vehicle collisions, entrapment rescue, and extrication.",
  },
  {
    id: "gh-dovvsu",
    region: "GHANA",
    category: "SAFETY_CRIME",
    service: "DOVVSU — Domestic Violence & Victim Support",
    number: "0551000900",
    channel: "CALL",
    availability: "Ghana Police DOVVSU",
    description: "National helpline for domestic violence, abuse of women or children, and sexual offences.",
  },
  {
    id: "gh-yonkodo",
    region: "GHANA",
    category: "MENTAL_CRISIS",
    service: "Yonkodo Foundation Mental Health & Crisis Line",
    number: "0558288288",
    channel: "CALL",
    availability: "Free Call (English & Twi)",
    description: "Confidential emotional distress, anxiety, and suicide crisis support across Ghana.",
  },
  {
    id: "gh-csa",
    region: "GHANA",
    category: "UTILITIES_CYBER",
    service: "Cyber Security Authority (CERT-GH / MoMo Scams)",
    number: "292",
    channel: "CALL",
    availability: "24/7 Call or SMS",
    description: "Report Mobile Money fraud, hacked accounts, online scams, and sextortion.",
  },
  {
    id: "gh-nadmo",
    region: "GHANA",
    category: "UTILITIES_CYBER",
    service: "NADMO — Floods & Disaster Response",
    number: "0299350030",
    channel: "CALL",
    availability: "National Disaster Management",
    description: "Flooding, structural collapses, and humanitarian disaster emergencies (alt: 0302 964 884).",
  },
  {
    id: "gh-eoco",
    region: "GHANA",
    category: "SAFETY_CRIME",
    service: "EOCO — Organised Crime & Trafficking",
    number: "0800911911",
    channel: "CALL",
    availability: "24/7 Hotline",
    description: "Report human trafficking, organised financial crime, and severe fraud.",
  },
  {
    id: "gh-nacoc",
    region: "GHANA",
    category: "SAFETY_CRIME",
    service: "NACOC — Confidential Drug Control Hotline",
    number: "0800307307",
    channel: "CALL",
    availability: "Toll-Free Confidential",
    description: "Confidential reporting of suspected narcotics trafficking or drug activity.",
  },

  // EU & SCHENGEN ZONE
  {
    id: "eu-112",
    region: "EU_SCHENGEN",
    category: "URGENT",
    service: "Pan-European & Schengen Emergency (Police/Fire/Medical)",
    number: "112",
    channel: "CALL",
    availability: "24/7 Free Across All EU & Schengen States",
    description: "Single European emergency number working free from landlines and locked mobile phones.",
  },
  {
    id: "eu-116117",
    region: "EU_SCHENGEN",
    category: "URGENT",
    service: "EU Non-Emergency Medical On-Call Service",
    number: "116117",
    channel: "CALL",
    availability: "Participating EU States (e.g., Global Corridor, Germany)",
    description: "Urgent but non-life-threatening medical guidance outside standard clinic hours.",
  },
  {
    id: "eu-116006",
    region: "EU_SCHENGEN",
    category: "SAFETY_CRIME",
    service: "EU Helpline for Victims of Crime",
    number: "116006",
    channel: "CALL",
    availability: "EU Harmonised Service",
    description: "Emotional support, rights information, and local referral for victims of crime.",
  },
  {
    id: "eu-116016",
    region: "EU_SCHENGEN",
    category: "SAFETY_CRIME",
    service: "EU Helpline for Violence Against Women",
    number: "116016",
    channel: "CALL",
    availability: "EU Harmonised Service",
    description: "Confidential advice and support for women experiencing violence (Italy uses 1522).",
  },
  {
    id: "eu-116000",
    region: "EU_SCHENGEN",
    category: "SAFETY_CRIME",
    service: "Missing Children Europe Hotline",
    number: "116000",
    channel: "CALL",
    availability: "24/7 Free (27 European Countries)",
    description: "Immediate missing-child reporting, family guidance, and police coordination.",
  },
  {
    id: "eu-116111",
    region: "EU_SCHENGEN",
    category: "MENTAL_CRISIS",
    service: "European Child Helpline",
    number: "116111",
    channel: "CALL",
    availability: "Free EU Harmonised",
    description: "Care, protection, and confidential listening support for children and young people.",
  },
  {
    id: "eu-116123",
    region: "EU_SCHENGEN",
    category: "MENTAL_CRISIS",
    service: "EU Emotional Support & Crisis Helpline",
    number: "116123",
    channel: "CALL",
    availability: "Free EU Harmonised",
    description: "Confidential, non-judgmental listening during psychological or suicide crisis.",
  },

  // UNITED KINGDOM
  {
    id: "uk-999",
    region: "UK",
    category: "URGENT",
    service: "UK Emergency Services (Police, Ambulance, Fire, Coastguard)",
    number: "999",
    channel: "CALL",
    availability: "24/7 Free (Supports Silent Solution: Press 55)",
    description: "Primary UK life-threatening emergency number. Works from locked phones; press 55 on mobile if unsafe to speak.",
  },
  {
    id: "uk-112",
    region: "UK",
    category: "URGENT",
    service: "UK / EU Mobile Emergency Equivalent",
    number: "112",
    channel: "CALL",
    availability: "24/7 Free",
    description: "Routes directly to the same UK 999 Police, Fire, Ambulance, and Coastguard dispatch.",
  },
  {
    id: "uk-111",
    region: "UK",
    category: "URGENT",
    service: "NHS 111 — Urgent Non-Emergency Medical",
    number: "111",
    channel: "CALL",
    availability: "24/7 Free",
    description: "Medical advice for urgent illnesses or minor injuries when life is not immediately threatened.",
  },
  {
    id: "uk-101",
    region: "UK",
    category: "SAFETY_CRIME",
    service: "UK Police Non-Emergency Reporting",
    number: "101",
    channel: "CALL",
    availability: "24/7 Nationwide",
    description: "Report non-urgent crimes, stolen property, or general police enquiries.",
  },
  {
    id: "uk-refuge",
    region: "UK",
    category: "SAFETY_CRIME",
    service: "UK National Domestic Abuse Helpline (Refuge)",
    number: "08082000247",
    channel: "CALL",
    availability: "24/7 Freephone",
    description: "Confidential support and safety planning for anyone experiencing domestic abuse.",
  },
  {
    id: "uk-samaritans",
    region: "UK",
    category: "MENTAL_CRISIS",
    service: "Samaritans Emotional & Suicide Crisis Line",
    number: "116123",
    channel: "CALL",
    availability: "24/7 Freephone",
    description: "Confidential 24/7 emotional support anywhere in the UK.",
  },
  {
    id: "uk-shout",
    region: "UK",
    category: "MENTAL_CRISIS",
    service: "Shout 85258 — Free 24/7 Crisis Text Line",
    number: "85258",
    channel: "SMS",
    availability: "24/7 Free SMS",
    description: "Silent text-message crisis support across major UK mobile networks.",
  },
  {
    id: "uk-105",
    region: "UK",
    category: "UTILITIES_CYBER",
    service: "UK Power Cut Emergency Line",
    number: "105",
    channel: "CALL",
    availability: "24/7 Free",
    description: "Report power outages or damaged electricity cables anywhere in the UK.",
  },
  {
    id: "uk-gas",
    region: "UK",
    category: "UTILITIES_CYBER",
    service: "UK National Gas Emergency Service",
    number: "0800111999",
    channel: "CALL",
    availability: "24/7 Freephone",
    description: "Call immediately if you smell gas or suspect a gas leak.",
  },

  // GLOBAL TRAVELER STANDARD
  {
    id: "gl-112",
    region: "GLOBAL",
    category: "URGENT",
    service: "International GSM Mobile Emergency Standard",
    number: "112",
    channel: "CALL",
    availability: "Worldwide GSM Standard",
    description: "Automatically routes to local emergency dispatch on most GSM mobile networks worldwide.",
  },
  {
    id: "gl-911",
    region: "GLOBAL",
    category: "URGENT",
    service: "North America Emergency (US & Canada)",
    number: "911",
    channel: "CALL",
    availability: "24/7",
    description: "Police, Fire, and Ambulance dispatch across the United States and Canada.",
  },
];

function makeUuid(): string {
  if (typeof window !== "undefined" && window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `ciq-sos-${Date.now().toString(16)}-${Math.random().toString(16).slice(2, 8)}`;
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

function mapNavbarRegionToSos(raw: string | null): EmergencyRegion {
  if (raw === "GHANA") return "GHANA";
  if (raw === "UK") return "UK";
  if (raw === "SCHENGEN" || raw === "EU_SINGLE_MARKET") return "EU_SCHENGEN";
  return "ALL";
}

function defaultEmergencyNumberFor(region: EmergencyRegion): string {
  if (region === "UK") return "999";
  return "112";
}

export default function RideSafetyShield() {
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [provider, setProvider] = useState<string>("Yango / Bolt / Uber Ride");
  const [emergencyNumber, setEmergencyNumber] = useState<string>("112");
  const [activeRegion, setActiveRegion] = useState<EmergencyRegion>("ALL");
  const [activeCategory, setActiveCategory] = useState<EmergencyCategory>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [newName, setNewName] = useState<string>("");
  const [newPhone, setNewPhone] = useState<string>("");
  const [newRelation, setNewRelation] = useState<string>("Family");
  const [contactMsg, setContactMsg] = useState<string>("");

  const [snapshots, setSnapshots] = useState<SosSnapshot[]>([]);
  const [latest, setLatest] = useState<SosSnapshot | null>(null);
  const [triggering, setTriggering] = useState<boolean>(false);
  const [showFullScreenHelp, setShowFullScreenHelp] = useState<boolean>(false);

  useEffect(() => {
    const savedLogs = safeReadStorage<SosSnapshot[]>(STORAGE_SOS_LOGS, [], Array.isArray);
    const deduped = deduplicateHausdorff(savedLogs, REGISTRY_CUTOFF_LIMIT);
    setSnapshots(deduped);
    if (deduped.length > 0) setLatest(deduped[0]);

    // Load v2 contacts or migrate legacy single trusted contact seamlessly
    const savedV2 = safeReadStorage<EmergencyContact[]>(STORAGE_CONTACTS_V2, [], Array.isArray);
    if (savedV2.length > 0) {
      setContacts(savedV2);
    } else {
      const legacy = safeReadStorage<{ name?: string; phone?: string }>(STORAGE_LEGACY_CONTACT, {});
      if (legacy && typeof legacy.phone === "string" && legacy.phone.trim()) {
        const migrated: EmergencyContact[] = [
          {
            id: "legacy-1",
            name: (legacy.name || "Trusted Contact").trim(),
            phone: legacy.phone.trim(),
            relationship: "Primary",
            isPrimary: true,
          },
        ];
        setContacts(migrated);
        safeWriteStorage(STORAGE_CONTACTS_V2, migrated);
      }
    }

    try {
      const navRegion = window.localStorage.getItem(STORAGE_ACTIVE_REGION);
      const mapped = mapNavbarRegionToSos(navRegion);
      if (mapped !== "ALL") {
        setActiveRegion(mapped);
        setEmergencyNumber(defaultEmergencyNumberFor(mapped));
      }
    } catch {
      // Ignore storage lock
    }

    const onRegionChange = (ev: Event) => {
      const custom = ev as CustomEvent<{ region?: string }>;
      const mapped = mapNavbarRegionToSos(custom?.detail?.region || null);
      if (mapped !== "ALL") {
        setActiveRegion(mapped);
        setEmergencyNumber(defaultEmergencyNumberFor(mapped));
      }
    };
    window.addEventListener("ciq-region-change", onRegionChange);
    return () => window.removeEventListener("ciq-region-change", onRegionChange);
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

  const persistContacts = (next: EmergencyContact[]) => {
    const normalized = next.slice(0, 10);
    if (normalized.length > 0 && !normalized.some((c) => c.isPrimary)) {
      normalized[0] = { ...normalized[0], isPrimary: true };
    }
    setContacts(normalized);
    safeWriteStorage(STORAGE_CONTACTS_V2, normalized);
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    setContactMsg("");
    const cleanNum = newPhone.trim();
    const cleanLabel = newName.trim();
    if (!cleanLabel) {
      setContactMsg("Enter a name for your emergency contact.");
      return;
    }
    if (cleanNum.replace(/[^0-9+]/g, "").length < 7) {
      setContactMsg("Enter a valid phone number (include country code like +233 or +44 if traveling).");
      return;
    }
    const created: EmergencyContact = {
      id: `emg-c-${Date.now()}`,
      name: cleanLabel,
      phone: cleanNum,
      relationship: newRelation,
      isPrimary: contacts.length === 0,
    };
    persistContacts([...contacts, created]);
    setNewName("");
    setNewPhone("");
    setContactMsg(`Saved ${created.name} privately on this device.`);
  };

  const handleSetPrimaryContact = (id: string) => {
    persistContacts(contacts.map((c) => ({ ...c, isPrimary: c.id === id })));
  };

  const handleRemoveContact = (id: string) => {
    persistContacts(contacts.filter((c) => c.id !== id));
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
      ? `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`
      : "GPS unavailable / offline";
    const mapsLink = coords
      ? `https://www.google.com/maps/search/?api=1&query=${coords.lat.toFixed(5)},${coords.lng.toFixed(5)}`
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
      id: `sos-${Date.now()}`,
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

  const filteredDirectory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EMERGENCY_DIRECTORY.filter((item) => {
      if (activeRegion !== "ALL" && item.region !== activeRegion && item.region !== "GLOBAL") {
        return false;
      }
      if (activeCategory !== "ALL" && item.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.service.toLowerCase().includes(q) ||
        item.number.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [activeRegion, activeCategory, searchQuery]);

  const primaryContact = contacts.find((c) => c.isPrimary) || contacts[0] || null;
  const cleanPhone = emergencyNumber.replace(/[^0-9+]/g, "") || "112";

  const smsBody = latest
    ? `CARBONIQ SAFETY ALERT: I need help (${latest.provider}) at ${latest.capturedAtIso}. GPS: ${latest.coordsText}. Map: ${latest.mapsLink} (ID: ${latest.eventUuid.slice(0, 8)})`
    : `CARBONIQ SAFETY ALERT: I need urgent assistance (${provider}).`;

  const buildSmsHref = (phoneStr?: string) => {
    const cleaned = (phoneStr || "").replace(/[^0-9+]/g, "");
    return cleaned
      ? `sms:${encodeURIComponent(cleaned)}?body=${encodeURIComponent(smsBody)}`
      : `sms:?body=${encodeURIComponent(smsBody)}`;
  };

  const downloadSosBundle = (snap: SosSnapshot) => {
    const payload = {
      schema: "carboniq.ride_safety_snapshot.v2",
      ...snap,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `carboniq-sos-${snap.capturedAtIso.slice(0, 19).replace(/:/g, "-")}.json`;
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
        aria-label="One-tap SOS emergency numbers, contacts, and ride safety shield"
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
          <div
            className="ciq-modal"
            style={{ maxWidth: 880 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ciq-sos-banner">
              <div className="ciq-header-row" style={{ alignItems: "center" }}>
                <div>
                  <div className="ciq-pills-row" style={{ marginBottom: 6 }}>
                    <span className="ciq-pill-gold">★ 1-Tap SOS · Emergency Directory &amp; Contacts</span>
                    <span className="ciq-pill-glass">
                      {triggering ? "Capturing GPS..." : "Offline Snapshot Saved"}
                    </span>
                  </div>
                  <h2 id="ciq-sos-modal-title" className="ciq-title" style={{ fontSize: 18 }}>
                    Emergency Numbers Directory, Personal Contacts &amp; GPS Shield
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="ciq-btn-gold"
                  aria-label="Close SOS safety window"
                >
                  Close ✕
                </button>
              </div>
            </div>

            <div className="ciq-modal-scroll" style={{ maxHeight: "78vh", overflowY: "auto" }}>
              {/* Instant Location Snapshot & Top Actions */}
              <div className="ciq-sos-alert-box">
                <div className="ciq-kicker" style={{ color: "#991B1B" }}>
                  {latest ? `Saved Offline Snapshot · ${latest.capturedAtIso}` : "Capturing Location Snapshot"}
                </div>
                <div className="ciq-batch-title" style={{ color: "#450A0A" }}>
                  Context: {latest ? latest.provider : provider} · GPS: {latest ? latest.coordsText : "Checking..."}
                </div>
                <p className="ciq-note" style={{ color: "#450A0A", marginTop: 4 }}>
                  Tapping Call or SMS opens your phone&apos;s native dialer or messaging app directly
                  (static web apps cannot silently dial in the background). Always confirm the call
                  or exit at a safe, well-lit public place if in immediate danger.
                </p>
              </div>

              <div className="ciq-action-row" style={{ marginTop: 8 }}>
                <a
                  href={`tel:${encodeURIComponent(cleanPhone)}`}
                  className="ciq-sos-link-btn ciq-sos-call-btn"
                  style={{ flex: "1 1 175px" }}
                >
                  Call Emergency ({cleanPhone}) ↗
                </a>
                <a
                  href={buildSmsHref(primaryContact?.phone)}
                  className="ciq-sos-link-btn ciq-sos-sms-btn"
                  style={{ flex: "1 1 200px" }}
                >
                  {primaryContact
                    ? `GPS SMS -> ${primaryContact.name} ↗`
                    : "Send GPS Alert SMS ↗"}
                </a>
                <button
                  type="button"
                  className="ciq-btn-primary"
                  style={{ width: "auto", flex: "1 1 165px" }}
                  onClick={() => setShowFullScreenHelp(true)}
                >
                  Show Help / Stop Card
                </button>
              </div>

              {/* Trip / Active Quick-Dial Controls */}
              <div className="ciq-form-grid" style={{ marginTop: 12 }}>
                <div className="ciq-field">
                  <label htmlFor="ciq-sos-provider" className="ciq-label">Current Ride / Situation</label>
                  <select
                    id="ciq-sos-provider"
                    className="ciq-select"
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                  >
                    <option value="Yango Ride">Yango Ride</option>
                    <option value="Bolt Ride">Bolt Ride</option>
                    <option value="Uber Ride">Uber Ride</option>
                    <option value="Rail / Public Transit">Rail / Public Transit</option>
                    <option value="Medical / Urgent Assistance">Medical / Urgent Assistance</option>
                  </select>
                </div>
                <div className="ciq-field">
                  <label htmlFor="ciq-sos-emg-num" className="ciq-label">Pinned Top SOS Dial Number</label>
                  <input
                    id="ciq-sos-emg-num"
                    type="tel"
                    className="ciq-input"
                    value={emergencyNumber}
                    onChange={(e) => setEmergencyNumber(e.target.value)}
                    placeholder="112 or 999"
                  />
                </div>
              </div>

              {/* PERSONAL EMERGENCY CONTACTS MANAGER */}
              <div className="ciq-reg-subbox" style={{ marginTop: 14 }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <div>
                    <div className="ciq-kicker" style={{ color: "#003399" }}>
                      ★ My Personal Emergency Contacts (Private On-Device · Up to 10)
                    </div>
                    <p className="ciq-note" style={{ marginTop: 3 }}>
                      Saved locally in your device storage only—never uploaded to a server. Tap Call
                      or GPS SMS for any contact immediately.
                    </p>
                  </div>
                  <span className="ciq-badge-locked">{contacts.length} Saved</span>
                </div>

                <form
                  onSubmit={handleAddContact}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                    gap: 8,
                    marginTop: 10,
                  }}
                >
                  <input
                    aria-label="Emergency contact name"
                    type="text"
                    className="ciq-input"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Name (e.g. Ama / Dr. Mensah)"
                  />
                  <input
                    aria-label="Emergency contact phone number"
                    type="tel"
                    className="ciq-input"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+233... or +44..."
                  />
                  <select
                    aria-label="Contact relationship"
                    className="ciq-select"
                    value={newRelation}
                    onChange={(e) => setNewRelation(e.target.value)}
                  >
                    <option value="Family">Family</option>
                    <option value="Partner">Partner</option>
                    <option value="Doctor / Caregiver">Doctor / Caregiver</option>
                    <option value="Friend">Friend</option>
                    <option value="Work / Fleet">Work / Fleet</option>
                  </select>
                  <button type="submit" className="ciq-btn-primary">
                    <span>+ Save Contact</span>
                  </button>
                </form>

                {contactMsg && (
                  <p className="ciq-note" style={{ marginTop: 6, fontWeight: 700 }}>
                    {contactMsg}
                  </p>
                )}

                {contacts.length > 0 ? (
                  <div className="ciq-sos-log-list" style={{ marginTop: 10 }}>
                    {contacts.map((c) => {
                      const telNum = c.phone.replace(/[^0-9+]/g, "");
                      return (
                        <div
                          key={c.id}
                          className="ciq-sos-log-item"
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 8,
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 800, fontSize: "0.86rem" }}>
                              {c.name}{" "}
                              <span className="ciq-note" style={{ fontWeight: 600 }}>
                                ({c.relationship})
                              </span>{" "}
                              {c.isPrimary && <span className="ciq-badge-locked">PRIMARY</span>}
                            </div>
                            <div className="ciq-mono-id" style={{ fontSize: "0.8rem", marginTop: 2 }}>
                              {c.phone}
                            </div>
                          </div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                            <a
                              href={`tel:${encodeURIComponent(telNum)}`}
                              className="ciq-sos-link-btn ciq-sos-call-btn"
                              style={{ minHeight: 34, padding: "6px 10px", fontSize: 12 }}
                            >
                              Call ↗
                            </a>
                            <a
                              href={buildSmsHref(c.phone)}
                              className="ciq-sos-link-btn ciq-sos-sms-btn"
                              style={{ minHeight: 34, padding: "6px 10px", fontSize: 12 }}
                            >
                              GPS SMS ↗
                            </a>
                            {!c.isPrimary && (
                              <button
                                type="button"
                                className="ciq-btn-outline"
                                style={{ minHeight: 34, padding: "4px 8px", fontSize: 11 }}
                                onClick={() => handleSetPrimaryContact(c.id)}
                              >
                                Set Primary
                              </button>
                            )}
                            <button
                              type="button"
                              className="ciq-btn-outline"
                              style={{ minHeight: 34, padding: "4px 8px", fontSize: 11 }}
                              onClick={() => handleRemoveContact(c.id)}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="ciq-note" style={{ marginTop: 8 }}>
                    No personal emergency contacts saved yet. Add at least one trusted contact above
                    for 1-tap GPS SMS alerts.
                  </p>
                )}
              </div>

              {/* TALL DIRECTORY OF ALL EMERGENCY NUMBERS */}
              <div className="ciq-reg-subbox" style={{ marginTop: 14 }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <div>
                    <div className="ciq-kicker" style={{ color: "#003399" }}>
                      ★ Full Emergency Numbers Directory ({filteredDirectory.length} of {EMERGENCY_DIRECTORY.length} Services)
                    </div>
                    <p className="ciq-note" style={{ marginTop: 3 }}>
                      Verified Police, Ambulance, Fire, Domestic Abuse, Mental Health, Cyber/MoMo
                      Fraud, Disaster, and Utility lines across Ghana, EU/Schengen, UK &amp; Global.
                    </p>
                  </div>
                </div>

                {/* Region + Category Filters + Search */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
                  {(
                    [
                      { id: "ALL", label: "All Regions" },
                      { id: "GHANA", label: "Ghana" },
                      { id: "EU_SCHENGEN", label: "EU & Schengen" },
                      { id: "UK", label: "United Kingdom" },
                      { id: "GLOBAL", label: "Global" },
                    ] as const
                  ).map((reg) => (
                    <button
                      key={reg.id}
                      type="button"
                      onClick={() => setActiveRegion(reg.id)}
                      className={activeRegion === reg.id ? "ciq-btn-primary" : "ciq-btn-outline"}
                      style={{ minHeight: 34, padding: "4px 10px", fontSize: 12 }}
                    >
                      <span>{reg.label}</span>
                    </button>
                  ))}
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8, alignItems: "center" }}>
                  {(
                    [
                      { id: "ALL", label: "All Kinds" },
                      { id: "URGENT", label: "Police / Fire / Medical" },
                      { id: "SAFETY_CRIME", label: "Abuse / Crime / Victims" },
                      { id: "MENTAL_CRISIS", label: "Mental Health & Crisis" },
                      { id: "UTILITIES_CYBER", label: "Cyber / Disaster / Utilities" },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={activeCategory === cat.id ? "ciq-btn-primary" : "ciq-btn-outline"}
                      style={{ minHeight: 32, padding: "4px 9px", fontSize: 11 }}
                    >
                      <span>{cat.label}</span>
                    </button>
                  ))}
                  <input
                    aria-label="Search emergency numbers"
                    type="search"
                    className="ciq-input"
                    style={{ flex: "1 1 180px", minHeight: 34, fontSize: 12 }}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search (police, fire, mental, gas, MoMo, 112...)"
                  />
                </div>

                {/* Tall Scrollable Directory List */}
                <div
                  className="ciq-sos-log-list"
                  style={{
                    marginTop: 10,
                    maxHeight: 360,
                    overflowY: "auto",
                    paddingRight: 4,
                  }}
                >
                  {filteredDirectory.map((line) => {
                    const cleanDial = line.number.replace(/[^0-9+]/g, "");
                    const actionHref =
                      line.channel === "SMS"
                        ? `sms:${encodeURIComponent(cleanDial)}`
                        : `tel:${encodeURIComponent(cleanDial)}`;
                    return (
                      <div
                        key={line.id}
                        className="ciq-sos-log-item"
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 10,
                        }}
                      >
                        <div style={{ flex: "1 1 280px" }}>
                          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
                            <strong style={{ fontSize: "0.86rem" }}>{line.service}</strong>
                            <span className="ciq-badge-locked">{line.region.replace("_", " ")}</span>
                          </div>
                          <div className="ciq-note" style={{ marginTop: 3, fontSize: "0.76rem" }}>
                            <strong>{line.number}</strong> · {line.availability}
                          </div>
                          <div className="ciq-note" style={{ marginTop: 2, fontSize: "0.74rem" }}>
                            {line.description}
                          </div>
                        </div>

                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                          <a
                            href={actionHref}
                            className={
                              line.channel === "SMS"
                                ? "ciq-sos-link-btn ciq-sos-sms-btn"
                                : "ciq-sos-link-btn ciq-sos-call-btn"
                            }
                            style={{ minHeight: 36, padding: "6px 12px", fontSize: 12 }}
                          >
                            {line.channel === "SMS" ? `Text ${line.number} ↗` : `Call ${line.number} ↗`}
                          </a>
                          {line.channel === "CALL" && (
                            <button
                              type="button"
                              className="ciq-btn-outline"
                              style={{ minHeight: 36, padding: "4px 8px", fontSize: 11 }}
                              onClick={() => setEmergencyNumber(line.number)}
                            >
                              Pin Top
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Snapshot Map & Export */}
              {latest && (
                <div className="ciq-action-row" style={{ marginTop: 12 }}>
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
                <div className="ciq-sos-log-list" style={{ marginTop: 12 }}>
                  <div className="ciq-kicker" style={{ color: "#003399" }}>
                    Saved Safety Snapshots ({snapshots.length} on device)
                  </div>
                  {snapshots.slice(0, 4).map((s) => (
                    <div key={s.id} className="ciq-sos-log-item">
                      <div className="ciq-batch-top">
                        <span className="ciq-mono-id">
                          {s.provider} · {s.coordsText}
                        </span>
                        <span className="ciq-note">
                          {s.capturedAtIso.slice(0, 19).replace("T", " ")}
                        </span>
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
                Trip location and timestamp are logged on-device. Contacting emergency services /
                trusted contact.
              </p>
              <div
                style={{
                  marginTop: 22,
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  gap: 10,
                }}
              >
                <a
                  href={`tel:${encodeURIComponent(cleanPhone)}`}
                  className="ciq-sos-link-btn ciq-sos-call-btn"
                >
                  Call {cleanPhone} ↗
                </a>
                {primaryContact && (
                  <a
                    href={buildSmsHref(primaryContact.phone)}
                    className="ciq-sos-link-btn ciq-sos-sms-btn"
                  >
                    GPS SMS {primaryContact.name} ↗
                  </a>
                )}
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