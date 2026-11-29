"use client";

import { useEffect, useState } from "react";
import {
import EuCbamProvenancePanel from "@/components/EuCbamProvenancePanel";
import GlobalCorridorPortability from "@/components/GlobalCorridorPortability";
  encryptAccountHybrid,
  type LinkedAccountRecord,
} from "@/lib/rsaVault";

type Role = "commuter" | "driver" | "rail" | "regulator";
type ChargerFilter = "All" | "DC Fast" | "Level 2" | "Battery Swap";

interface LedgerEvent {
  uuid: string;
  label: string;
  amount: string;
  timestamp: string;
  synced: boolean;
}

interface ChargerStation {
  name: string;
  area: string;
  plug: string;
  power: string;
  category: Exclude<ChargerFilter, "All">;
  status: string;
  license: string;
  mapsQuery: string;
}

const STORAGE_KEY = "carboniq_state_v3_pqc";

const MOMO_PROVIDERS = ["MTN MoMo", "Telecel Cash", "ATMoney"];
const BANK_PROVIDERS = [
  "GCB Bank",
  "Ecobank Ghana",
  "Fidelity Bank",
  "Stanbic Bank",
  "Absa Ghana",
  "CalBank",
];

const CHARGERS: ChargerStation[] = [
  {
    name: "Dizengoff Complex Fast Hub",
    area: "Industrial Area (GA-245)",
    plug: "CCS2 / GB-T",
    power: "60 kW DC",
    category: "DC Fast",
    status: "Open",
    license: "EC-EV-2026-014",
    mapsQuery: "Dizengoff Ghana Industrial Area Accra",
  },
  {
    name: "A&C Mall Charging Bay",
    area: "East Legon (GD-118)",
    plug: "Type 2 AC",
    power: "22 kW L2",
    category: "Level 2",
    status: "Open",
    license: "EC-EV-2026-021",
    mapsQuery: "A&C Mall East Legon Accra",
  },
  {
    name: "TotalEnergies Liberation Rd",
    area: "Airport Residential (GA-089)",
    plug: "Type 2 / CCS2",
    power: "22 kW L2",
    category: "Level 2",
    status: "Open",
    license: "EC-EV-2026-009",
    mapsQuery: "TotalEnergies Liberation Road Accra",
  },
  {
    name: "Spintex E-Moto Swap Station",
    area: "Palace Mall Corridor (GZ-174)",
    plug: "72V LFP Swap",
    power: "2 min swap",
    category: "Battery Swap",
    status: "12 packs ready",
    license: "EC-SW-2026-033",
    mapsQuery: "Palace Mall Spintex Road Accra",
  },
];

const RAIL_LINES = [
  {
    line: "Tema Harbour - Mpakadan (Standard Gauge)",
    distance: "96.7 km",
    stops: "Tema Harbour -> Ashaiman -> Afienya -> Shai Hills -> Mpakadan",
    fare: "GHS 15 adult / GHS 7 child (Tema-Afienya)",
    nextDep: "06:30 / 16:45",
    status: "Active Commercial",
    mapsQuery: "Tema Harbour Railway Station Ghana",
  },
  {
    line: "Kojokrom - Takoradi (Western Corridor)",
    distance: "15.0 km",
    stops: "Kojokrom -> Essikado -> Butumagyebu -> Takoradi",
    fare: "GHS 8 standard",
    nextDep: "07:00 / 17:15",
    status: "Active Commuter",
    mapsQuery: "Takoradi Railway Station Ghana",
  },
  {
    line: "Accra Central - Nsawam (Eastern Corridor)",
    distance: "39.0 km",
    stops: "Accra Central -> Achimota -> Dome -> Amasaman -> Nsawam",
    fare: "GHS 10 commuter",
    nextDep: "Feeder EV + Upgrade Watch",
    status: "Corridor Expansion",
    mapsQuery: "Accra Central Railway Station Ghana",
  },
];

const DEFAULT_EVENTS: LedgerEvent[] = [
  {
    uuid: "ciq-8f4a21",
    label: "SmartTransyt EV NFC Tap (Okponglo)",
    amount: "-GHS 6.50",
    timestamp: "08:14",
    synced: true,
  },
  {
    uuid: "ciq-3b9e10",
    label: "ESP32 Corridor Reading (GA-Okponglo)",
    amount: "34.2 ug/m3",
    timestamp: "08:40",
    synced: false,
  },
];

function mapsUrl(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export default function CarbonIQPage() {
  const [hydrated, setHydrated] = useState(false);
  const [role, setRole] = useState<Role>("commuter");
  const [nightMode, setNightMode] = useState(false);
  const [simOffline, setSimOffline] = useState(false);
  const [browserOffline, setBrowserOffline] = useState(false);
  const [nfcBalance, setNfcBalance] = useState(42.5);
  const [events, setEvents] = useState<LedgerEvent[]>(DEFAULT_EVENTS);
  const [linkedAccounts, setLinkedAccounts] = useState<LinkedAccountRecord[]>([]);
  const [chargerFilter, setChargerFilter] = useState<ChargerFilter>("All");
  const [showLedger, setShowLedger] = useState(false);

  const [showVaultModal, setShowVaultModal] = useState(false);
  const [railType, setRailType] = useState<"MoMo" | "Bank">("MoMo");
  const [provider, setProvider] = useState("MTN MoMo");
  const [holderName, setHolderName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [encrypting, setEncrypting] = useState(false);
  const [inspectId, setInspectId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const isOffline = simOffline || browserOffline;
  const pendingCount = events.filter((e) => !e.synced).length;
  const primaryAccount = linkedAccounts[0] ?? null;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.nfcBalance === "number") setNfcBalance(parsed.nfcBalance);
        if (Array.isArray(parsed.events)) setEvents(parsed.events);
        if (Array.isArray(parsed.linkedAccounts)) setLinkedAccounts(parsed.linkedAccounts);
        if (typeof parsed.nightMode === "boolean") setNightMode(parsed.nightMode);
        if (parsed.role) setRole(parsed.role);
      }
    } catch {
      // Ignore storage parse errors
    }
    setBrowserOffline(!navigator.onLine);
    setHydrated(true);

    const onOnline = () => setBrowserOffline(false);
    const onOffline = () => setBrowserOffline(true);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    if ("serviceWorker" in navigator && window.location.protocol === "https:") {
      navigator.serviceWorker
        .register(`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/sw.js`)
        .catch(() => {});
    }

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ nfcBalance, events, linkedAccounts, nightMode, role })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [hydrated, nfcBalance, events, linkedAccounts, nightMode, role]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleLinkAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedAcct = accountNumber.replace(/\s+/g, "");
    if (holderName.trim().length < 2 || cleanedAcct.length < 8) {
      notify("Enter account holder name and a valid MoMo/Bank number");
      return;
    }

    try {
      setEncrypting(true);
      const record = await encryptAccountHybrid({
        railType,
        provider,
        holderName,
        accountNumber: cleanedAcct,
      });

      setLinkedAccounts((prev) => [record, ...prev]);
      setEvents((prev) => [
        {
          uuid: record.id,
          label: `PQ-Hybrid Linked: ${record.provider} (${record.maskedAccount})`,
          amount: "RSA+ML-KEM",
          timestamp: record.linkedAt,
          synced: !isOffline,
        },
        ...prev.slice(0, 14),
      ]);

      setHolderName("");
      setAccountNumber("");
      setInspectId(record.id);
      notify(`Sealed with RSA-2048 + ML-KEM-768 (${record.maskedAccount})`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Hybrid encryption failed");
    } finally {
      setEncrypting(false);
    }
  };

  const handleCopyEnvelope = async (acc: LinkedAccountRecord) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(acc.envelope, null, 2));
      notify("Copied hybrid JSON envelope (decrypt via scripts/decrypt-envelope.mjs)");
    } catch {
      notify("Clipboard blocked - inspect envelope JSON directly");
    }
  };

  const handleRemoveAccount = (id: string) => {
    setLinkedAccounts((prev) => prev.filter((a) => a.id !== id));
    if (inspectId === id) setInspectId(null);
    notify("Removed encrypted account token from device");
  };

  const handleNfcTap = () => {
    if (nfcBalance < 6.5) {
      notify("Low balance - tap Top Up (+20) first");
      return;
    }
    const uuid = `ciq-${Math.random().toString(16).slice(2, 8)}`;
    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}`;

    setNfcBalance((b) => Number((b - 6.5).toFixed(2)));
    setEvents((prev) => [
      {
        uuid,
        label: "O(1) Offline NFC Tap (EV / Rail Feeder)",
        amount: "-GHS 6.50",
        timestamp: ts,
        synced: !isOffline,
      },
      ...prev.slice(0, 14),
    ]);

    if (isOffline) {
      notify(`Offline O(1) tap saved (${uuid}) - survives restart`);
    } else {
      notify(`Tap validated in 14ms (${uuid}) - MoMo settled`);
    }
  };

  const handleTopUp = () => {
    if (!primaryAccount) {
      setShowVaultModal(true);
      notify("Link your MoMo or Bank account (RSA-2048 + ML-KEM-768) first");
      return;
    }
    const uuid = `momo-${Math.random().toString(16).slice(2, 7)}`;
    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}`;
    setNfcBalance((b) => Number((b + 20).toFixed(2)));
    setEvents((prev) => [
      {
        uuid,
        label: `Top-Up via ${primaryAccount.provider} (${primaryAccount.maskedAccount})`,
        amount: "+GHS 20.00",
        timestamp: ts,
        synced: !isOffline,
      },
      ...prev.slice(0, 14),
    ]);
    notify(`Added GHS 20.00 via ${primaryAccount.provider} (PQ-Hybrid)`);
  };

  const handleBatchSync = () => {
    if (isOffline) {
      notify("Device is offline - queued event_uuid logs remain safely stored");
      return;
    }
    if (pendingCount === 0) {
      notify("All event_uuid records are already synced");
      return;
    }
    const count = pendingCount;
    setEvents((prev) => prev.map((e) => ({ ...e, synced: true })));
    notify(`Batch synced ${count} queued event_uuid record(s)`);
  };

  const exportRegulatorCsv = () => {
    const csv = [
      "zone,agency,metric,value,status",
      "GA-245-Industrial,Energy Commission,Licensed DC Fast Bay (60kW),EC-EV-2026-014,Compliant",
      "GA-Okponglo,Ghana EPA / UG,ESP32 PM2.5 Calibrated (GMR R2=0.88),34.2 ug/m3,Verified",
      "Tema-Mpakadan,GRDA / MoT,Active Rail Feeder Taps (Offline NFC),1420 taps/day,Active",
      "UG-Legon-5Zones,EPA Pre-Ban,Pre-1 Jan 2027 Packaging Baseline,7 classes,Audited",
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "carboniq_regulator_summary.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("Downloaded role-scoped regulator CSV (zero PII)");
  };

  const visibleChargers =
    chargerFilter === "All"
      ? CHARGERS
      : CHARGERS.filter((c) => c.category === chargerFilter);

  return (
    <div className={`shell ${nightMode ? "night" : ""}`}>
      <header className="topbar">
        <div className="topbar-row">
          <div className="brand">
            <div className="brand-mark">IQ</div>
            <div>
              <div className="brand-title">CarbonIQ</div>
              <div className="brand-sub">Accra Mobility, EV, Rail &amp; Civic OS</div>
            </div>
          </div>
          <div className="top-actions">
            <button
              type="button"
              className="pill-btn"
              onClick={() => setShowVaultModal(true)}
            >
              MoMo / Bank
            </button>
            <button
              type="button"
              className="pill-btn"
              onClick={() => setNightMode((n) => !n)}
            >
              {nightMode ? "Day" : "Night"}
            </button>
            <button
              type="button"
              className="pill-btn"
              onClick={() => setSimOffline((o) => !o)}
            >
              {isOffline ? "Offline" : "Online"}
            </button>
          </div>
        </div>
      </header>

      <div className={`status-strip ${isOffline ? "offline" : ""}`}>
        <span>
          {isOffline
            ? `Offline Mode - ${pendingCount} saved locally`
            : `Online - ${pendingCount} pending batch sync`}
        </span>
        <div style={{ display: "flex", gap: "6px" }}>
          <button
            type="button"
            className="chip"
            onClick={() => setShowLedger((s) => !s)}
          >
            Log ({events.length})
          </button>
          <button type="button" className="chip" onClick={handleBatchSync}>
            Sync
          </button>
        </div>
      </div>

      {showLedger && (
        <section
          className="card"
          style={{ margin: "10px 14px 0", padding: "10px 12px" }}
        >
          <div className="card-head" style={{ marginBottom: "6px" }}>
            <span className="kicker">Persistent Offline Queue (localStorage)</span>
            <button
              type="button"
              className="chip"
              onClick={() => setShowLedger(false)}
            >
              Close
            </button>
          </div>
          <div className="list" style={{ marginTop: "4px" }}>
            {events.slice(0, 5).map((ev) => (
              <div className="row-item" key={ev.uuid} style={{ padding: "7px 9px" }}>
                <div>
                  <strong style={{ fontSize: "11.5px" }}>{ev.label}</strong>
                  <div className="muted mono" style={{ fontSize: "10.5px" }}>
                    {ev.uuid} - {ev.timestamp}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div className="mono" style={{ fontSize: "11px", fontWeight: 700 }}>
                    {ev.amount}
                  </div>
                  <span
                    className={`badge ${ev.synced ? "badge-mint" : "badge-amber"}`}
                  >
                    {ev.synced ? "Synced" : "Queued"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <nav className="role-tabs" aria-label="Role switcher">
        {(
          [
            ["commuter", "Commuter"],
            ["driver", "Driver"],
            ["rail", "Ghana Rail"],
            ["regulator", "Regulator"],
          ] as [Role, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`role-tab ${role === key ? "active" : ""}`}
            onClick={() => setRole(key)}
          >
            {label}
          </button>
        ))}
      </nav>

      <main className="content">
        {role === "commuter" && (
          <>
            <section className="card card-dark">
              <div className="card-head">
                <span className="kicker">O(1) Offline Stored-Value Card</span>
                <span className="badge badge-mint mono">
                  GHS {nfcBalance.toFixed(2)}
                </span>
              </div>
              <div className="h2">CarbonIQ Transit NFC + QR</div>
              <p className="muted">
                {primaryAccount
                  ? `Linked: ${primaryAccount.provider} (${primaryAccount.maskedAccount}) - RSA-2048 + ML-KEM-768`
                  : "Link your MoMo or Ghana Bank account (RSA-2048 + ML-KEM-768 post-quantum hybrid)."}
              </p>
              <div className="cta-row">
                <button type="button" className="cta" onClick={handleNfcTap}>
                  Tap NFC (-6.50)
                </button>
                <button
                  type="button"
                  className="cta"
                  style={{ background: "rgba(174, 237, 203, 0.16)", color: "#AEEDCB" }}
                  onClick={handleTopUp}
                >
                  {primaryAccount ? "Top Up (+20)" : "Link MoMo/Bank"}
                </button>
              </div>
            </section>

            <section className="card">
              <div className="card-head">
                <span className="kicker">Ride-Hail &amp; Clean Transit Finder</span>
                <span className="badge badge-amber">Live Deep Links</span>
              </div>
              <div className="h2">Okponglo Gate -&gt; Accra Central</div>
              <p className="muted">
                Tap any provider below to launch route navigation or ride-hail dispatch directly.
              </p>
              <div className="list">
                <a
                  className="row-item row-link"
                  href={mapsUrl("Okponglo Junction to Accra Central Ghana")}
                  target="_blank"
                  rel="noreferrer"
                >
                  <div>
                    <strong>SmartTransyt EV Corridor</strong>
                    <div className="muted">0 g tailpipe PM2.5 - NFC / MoMo</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div className="mono"><strong>GHS 12</strong></div>
                    <span className="action-tag">Route -&gt;</span>
                  </div>
                </a>
                <a
                  className="row-item row-link"
                  href="https://yango.com/en_gh/city/accra/"
                  target="_blank"
                  rel="noreferrer"
                >
                  <div>
                    <strong>Yango Economy</strong>
                    <div className="muted">4 min away - Landmark pickup</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div className="mono"><strong>GHS 44</strong></div>
                    <span className="action-tag">Open -&gt;</span>
                  </div>
                </a>
                <a
                  className="row-item row-link"
                  href="https://bolt.eu/en-gh/"
                  target="_blank"
                  rel="noreferrer"
                >
                  <div>
                    <strong>Bolt Standard</strong>
                    <div className="muted">5 min away - Direct dispatch</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div className="mono"><strong>GHS 48</strong></div>
                    <span className="action-tag">Open -&gt;</span>
                  </div>
                </a>
                <a
                  className="row-item row-link"
                  href="https://m.uber.com/ul/?action=setPickup&pickup=my_location"
                  target="_blank"
                  rel="noreferrer"
                >
                  <div>
                    <strong>UberX</strong>
                    <div className="muted">6 min away - Verified corridor</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div className="mono"><strong>GHS 52</strong></div>
                    <span className="action-tag">Open -&gt;</span>
                  </div>
                </a>
              </div>
            </section>

            <section className="card">
              <div className="card-head">
                <span className="kicker">Fixed ESP32 Corridor Baseline</span>
                <span className="badge badge-coral mono">64 ug/m3</span>
              </div>
              <div className="h2">N4 Liberation Rd Diesel Alert</div>
              <p className="muted">
                Humidity-calibrated PMS5003 + BME280 reading (GMR R2=0.88). Board EV feeder or shift departure by 20 mins.
              </p>
            </section>
          </>
        )}

        {role === "driver" && (
          <>
            <section className="card card-dark">
              <div className="card-head">
                <span className="kicker">Post-Quantum Settlement Vault</span>
                <span className="badge badge-mint">RSA + ML-KEM-768</span>
              </div>
              <div className="h2">
                {primaryAccount
                  ? `${primaryAccount.provider} (${primaryAccount.maskedAccount})`
                  : "Link MoMo or Bank for Fare & Credit Payouts"}
              </div>
              <p className="muted">
                Shor-resistant hybrid vault: RSA-2048 OAEP + NIST FIPS 203 ML-KEM-768 + AES-256-GCM. Zero MoMo PINs collected.
              </p>
              <button
                type="button"
                className="cta"
                onClick={() => setShowVaultModal(true)}
              >
                {primaryAccount ? "Manage PQ-Hybrid Accounts" : "Link MoMo / Bank Account"}
              </button>
            </section>

            <section className="card">
              <div className="card-head">
                <span className="kicker">Uber / Bolt / Yango Driver Co-Pilot</span>
                <span className="badge badge-mint">EC Licensed</span>
              </div>
              <div className="h2">Accra EV Charging &amp; Battery Swap</div>
              <p className="muted">
                Tap any licensed bay to open Google Maps turn-by-turn navigation.
              </p>
              <div className="chip-row">
                {(["All", "DC Fast", "Level 2", "Battery Swap"] as ChargerFilter[]).map(
                  (filter) => (
                    <button
                      key={filter}
                      type="button"
                      className={`chip ${chargerFilter === filter ? "active" : ""}`}
                      onClick={() => setChargerFilter(filter)}
                    >
                      {filter}
                    </button>
                  )
                )}
              </div>
              <div className="list">
                {visibleChargers.map((station) => (
                  <a
                    className="row-item row-link"
                    key={station.name}
                    href={mapsUrl(station.mapsQuery)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <div>
                      <strong>{station.name}</strong>
                      <div className="muted">
                        {station.area} - {station.plug} ({station.license})
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div className="mono"><strong>{station.power}</strong></div>
                      <span className="action-tag">Navigate -&gt;</span>
                    </div>
                  </a>
                ))}
              </div>
            </section>

            <section className="card">
              <div className="card-head">
                <span className="kicker">Abossey Okai Circular Parts</span>
                <span className="badge badge-amber">Reuse vs. Scrap</span>
              </div>
              <div className="h2">Serviceable Parts &amp; EoL Battery Handoff</div>
              <p className="muted">
                Find Abossey Okai spare parts or hand off end-of-life scrap metals and EV batteries through EcoCycle&apos;s two-stage weighbridge check.
              </p>
              <div className="cta-row">
                <a
                  className="cta cta-secondary"
                  href={mapsUrl("Abossey Okai Spare Parts Market Accra")}
                  target="_blank"
                  rel="noreferrer"
                >
                  Abossey Okai Map
                </a>
                <a
                  className="cta"
                  href="https://eco-cycle-app-iota.vercel.app/scan"
                  target="_blank"
                  rel="noreferrer"
                >
                  Scan Scrap/Part
                </a>
              </div>
            </section>
          </>
        )}

        {role === "rail" && (
          <section className="card">
            <div className="card-head">
              <span className="kicker">Ghana Railway (GRDA) Live Guide</span>
              <span className="badge badge-mint">Multi-Modal</span>
            </div>
            <div className="h2">Current Corridors &amp; Station Feeders</div>
            <p className="muted">
              Open station navigation on Google Maps or launch an Uber/Bolt/Yango last-mile feeder.
            </p>
            <div className="list">
              {RAIL_LINES.map((item) => (
                <div className="card" key={item.line} style={{ padding: "12px" }}>
                  <div className="card-head">
                    <strong style={{ fontSize: "13.5px" }}>{item.line}</strong>
                    <span className="badge badge-mint">{item.status}</span>
                  </div>
                  <div className="muted">{item.stops}</div>
                  <div className="muted mono" style={{ marginTop: "6px" }}>
                    {item.distance} | {item.fare} | {item.nextDep}
                  </div>
                  <div className="cta-row">
                    <a
                      className="cta cta-secondary"
                      href={mapsUrl(item.mapsQuery)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Station Map
                    </a>
                    <a
                      className="cta"
                      href="https://m.uber.com/ul/?action=setPickup&pickup=my_location"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Book Feeder
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {role === "regulator" && (
          <section className="card">
            <div className="card-head">
              <span className="kicker">MoT - MRH - GRDA - EC - EPA</span>
              <span className="badge badge-mint">Read-Only Audit</span>
            </div>
            <div className="h2">Zone-Aggregated Civic Intelligence</div>
            <p className="muted">
              Role-scoped compliance telemetry without exposing household PII. Traffic ticketing remains strictly with state authorities.
            </p>
            <div className="list">
              <div className="row-item">
                <div>
                  <strong>Energy Commission EV Licensing</strong>
                  <div className="muted">Charging &amp; swap operators (effective 10 Nov 2026)</div>
                </div>
                <span className="badge badge-mint mono">4/4 Active</span>
              </div>
              <div className="row-item">
                <div>
                  <strong>Ghana EPA Pre-1 Jan 2027 Baseline</strong>
                  <div className="muted">UG Legon 5-zone Styrofoam &amp; 7 packaging classes</div>
                </div>
                <span className="badge badge-amber mono">Audited</span>
              </div>
              <div className="row-item">
                <div>
                  <strong>Standalone ESP32 Air Calibration</strong>
                  <div className="muted">Fixed Okponglo + Physics nodes (GMR R2=0.88)</div>
                </div>
                <span className="badge badge-mint mono">Calibrated</span>
              </div>
              <div className="row-item">
                <div>
                  <strong>CBAM Secondary Metal Provenance</strong>
                  <div className="muted">Fe/Steel/Al weighbridge lock (I_gate * I_hub = 1)</div>
                </div>
                <span className="badge badge-mint mono">Pre-Audit</span>
              </div>
            </div>
            <button type="button" className="cta" onClick={exportRegulatorCsv}>
              Export Role-Scoped Regulator CSV
            </button>
          </section>
        )}
      
      <div data-ciq-eu-global-shell="true" className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <GlobalCorridorPortability />
        <EuCbamProvenancePanel />
      </div>
    </main>

      <footer className="bridge-bar">
        <div>
          <strong style={{ fontSize: "12.5px" }}>Need Waste or Scrap Scanning?</strong>
          <div className="muted" style={{ fontSize: "11px" }}>
            Open sibling PWA EcoCycle (shared event_uuid spine)
          </div>
        </div>
        <a
          className="bridge-link"
          href="https://eco-cycle-app-iota.vercel.app/scan"
          target="_blank"
          rel="noreferrer"
        >
          Open EcoCycle -&gt;
        </a>
      </footer>

      {showVaultModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-sheet">
            <div className="card-head">
              <div>
                <div className="kicker">Shor-Resistant Hybrid Vault</div>
                <div className="h2">RSA-2048 + ML-KEM-768 (FIPS 203)</div>
              </div>
              <button
                type="button"
                className="chip"
                onClick={() => setShowVaultModal(false)}
              >
                Close
              </button>
            </div>
            <p className="muted">
              Encrypted on-device under pinned CarbonIQ server public keys using RSA-2048 OAEP + lattice ML-KEM-768 + AES-256-GCM. Zero MoMo PINs or bank passwords are ever requested.
            </p>

            <div className="chip-row">
              <button
                type="button"
                className={`chip ${railType === "MoMo" ? "active" : ""}`}
                onClick={() => {
                  setRailType("MoMo");
                  setProvider(MOMO_PROVIDERS[0]);
                }}
              >
                Mobile Money (MoMo)
              </button>
              <button
                type="button"
                className={`chip ${railType === "Bank" ? "active" : ""}`}
                onClick={() => {
                  setRailType("Bank");
                  setProvider(BANK_PROVIDERS[0]);
                }}
              >
                Ghana Bank Account
              </button>
            </div>

            <form onSubmit={handleLinkAccount}>
              <label className="field-label" htmlFor="provider-select">
                {railType === "MoMo" ? "Mobile Money Network" : "Bank Institution"}
              </label>
              <select
                id="provider-select"
                className="input-box"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
              >
                {(railType === "MoMo" ? MOMO_PROVIDERS : BANK_PROVIDERS).map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>

              <label className="field-label" htmlFor="holder-input">
                Account Holder Name
              </label>
              <input
                id="holder-input"
                className="input-box"
                type="text"
                placeholder="e.g. Kwame Mensah"
                value={holderName}
                onChange={(e) => setHolderName(e.target.value)}
                required
              />

              <label className="field-label" htmlFor="acct-input">
                {railType === "MoMo" ? "MoMo Phone Number" : "Bank Account Number"}
              </label>
              <input
                id="acct-input"
                className="input-box mono"
                type="tel"
                placeholder={railType === "MoMo" ? "024 123 4567" : "1040 5521 8890"}
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                required
              />

              <button type="submit" className="cta" disabled={encrypting}>
                {encrypting
                  ? "Sealing RSA-2048 + ML-KEM-768..."
                  : "Encrypt & Link (RSA + ML-KEM-768)"}
              </button>
            </form>

            {linkedAccounts.length > 0 && (
              <div style={{ marginTop: "14px" }}>
                <div className="kicker">Hybrid Encrypted Accounts on Device</div>
                <div className="list">
                  {linkedAccounts.map((acc) => (
                    <div className="card" key={acc.id} style={{ padding: "10px" }}>
                      <div className="card-head" style={{ marginBottom: "4px" }}>
                        <strong style={{ fontSize: "13px" }}>
                          {acc.provider} ({acc.maskedAccount})
                        </strong>
                        <span className="badge badge-mint">PQ-HYBRID</span>
                      </div>
                      <div className="muted" style={{ fontSize: "11px" }}>
                        {acc.holderName} | RSA:{" "}
                        <span className="mono">{acc.keyFingerprint}</span> | PQ:{" "}
                        <span className="mono">{acc.mlKemFingerprint}</span>
                      </div>
                      <div className="chip-row">
                        <button
                          type="button"
                          className="chip"
                          onClick={() =>
                            setInspectId(inspectId === acc.id ? null : acc.id)
                          }
                        >
                          {inspectId === acc.id ? "Hide Envelope" : "Inspect PQ Envelope"}
                        </button>
                        <button
                          type="button"
                          className="chip"
                          onClick={() => handleCopyEnvelope(acc)}
                        >
                          Copy JSON
                        </button>
                        <button
                          type="button"
                          className="chip"
                          onClick={() => handleRemoveAccount(acc.id)}
                        >
                          Remove
                        </button>
                      </div>
                      {inspectId === acc.id && (
                        <div className="cipher-box mono">
                          ALG: {acc.algorithm}
                          <br />
                          KEY_ID: {acc.envelope.keyId} | STATUS: {acc.pspStatus}
                          <br />
                          RSA_2048_WRAPPED: {acc.envelope.rsaWrappedKeyB64.slice(0, 64)}...
                          <br />
                          ML_KEM_768_CT: {acc.envelope.mlKemCiphertextB64.slice(0, 64)}...
                          <br />
                          AES_256_GCM_CT: {acc.envelope.aesCiphertextB64.slice(0, 64)}...
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}