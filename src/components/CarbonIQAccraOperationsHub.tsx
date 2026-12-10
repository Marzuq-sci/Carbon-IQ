"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useOpsI18n, type OpsMessages } from "@/lib/i18nOps";

type OpsTab = "triage" | "checklist" | "ledger" | "chargers" | "compact";
type TriageLane = "LANE_A" | "LANE_B";
type PartGrade = "GENUINE" | "OEM" | "AFTERMARKET";
type InfraFilter = "ALL" | "DC_FAST" | "AC_L2" | "RAIL";

interface FleetVehicle {
  id: string;
  name: string;
  connector: string;
  hvBus: string;
  liftSpec: string;
}

interface SymptomItem {
  id: string;
  labelKey: keyof OpsMessages;
  lane: TriageLane;
}

interface LedgerEntry {
  event_uuid: string;
  timestamp_utc: string;
  vehicleId: string;
  partName: string;
  lane: TriageLane;
  grade: PartGrade;
  vinPrefix: string;
}

interface InfraNode {
  id: string;
  name: string;
  location: string;
  category: Exclude<InfraFilter, "ALL">;
  spec: string;
  lat: number;
  lng: number;
}

const FLEET_VEHICLES: readonly FleetVehicle[] = [
  {
    id: "byd-dolphin",
    name: "BYD Dolphin",
    connector: "CCS2 / GB/T",
    hvBus: "350-450 V DC",
    liftSpec: "Outer pinch-weld",
  },
  {
    id: "byd-seagull",
    name: "BYD Seagull",
    connector: "GB/T (CCS2 adapter)",
    hvBus: "310-390 V DC",
    liftSpec: "Outer pinch-weld",
  },
  {
    id: "smarttransyt-ev",
    name: "SmartTransyt EV Minibus",
    connector: "CCS2 / GB/T DC",
    hvBus: "500-650 V DC",
    liftSpec: "Frame rail jack points",
  },
];

const SYMPTOMS: readonly SymptomItem[] = [
  { id: "susp", labelKey: "symptomSusp", lane: "LANE_A" },
  { id: "brakes", labelKey: "symptomBrakes", lane: "LANE_A" },
  { id: "aux12v", labelKey: "symptomAux12v", lane: "LANE_A" },
  { id: "hvac", labelKey: "symptomHvac", lane: "LANE_A" },
  { id: "portLock", labelKey: "symptomPortLock", lane: "LANE_B" },
  { id: "hvPack", labelKey: "symptomHvPack", lane: "LANE_B" },
  { id: "thermal", labelKey: "symptomThermal", lane: "LANE_B" },
  { id: "triangle", labelKey: "symptomTriangle", lane: "LANE_B" },
];

const CHECKLIST_KEYS: readonly (keyof OpsMessages)[] = [
  "chk1",
  "chk2",
  "chk3",
  "chk4",
  "chk5",
  "chk6",
];

const INFRA_NODES: readonly InfraNode[] = [
  {
    id: "dizengoff",
    name: "Dizengoff Complex Fast Charger",
    location: "Industrial Area, Accra",
    category: "DC_FAST",
    spec: "60 kW DC Fast (CCS2 / GB/T)",
    lat: 5.5735,
    lng: -0.2236,
  },
  {
    id: "ac-mall",
    name: "A&C Mall EV Station",
    location: "East Legon, Accra",
    category: "AC_L2",
    spec: "Level 2 AC Charging",
    lat: 5.6377,
    lng: -0.1598,
  },
  {
    id: "total-liberation",
    name: "TotalEnergies Station",
    location: "Liberation Road, Accra",
    category: "AC_L2",
    spec: "Level 2 AC Charging",
    lat: 5.5913,
    lng: -0.1787,
  },
  {
    id: "palace-spintex",
    name: "Palace Mall EV Station",
    location: "Spintex Road, Accra",
    category: "AC_L2",
    spec: "Level 2 AC Charging",
    lat: 5.6326,
    lng: -0.1235,
  },
  {
    id: "kempinski",
    name: "Kempinski Hotel Station",
    location: "Central Accra (Ridge)",
    category: "AC_L2",
    spec: "Level 2 AC Charging",
    lat: 5.5546,
    lng: -0.1972,
  },
  {
    id: "ghana-rail-tema",
    name: "Ghana Rail (Tema-Mpakadan)",
    location: "Tema Harbour - Ashaiman - Afienya - Shai Hills - Mpakadan",
    category: "RAIL",
    spec: "96.7 km Standard-Gauge Rail",
    lat: 5.6263,
    lng: 0.0085,
  },
];

const CHECKLIST_STORAGE_KEY = "ciq_ev_checklist_v1";
const LEDGER_STORAGE_KEY = "ciq_parts_ledger_v1";

function createDeterministicEventUuid(seed: string): string {
  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, "");
  let hash = 2166136261;
  const input = `${seed}|${now.getTime()}`;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).padStart(8, "0");
  return `ciq-ev-${datePart}-${hex}`;
}

export interface CarbonIQAccraOperationsHubProps { onSelectTab?: (id: string) => void; }
export default function CarbonIQAccraOperationsHub(props: CarbonIQAccraOperationsHubProps = {}) {
  void props.onSelectTab;
  const { dir, t } = useOpsI18n();

  const [activeTab, setActiveTab] = useState<OpsTab>("triage");
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(FLEET_VEHICLES[0].id);
  const [selectedSymptomId, setSelectedSymptomId] = useState<string>(SYMPTOMS[0].id);
  const [showDangerDetails, setShowDangerDetails] = useState<boolean>(true);
  const [infraFilter, setInfraFilter] = useState<InfraFilter>("ALL");

  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);

  const [partInput, setPartInput] = useState<string>("");
  const [laneInput, setLaneInput] = useState<TriageLane>("LANE_A");
  const [gradeInput, setGradeInput] = useState<PartGrade>("OEM");
  const [vinInput, setVinInput] = useState<string>("");

  useEffect(() => {
    try {
      const savedChecks = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (savedChecks) {
        const parsed = JSON.parse(savedChecks) as Record<string, boolean>;
        if (parsed && typeof parsed === "object") setCheckedMap(parsed);
      }
      const savedLedger = window.localStorage.getItem(LEDGER_STORAGE_KEY);
      if (savedLedger) {
        const parsed = JSON.parse(savedLedger) as LedgerEntry[];
        if (Array.isArray(parsed)) setLedger(parsed);
      }
    } catch {
      // Offline storage fallback ignored cleanly
    }
  }, []);

  const persistChecks = (next: Record<string, boolean>) => {
    setCheckedMap(next);
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const persistLedger = (next: LedgerEntry[]) => {
    setLedger(next);
    try {
      window.localStorage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const activeVehicle = useMemo(
    () => FLEET_VEHICLES.find((v) => v.id === selectedVehicleId) ?? FLEET_VEHICLES[0],
    [selectedVehicleId]
  );

  const activeSymptom = useMemo(
    () => SYMPTOMS.find((s) => s.id === selectedSymptomId) ?? SYMPTOMS[0],
    [selectedSymptomId]
  );

  const filteredInfra = useMemo(() => {
    if (infraFilter === "ALL") return INFRA_NODES;
    return INFRA_NODES.filter((node) => node.category === infraFilter);
  }, [infraFilter]);

  const completedChecks = useMemo(
    () => CHECKLIST_KEYS.filter((k) => Boolean(checkedMap[k])).length,
    [checkedMap]
  );

  const handleQuickLogFromTriage = () => {
    setPartInput(t[activeSymptom.labelKey]);
    setLaneInput(activeSymptom.lane);
    setActiveTab("ledger");
  };

  const handleAddLedgerItem = (ev: React.FormEvent) => {
    ev.preventDefault();
    const trimmed = partInput.trim();
    if (!trimmed) return;
    const entry: LedgerEntry = {
      event_uuid: createDeterministicEventUuid(`${selectedVehicleId}:${trimmed}`),
      timestamp_utc: new Date().toISOString(),
      vehicleId: selectedVehicleId,
      partName: trimmed,
      lane: laneInput,
      grade: gradeInput,
      vinPrefix: vinInput.trim().toUpperCase(),
    };
    persistLedger([entry, ...ledger]);
    setPartInput("");
  };

  const handleRemoveLedgerItem = (uuid: string) => {
    persistLedger(ledger.filter((item) => item.event_uuid !== uuid));
  };

  const handleExportLedgerJson = () => {
    const payload = {
      schema_version: "ciq.manifest.v1",
      domain: "EV_PARTS_LEDGER",
      exported_utc: new Date().toISOString(),
      currency_code: "GHS",
      currency_symbol: "\u20B5",
      entries: ledger,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "carboniq-accra-parts-ledger.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const gradeLabel = (grade: PartGrade): string => {
    if (grade === "GENUINE") return t.ledgerGradeGenuine;
    if (grade === "OEM") return t.ledgerGradeOem;
    return t.ledgerGradeAftermarket;
  };

  return (
    <section
      dir={dir}
      className="ciq-ev-ops-root"
      aria-labelledby="ciq-ev-ops-title"
    >
      {/* Header */}
      <header className="ciq-ev-header">
        <div className="ciq-ev-header-copy">
          <span className="ciq-ev-badge">{t.hubBadge}</span>
          <h2 id="ciq-ev-ops-title" className="ciq-ev-title">
            {t.hubTitle}
          </h2>
          <p className="ciq-ev-subtitle">{t.hubSubtitle}</p>
        </div>

        {/* Vehicle Selector (375px safe stack) */}
        <div className="ciq-ev-vehicle-box">
          <label htmlFor="ciq-ev-vehicle-select" className="ciq-ev-field-label">
            {t.vehicleLabel}
          </label>
          <select
            id="ciq-ev-vehicle-select"
            value={selectedVehicleId}
            onChange={(e) => setSelectedVehicleId(e.target.value)}
            className="ciq-ev-select"
          >
            {FLEET_VEHICLES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
          <dl className="ciq-ev-vehicle-specs">
            <div>
              <dt>{t.vehicleConnector}</dt>
              <dd className="ciq-tabular">{activeVehicle.connector}</dd>
            </div>
            <div>
              <dt>{t.vehicleVoltage}</dt>
              <dd className="ciq-tabular">{activeVehicle.hvBus}</dd>
            </div>
            <div>
              <dt>{t.vehicleJackNote}</dt>
              <dd>{activeVehicle.liftSpec}</dd>
            </div>
          </dl>
        </div>
      </header>

      {/* ISO/IEC/IEEE 26514:2022 High-Voltage DANGER Banner */}
      <aside className="ciq-ev-danger-box" role="alert">
        <div className="ciq-ev-danger-head">
          <strong className="ciq-ev-danger-title">{t.dangerTitle}</strong>
          <button
            type="button"
            className="ciq-ev-danger-toggle"
            aria-expanded={showDangerDetails}
            onClick={() => setShowDangerDetails((prev) => !prev)}
          >
            {showDangerDetails ? t.dangerToggleHide : t.dangerToggleShow}
          </button>
        </div>
        {showDangerDetails && (
          <div className="ciq-ev-danger-grid">
            <div className="ciq-ev-danger-item">
              <h3>{t.dangerRule1Title}</h3>
              <p>{t.dangerRule1Body}</p>
            </div>
            <div className="ciq-ev-danger-item">
              <h3>{t.dangerRule2Title}</h3>
              <p>{t.dangerRule2Body}</p>
            </div>
            <div className="ciq-ev-danger-item">
              <h3>{t.dangerRule3Title}</h3>
              <p>{t.dangerRule3Body}</p>
            </div>
          </div>
        )}
      </aside>

      {/* Scroll-Safe >=44px Sub-Navigation Tabs */}
      <nav className="ciq-ev-tabs" role="tablist" aria-label={t.hubTitle}>
        {(
          [
            { id: "triage", label: t.tabTriage },
            { id: "checklist", label: t.tabChecklist },
            { id: "ledger", label: t.tabLedger },
            { id: "chargers", label: t.tabChargers },
            { id: "compact", label: t.tabCompact },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={
              activeTab === tab.id
                ? "ciq-ev-tab ciq-ev-tab-active"
                : "ciq-ev-tab"
            }
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* TAB 1: DRIVER EV TRIAGE (LANE A vs LANE B) */}
      {activeTab === "triage" && (
        <div className="ciq-ev-panel" role="tabpanel">
          <h3 className="ciq-ev-section-title">{t.triageHeading}</h3>
          <p className="ciq-ev-muted">{t.triageLead}</p>

          <div className="ciq-ev-symptom-grid">
            {SYMPTOMS.map((item) => {
              const isSelected = item.id === activeSymptom.id;
              const laneClass =
                item.lane === "LANE_A" ? "ciq-pill-lane-a" : "ciq-pill-lane-b";
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedSymptomId(item.id)}
                  className={`ciq-ev-symptom-btn ${isSelected ? "is-selected" : ""}`}
                >
                  <span className={`ciq-ev-lane-chip ${laneClass}`}>
                    {item.lane === "LANE_A" ? "Lane A" : "Lane B"}
                  </span>
                  <span className="ciq-ev-symptom-text">{t[item.labelKey]}</span>
                </button>
              );
            })}
          </div>

          <article
            className={
              activeSymptom.lane === "LANE_A"
                ? "ciq-ev-verdict ciq-ev-verdict-a"
                : "ciq-ev-verdict ciq-ev-verdict-b"
            }
          >
            <div className="ciq-ev-verdict-badge">
              {activeSymptom.lane === "LANE_A" ? t.laneABadge : t.laneBBadge}
            </div>
            <h4 className="ciq-ev-verdict-route">
              {activeSymptom.lane === "LANE_A" ? t.laneARoute : t.laneBRoute}
            </h4>
            <p className="ciq-ev-verdict-body">
              {activeSymptom.lane === "LANE_A"
                ? t.laneAProtocol
                : t.laneBProtocol}
            </p>
            <button
              type="button"
              onClick={handleQuickLogFromTriage}
              className="ciq-ev-primary-btn"
            >
              {t.logToLedgerCta}
            </button>
          </article>
        </div>
      )}

      {/* TAB 2: SAFETY & FITMENT CHECKLIST */}
      {activeTab === "checklist" && (
        <div className="ciq-ev-panel" role="tabpanel">
          <div className="ciq-ev-row-between">
            <h3 className="ciq-ev-section-title">{t.checklistHeading}</h3>
            <span className="ciq-ev-progress-pill ciq-tabular">
              {t.checklistProgress}: {completedChecks} / {CHECKLIST_KEYS.length}
            </span>
          </div>

          <ul className="ciq-ev-checklist">
            {CHECKLIST_KEYS.map((key) => {
              const checked = Boolean(checkedMap[key]);
              return (
                <li key={key}>
                  <label className="ciq-ev-check-row">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        persistChecks({ ...checkedMap, [key]: !checked })
                      }
                      className="ciq-ev-checkbox"
                    />
                    <span>{t[key]}</span>
                  </label>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={() => persistChecks({})}
            className="ciq-ev-secondary-btn"
          >
            {t.checklistReset}
          </button>
        </div>
      )}

      {/* TAB 3: ACCRA PARTS DEMAND LEDGER */}
      {activeTab === "ledger" && (
        <div className="ciq-ev-panel" role="tabpanel">
          <div className="ciq-ev-row-between">
            <div>
              <h3 className="ciq-ev-section-title">{t.ledgerHeading}</h3>
              <p className="ciq-ev-muted">{t.ledgerSubtitle}</p>
            </div>
            {ledger.length > 0 && (
              <button
                type="button"
                onClick={handleExportLedgerJson}
                className="ciq-ev-secondary-btn"
              >
                {t.ledgerExportBtn}
              </button>
            )}
          </div>

          <form onSubmit={handleAddLedgerItem} className="ciq-ev-ledger-form">
            <div className="ciq-ev-field">
              <label htmlFor="ciq-part-name" className="ciq-ev-field-label">
                {t.ledgerPartLabel}
              </label>
              <input
                id="ciq-part-name"
                type="text"
                value={partInput}
                onChange={(e) => setPartInput(e.target.value)}
                placeholder={t.ledgerPartPlaceholder}
                className="ciq-ev-input"
                required
              />
            </div>

            <div className="ciq-ev-form-row">
              <div className="ciq-ev-field">
                <label htmlFor="ciq-part-lane" className="ciq-ev-field-label">
                  {t.ledgerLaneLabel}
                </label>
                <select
                  id="ciq-part-lane"
                  value={laneInput}
                  onChange={(e) => setLaneInput(e.target.value as TriageLane)}
                  className="ciq-ev-select"
                >
                  <option value="LANE_A">{t.laneABadge}</option>
                  <option value="LANE_B">{t.laneBBadge}</option>
                </select>
              </div>

              <div className="ciq-ev-field">
                <label htmlFor="ciq-part-grade" className="ciq-ev-field-label">
                  {t.ledgerGradeLabel}
                </label>
                <select
                  id="ciq-part-grade"
                  value={gradeInput}
                  onChange={(e) => setGradeInput(e.target.value as PartGrade)}
                  className="ciq-ev-select"
                >
                  <option value="GENUINE">{t.ledgerGradeGenuine}</option>
                  <option value="OEM">{t.ledgerGradeOem}</option>
                  <option value="AFTERMARKET">{t.ledgerGradeAftermarket}</option>
                </select>
              </div>
            </div>

            <div className="ciq-ev-field">
              <label htmlFor="ciq-part-vin" className="ciq-ev-field-label">
                {t.ledgerVinLabel}
              </label>
              <input
                id="ciq-part-vin"
                type="text"
                value={vinInput}
                onChange={(e) => setVinInput(e.target.value)}
                placeholder={t.ledgerVinPlaceholder}
                className="ciq-ev-input"
                maxLength={17}
              />
            </div>

            <button type="submit" className="ciq-ev-primary-btn">
              {t.ledgerAddBtn}
            </button>
          </form>

          {ledger.length === 0 ? (
            <p className="ciq-ev-empty">{t.ledgerEmpty}</p>
          ) : (
            <div className="ciq-ev-ledger-list">
              {ledger.map((item) => (
                <article key={item.event_uuid} className="ciq-ev-ledger-card">
                  <div className="ciq-ev-row-between">
                    <span
                      className={`ciq-ev-lane-chip ${
                        item.lane === "LANE_A"
                          ? "ciq-pill-lane-a"
                          : "ciq-pill-lane-b"
                      }`}
                    >
                      {item.lane === "LANE_A" ? "Lane A" : "Lane B"}
                    </span>
                    <code className="ciq-ev-uuid ciq-tabular">
                      {item.event_uuid}
                    </code>
                  </div>
                  <h4 className="ciq-ev-ledger-name">{item.partName}</h4>
                  <div className="ciq-ev-ledger-meta">
                    <span>{gradeLabel(item.grade)}</span>
                    {item.vinPrefix && (
                      <span className="ciq-tabular">VIN: {item.vinPrefix}</span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveLedgerItem(item.event_uuid)}
                      className="ciq-ev-remove-btn"
                    >
                      {t.ledgerRemove}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: EC-LICENSED CHARGERS & GHANA RAIL */}
      {activeTab === "chargers" && (
        <div className="ciq-ev-panel" role="tabpanel">
          <h3 className="ciq-ev-section-title">{t.chargersHeading}</h3>
          <p className="ciq-ev-muted">{t.chargersSubtitle}</p>

          <div className="ciq-ev-filter-row">
            {(
              [
                { id: "ALL", label: t.filterAll },
                { id: "DC_FAST", label: t.filterDc },
                { id: "AC_L2", label: t.filterAc },
                { id: "RAIL", label: t.filterRail },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={infraFilter === f.id}
                onClick={() => setInfraFilter(f.id)}
                className={
                  infraFilter === f.id
                    ? "ciq-ev-filter-pill is-active"
                    : "ciq-ev-filter-pill"
                }
              >
                {f.label}
              </button>
            ))}
          </div>

          <p className="ciq-ev-rail-banner ciq-tabular">{t.railFareNote}</p>

          <div className="ciq-ev-infra-grid">
            {filteredInfra.map((node) => {
              const mapsHref = `https://www.google.com/maps/search/?api=1&query=${node.lat},${node.lng}`;
              return (
                <article key={node.id} className="ciq-ev-infra-card">
                  <div className="ciq-ev-infra-head">
                    <h4>{node.name}</h4>
                    <span className="ciq-ev-spec-tag ciq-tabular">
                      {node.spec}
                    </span>
                  </div>
                  <p className="ciq-ev-muted">{node.location}</p>
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ciq-ev-map-link"
                  >
                    {t.openMaps} &rarr;
                  </a>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: 5-PLAYER ACCRA COMPACT */}
      {activeTab === "compact" && (
        <div className="ciq-ev-panel" role="tabpanel">
          <h3 className="ciq-ev-section-title">{t.compactHeading}</h3>
          <p className="ciq-ev-muted">{t.compactSubtitle}</p>
          <div className="ciq-ev-compact-grid">
            {(
              [
                { title: t.player1Title, body: t.player1Body },
                { title: t.player2Title, body: t.player2Body },
                { title: t.player3Title, body: t.player3Body },
                { title: t.player4Title, body: t.player4Body },
                { title: t.player5Title, body: t.player5Body },
              ] as const
            ).map((player) => (
              <article key={player.title} className="ciq-ev-compact-card">
                <h4>{player.title}</h4>
                <p>{player.body}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      <footer className="ciq-ev-footer">{t.offlineNotice}</footer>
    </section>
  );
}
