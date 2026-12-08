"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ACCRA_CHARGERS,
  ChargerStatus,
  ConnectorType,
  EV_FAULT_MATRIX,
  EV_MODELS_IN_GHANA,
  INITIAL_PARTS_LEDGER,
  PartsDemandEntry,
  TriageLane,
} from "../lib/accraOperationsData";

type HubPane = "triage" | "parts_chargers" | "compact";
type CompactRole = "street" | "driver" | "entrepreneur" | "policy" | "researcher";

const PARTS_KEY = "ciq_accra_parts_ledger_v1";
const STATUS_KEY = "ciq_accra_charger_status_v1";

function downloadText(filename: string, content: string, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

interface CarbonIQAccraOperationsHubProps {
  onSelectTab: (tab: string) => void;
}

export default function CarbonIQAccraOperationsHub({
  onSelectTab,
}: CarbonIQAccraOperationsHubProps) {
  const [pane, setPane] = useState<HubPane>("triage");

  // Pane 1: Driver EV Breakdown Triage
  const [selectedModel, setSelectedModel] = useState(EV_MODELS_IN_GHANA[0]);
  const [selectedFaultId, setSelectedFaultId] = useState(EV_FAULT_MATRIX[0].id);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  // Pane 2: Parts Demand Ledger + Connector-Matched Chargers
  const [partsLedger, setPartsLedger] = useState<PartsDemandEntry[]>(INITIAL_PARTS_LEDGER);
  const [newPartModel, setNewPartModel] = useState(EV_MODELS_IN_GHANA[0]);
  const [newPartYear, setNewPartYear] = useState("2023");
  const [newPartName, setNewPartName] = useState("");
  const [newPartArea, setNewPartArea] = useState("Abossey Okai / Kaneshie");
  const [newPartLane, setNewPartLane] = useState<TriageLane>("ABOSSEY_OKAI");
  const [plugFilter, setPlugFilter] = useState<"ALL" | ConnectorType>("ALL");
  const [chargerStatuses, setChargerStatuses] = useState<Record<string, ChargerStatus>>(() => {
    const init: Record<string, ChargerStatus> = {};
    for (let i = 0; i < ACCRA_CHARGERS.length; i++) {
      init[ACCRA_CHARGERS[i].id] = ACCRA_CHARGERS[i].defaultStatus;
    }
    return init;
  });

  // Pane 3: 5-Player Accra Compact
  const [activeRole, setActiveRole] = useState<CompactRole>("driver");
  const [dailyKm, setDailyKm] = useState(180);
  const [ewasteKm, setEwasteKm] = useState(40);
  const [wasteBagsReady, setWasteBagsReady] = useState(6);

  useEffect(() => {
    try {
      const savedParts = window.localStorage.getItem(PARTS_KEY);
      if (savedParts) {
        const parsed = JSON.parse(savedParts);
        if (Array.isArray(parsed) && parsed.length > 0) setPartsLedger(parsed);
      }
      const savedStatus = window.localStorage.getItem(STATUS_KEY);
      if (savedStatus) {
        const parsedSt = JSON.parse(savedStatus);
        if (parsedSt && typeof parsedSt === "object") {
          setChargerStatuses((prev) => ({ ...prev, ...parsedSt }));
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const goTab = (id: string) => {
    onSelectTab(id);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", "#view=" + id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const persistParts = (next: PartsDemandEntry[]) => {
    setPartsLedger(next);
    try {
      window.localStorage.setItem(PARTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const updateChargerStatus = (id: string, status: ChargerStatus) => {
    const next = { ...chargerStatuses, [id]: status };
    setChargerStatuses(next);
    try {
      window.localStorage.setItem(STATUS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const activeFault = useMemo(
    () => EV_FAULT_MATRIX.find((f) => f.id === selectedFaultId) || EV_FAULT_MATRIX[0],
    [selectedFaultId]
  );

  const filteredChargers = useMemo(() => {
    if (plugFilter === "ALL") return ACCRA_CHARGERS;
    return ACCRA_CHARGERS.filter((c) => c.connectors.includes(plugFilter));
  }, [plugFilter]);

  const handleEscalateToLedger = () => {
    setNewPartModel(selectedModel);
    setNewPartName(activeFault.defaultMissingPart);
    setNewPartLane(activeFault.lane);
    setPane("parts_chargers");
  };

  const handleLogMissingPart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartName.trim()) return;
    const entry: PartsDemandEntry = {
      id: "PRT-ACC-" + String(200 + (partsLedger.length + 1) * 7),
      vehicleModel: newPartModel,
      year: newPartYear.trim() || "2023",
      partName: newPartName.trim(),
      lane: newPartLane,
      area: newPartArea.trim() || "Greater Accra",
      votes: 1,
      loggedAt: new Date().toISOString().slice(0, 10),
      status: "OPEN_DEMAND",
    };
    persistParts([entry, ...partsLedger]);
    setNewPartName("");
  };

  const handleVotePart = (id: string) => {
    persistParts(
      partsLedger.map((item) => (item.id === id ? { ...item, votes: item.votes + 1 } : item))
    );
  };

  const exportPartsCsv = () => {
    const header = "id,vehicle_model,year,part_name,triage_lane,area,driver_demand_votes,logged_at,status";
    const rows = partsLedger.map((p) => {
      const safeName = p.partName.replace(/"/g, '""');
      return (
        '"' + p.id + '","' + p.vehicleModel + '","' + p.year + '","' + safeName + '","' +
        p.lane + '","' + p.area + '",' + String(p.votes) + ',"' + p.loggedAt + '","' + p.status + '"'
      );
    });
    downloadText("accra-ev-parts-demand-ledger.csv", [header, ...rows].join("\n") + "\n", "text/csv");
  };

  const dieselFuelGhs = (dailyKm / 10) * 15.5;
  const evChargeGhs = dailyKm * 0.16 * 3.2;
  const dailySavingsGhs = dieselFuelGhs - evChargeGhs + dailyKm * (0.38 - 0.12);

  return (
    <section
      id="ciq-accra-operations-hub"
      className="ciq-grand-wrap"
      aria-labelledby="ciq-grand-heading"
    >
      <div className="ciq-grand-header">
        <div>
          <span className="ciq-grand-kicker">CarbonIQ Unified Operations | Accra Street-to-Policy Spine</span>
          <h2 id="ciq-grand-heading" className="ciq-grand-title">
            Solve Real Street Bottlenecks First -- Then Connect Every Player on One Ledger
          </h2>
          <p className="ciq-grand-muted">
            Practical tools for Uber/Bolt/Yango EV drivers, Abossey Okai parts dealers, households,
            company heads, policymakers, and researchers -- linked directly into CarbonIQ Earth, CSV
            Studio, QUBO Lab, CBAM, and EcoCycle.
          </p>
        </div>

        <div className="ciq-grand-tabs" role="tablist" aria-label="Accra Operations Modules">
          {(
            [
              ["triage", "1. Driver EV Triage (Abossey Okai vs HV)"],
              ["parts_chargers", "2. Parts Ledger & Plug Chargers"],
              ["compact", "3. The 5-Player Accra Compact"],
            ] as [HubPane, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={pane === id}
              data-active={pane === id ? "true" : "false"}
              onClick={() => setPane(id)}
              className="ciq-grand-tab"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* PANE 1: DRIVER EV TRIAGE */}
      {pane === "triage" && (
        <div className="ciq-grand-pane">
          <div className="ciq-grand-between">
            <div>
              <h3 className="ciq-grand-subhead">Breakdown Triage: What Goes to Abossey Okai vs. Certified EV Bay</h3>
              <p className="ciq-grand-muted">
                Pick your vehicle and symptom to get instant lane routing, a safety/fitment checklist,
                and 1-tap escalation into the Accra Parts Demand Ledger.
              </p>
            </div>
            <label className="ciq-grand-field" style={{ maxWidth: 320 }}>
              Vehicle Model
              <select value={selectedModel} onChange={(e) => setSelectedModel(e.target.value)}>
                {EV_MODELS_IN_GHANA.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="ciq-grand-fault-grid">
            {EV_FAULT_MATRIX.map((f) => (
              <button
                key={f.id}
                type="button"
                data-active={selectedFaultId === f.id ? "true" : "false"}
                onClick={() => setSelectedFaultId(f.id)}
                className="ciq-grand-fault-btn"
              >
                <span className={f.lane === "ABOSSEY_OKAI" ? "ciq-grand-badge ciq-gb-ok" : "ciq-grand-badge ciq-gb-hv"}>
                  {f.lane === "ABOSSEY_OKAI" ? "Lane A: Abossey Okai Safe" : "Lane B: Certified EV Bay"}
                </span>
                <strong>{f.label}</strong>
                <span className="ciq-grand-small">{f.symptoms}</span>
              </button>
            ))}
          </div>

          <div
            className={
              activeFault.lane === "ABOSSEY_OKAI"
                ? "ciq-grand-banner ciq-gb-lane-ok"
                : "ciq-grand-banner ciq-gb-lane-hv"
            }
          >
            <div className="ciq-grand-between">
              <div>
                <span className={activeFault.lane === "ABOSSEY_OKAI" ? "ciq-grand-badge ciq-gb-ok" : "ciq-grand-badge ciq-gb-hv"}>
                  {activeFault.lane === "ABOSSEY_OKAI"
                    ? "SAFE FOR ABOSSEY OKAI / STANDARD MECHANICAL SUPPLY"
                    : "HIGH-VOLTAGE SYSTEM -- DO NOT OPEN AT ROADSIDE FITTER"}
                </span>
                <h3 className="ciq-grand-subhead" style={{ marginTop: 6 }}>
                  {activeFault.label} -- {selectedModel}
                </h3>
              </div>
              <div className="ciq-grand-row">
                <span className="ciq-grand-badge ciq-gb-warn">Wait: {activeFault.typicalWait}</span>
                <span className="ciq-grand-badge ciq-gb-ok">{activeFault.costRangeGhs}</span>
              </div>
            </div>
            <p className="ciq-grand-muted" style={{ marginTop: 6 }}>{activeFault.whyThisLane}</p>
          </div>

          <div className="ciq-grand-grid-2">
            <div className="ciq-grand-box">
              <h4>Driver Fitment &amp; Safety Checklist</h4>
              <ul className="ciq-grand-list">
                {activeFault.checklist.map((step, i) => {
                  const key = activeFault.id + "-" + String(i);
                  return (
                    <li key={key}>
                      <label className="ciq-grand-check">
                        <input
                          type="checkbox"
                          checked={!!checkedSteps[key]}
                          onChange={(e) =>
                            setCheckedSteps((prev) => ({ ...prev, [key]: e.target.checked }))
                          }
                        />
                        <span style={{ textDecoration: checkedSteps[key] ? "line-through" : "none" }}>
                          {step}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="ciq-grand-box">
              <h4>Verified Accra Routing &amp; Next Actions</h4>
              {activeFault.recommendedHubs.map((h) => (
                <div key={h.name} className="ciq-grand-hub-item">
                  <strong>{h.name}</strong>
                  <div className="ciq-grand-small">{h.location} | <strong>{h.contact}</strong></div>
                  <div className="ciq-grand-small">{h.note}</div>
                </div>
              ))}
              <div className="ciq-grand-row">
                <button type="button" onClick={handleEscalateToLedger} className="ciq-grand-btn ciq-gbtn-primary">
                  Part Missing in Accra? Log Demand -&gt;
                </button>
                <button type="button" onClick={() => goTab("map")} className="ciq-grand-btn">
                  Open 3D Earth &amp; Corridors
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PANE 2: PARTS DEMAND LEDGER & CONNECTOR-MATCHED CHARGERS */}
      {pane === "parts_chargers" && (
        <div className="ciq-grand-pane">
          <div className="ciq-grand-between">
            <div>
              <h3 className="ciq-grand-subhead">Accra EV Spare-Parts Demand Ledger (For Dealers &amp; Fleets)</h3>
              <p className="ciq-grand-muted">
                Every driver vote aggregates into an exportable CSV demand signal so Abossey Okai
                importers and fleet depots know exactly which EV wear-parts to stock.
              </p>
            </div>
            <button type="button" onClick={exportPartsCsv} className="ciq-grand-btn ciq-gbtn-green">
              Export Parts Demand (.csv)
            </button>
          </div>

          <form onSubmit={handleLogMissingPart} className="ciq-grand-row" style={{ alignItems: "flex-end" }}>
            <label className="ciq-grand-field">
              Vehicle Model
              <select value={newPartModel} onChange={(e) => setNewPartModel(e.target.value)}>
                {EV_MODELS_IN_GHANA.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </label>
            <label className="ciq-grand-field" style={{ maxWidth: 92 }}>
              Year
              <input value={newPartYear} onChange={(e) => setNewPartYear(e.target.value)} />
            </label>
            <label className="ciq-grand-field">
              Missing Part Name
              <input
                value={newPartName}
                onChange={(e) => setNewPartName(e.target.value)}
                placeholder="e.g. Front strut mount / GB/T charge relay"
                required
              />
            </label>
            <label className="ciq-grand-field" style={{ maxWidth: 185 }}>
              Service Lane
              <select value={newPartLane} onChange={(e) => setNewPartLane(e.target.value as TriageLane)}>
                <option value="ABOSSEY_OKAI">Abossey Okai Mechanical</option>
                <option value="CERTIFIED_EV_BAY">Certified HV EV Bay</option>
              </select>
            </label>
            <label className="ciq-grand-field" style={{ maxWidth: 185 }}>
              Accra Zone
              <input value={newPartArea} onChange={(e) => setNewPartArea(e.target.value)} />
            </label>
            <button type="submit" className="ciq-grand-btn ciq-gbtn-primary">
              + Log Missing Part
            </button>
          </form>

          <div className="ciq-grand-table-wrap">
            <table className="ciq-grand-table">
              <thead>
                <tr>
                  <th>Part &amp; Vehicle</th>
                  <th>Lane</th>
                  <th>Zone</th>
                  <th>Driver Demand</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {partsLedger
                  .slice()
                  .sort((a, b) => b.votes - a.votes)
                  .map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.partName}</strong>
                        <div className="ciq-grand-small">
                          {item.vehicleModel} ({item.year}) | <code>{item.id}</code>
                        </div>
                      </td>
                      <td>
                        <span className={item.lane === "ABOSSEY_OKAI" ? "ciq-grand-badge ciq-gb-ok" : "ciq-grand-badge ciq-gb-hv"}>
                          {item.lane === "ABOSSEY_OKAI" ? "Abossey Okai" : "HV EV Bay"}
                        </span>
                      </td>
                      <td>{item.area}</td>
                      <td><strong>{item.votes} drivers</strong></td>
                      <td>
                        <button type="button" onClick={() => handleVotePart(item.id)} className="ciq-grand-btn">
                          +1 Need This Too
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="ciq-grand-divider" />

          <div className="ciq-grand-between">
            <div>
              <h3 className="ciq-grand-subhead">Connector-Matched Accra Chargers &amp; ECG Outage Flags</h3>
              <p className="ciq-grand-muted">
                Filter strictly by plug (GB/T vs. CCS2 vs. Type 2 vs. Swap) and flag live ECG feeder outages.
              </p>
            </div>
            <div className="ciq-grand-row">
              {(["ALL", "GB/T", "CCS2", "Type 2", "Swap"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  data-active={plugFilter === p ? "true" : "false"}
                  onClick={() => setPlugFilter(p)}
                  className="ciq-grand-pill"
                >
                  {p === "ALL" ? "All Plugs" : p}
                </button>
              ))}
            </div>
          </div>

          <div className="ciq-grand-grid-2">
            {filteredChargers.map((st) => {
              const currentStatus = chargerStatuses[st.id] || st.defaultStatus;
              return (
                <article key={st.id} className="ciq-grand-box">
                  <div className="ciq-grand-between">
                    <strong>{st.name}</strong>
                    <span
                      className={
                        currentStatus === "WORKING"
                          ? "ciq-grand-badge ciq-gb-ok"
                          : currentStatus === "ECG_OUTAGE"
                          ? "ciq-grand-badge ciq-gb-hv"
                          : "ciq-grand-badge ciq-gb-warn"
                      }
                    >
                      {currentStatus === "WORKING"
                        ? "Working"
                        : currentStatus === "ECG_OUTAGE"
                        ? "ECG Feeder Down"
                        : "Queue / Busy"}
                    </span>
                  </div>
                  <div className="ciq-grand-small">{st.area} | <strong>{st.powerKw}</strong></div>
                  <div className="ciq-grand-row">
                    {st.connectors.map((c) => (
                      <span key={c} className="ciq-grand-badge ciq-gb-ok">{c}</span>
                    ))}
                  </div>
                  <div className="ciq-grand-small">{st.backupNote}</div>
                  <div className="ciq-grand-row">
                    <span className="ciq-grand-small">Report:</span>
                    {(
                      [
                        ["WORKING", "Working"],
                        ["ECG_OUTAGE", "ECG Down"],
                        ["QUEUE", "Queue"],
                      ] as [ChargerStatus, string][]
                    ).map(([code, lbl]) => (
                      <button
                        key={code}
                        type="button"
                        data-active={currentStatus === code ? "true" : "false"}
                        onClick={() => updateChargerStatus(st.id, code)}
                        className="ciq-grand-pill"
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* PANE 3: THE 5-PLAYER ACCRA COMPACT */}
      {pane === "compact" && (
        <div className="ciq-grand-pane">
          <div className="ciq-grand-row" role="tablist" aria-label="Select stakeholder role">
            {(
              [
                ["street", "1. Guy on the Street"],
                ["driver", "2. Uber/Bolt/Yango & SmartTransyt"],
                ["entrepreneur", "3. Entrepreneurs & Fleet Heads"],
                ["policy", "4. Policymakers & Utilities"],
                ["researcher", "5. Researchers & Statisticians"],
              ] as [CompactRole, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                data-active={activeRole === id ? "true" : "false"}
                onClick={() => setActiveRole(id)}
                className="ciq-grand-pill"
              >
                {label}
              </button>
            ))}
          </div>

          {activeRole === "street" && (
            <div className="ciq-grand-grid-2">
              <div className="ciq-grand-box">
                <h4>Small Agreement: Zero-Burn Street Waste Batching</h4>
                <p className="ciq-grand-muted">
                  Instead of burning household rubbish behind the house when a Zoomlion truck delays,
                  neighbors pool ready bags so an <em>Aboboyaa</em>, Zoomlion contractor, or EcoCycle
                  collector sees one guaranteed profitable pickup.
                </p>
                <label className="ciq-grand-field">
                  Pooled Bags Ready on Your Street: <strong>{wasteBagsReady} bags (~{wasteBagsReady * 8} kg)</strong>
                  <input
                    type="range"
                    min={1}
                    max={20}
                    value={wasteBagsReady}
                    onChange={(e) => setWasteBagsReady(Number(e.target.value))}
                  />
                </label>
              </div>
              <div className="ciq-grand-box">
                <span className="ciq-grand-badge ciq-gb-ok">
                  {wasteBagsReady >= 5 ? "Batch Threshold Met -- Pickup Viable" : "Pool 5+ Bags to Trigger Dispatch"}
                </span>
                <div className="ciq-grand-kpi">{(wasteBagsReady * 8 * 9.8).toFixed(0)} g PM2.5 Soot Avoided</div>
                <p className="ciq-grand-muted">
                  Prevents {(wasteBagsReady * 8 * 1.45).toFixed(1)} kg CO2e of backyard open-burn smoke.
                </p>
                <div className="ciq-grand-row">
                  <a
                    href="https://eco-cycle-app-iota.vercel.app/scan"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ciq-grand-btn ciq-gbtn-green"
                  >
                    Scan &amp; Sort in EcoCycle â†—
                  </a>
                  <button type="button" onClick={() => goTab("mission")} className="ciq-grand-btn">
                    UN SDGs Impact
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeRole === "driver" && (
            <div className="ciq-grand-grid-2">
              <div className="ciq-grand-box">
                <h4>Small Agreement: EV Ride-Hail + Shared Street Intel</h4>
                <p className="ciq-grand-muted">
                  SmartTransyt electric <em>trotros</em> and Uber/Bolt/Yango EVs already cut fuel and
                  servicing costs (GHS 650/yr EVCare Pro benchmark). Pairing that with Abossey Okai
                  triage and ECG outage flags protects daily uptime.
                </p>
                <label className="ciq-grand-field">
                  Daily Ride-Hail Distance: <strong>{dailyKm} km/day</strong>
                  <input
                    type="range"
                    min={80}
                    max={300}
                    step={10}
                    value={dailyKm}
                    onChange={(e) => setDailyKm(Number(e.target.value))}
                  />
                </label>
              </div>
              <div className="ciq-grand-box">
                <span className="ciq-grand-badge ciq-gb-ok">Illustrative Daily EV Margin Edge</span>
                <div className="ciq-grand-kpi">+GHS {dailySavingsGhs.toFixed(0)} / day over diesel</div>
                <p className="ciq-grand-muted">
                  Fuel ~GHS {dieselFuelGhs.toFixed(0)} vs. Charging ~GHS {evChargeGhs.toFixed(0)}.
                </p>
                <div className="ciq-grand-row">
                  <button type="button" onClick={() => setPane("triage")} className="ciq-grand-btn ciq-gbtn-primary">
                    Open Breakdown Triage
                  </button>
                  <button type="button" onClick={() => goTab("map")} className="ciq-grand-btn">
                    3D Earth &amp; Corridors
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeRole === "entrepreneur" && (
            <div className="ciq-grand-grid-2">
              <div className="ciq-grand-box">
                <h4>1. Post-Styrofoam Craftsmanship (Jan 1, 2027 Ban)</h4>
                <p className="ciq-grand-muted">
                  EPA&apos;s EPS ban opens immediate demand across chop bars, hostels, and canteens.
                  Build durable local brands -- properly glazed ceramics, stainless returnable loops,
                  and unlined agri-fiber packs -- instead of unlabelled melamine bowls that leach into
                  boiling tomato stew/microwaves and carry zero scrap value.
                </p>
                <div className="ciq-grand-row">
                  <button type="button" onClick={() => goTab("corridors")} className="ciq-grand-btn">
                    CBAM &amp; Provenance Ledger
                  </button>
                </div>
              </div>
              <div className="ciq-grand-box">
                <h4>2. Whole-Chain E-Waste Haulage Integrity</h4>
                <p className="ciq-grand-muted">
                  Collecting EV e-waste with a diesel truck undercuts electric mobility gains:
                </p>
                <label className="ciq-grand-field">
                  E-Waste Round-Trip Haul: <strong>{ewasteKm} km</strong>
                  <input
                    type="range"
                    min={10}
                    max={140}
                    step={5}
                    value={ewasteKm}
                    onChange={(e) => setEwasteKm(Number(e.target.value))}
                  />
                </label>
                <p className="ciq-grand-muted">
                  Diesel truck: <strong>{(ewasteKm * 0.85).toFixed(1)} kg CO2e</strong> vs. EV van:{" "}
                  <strong>{(ewasteKm * 0.14).toFixed(1)} kg CO2e</strong> (84% cleaner chain).
                </p>
                <button type="button" onClick={() => goTab("csv")} className="ciq-grand-btn ciq-gbtn-primary">
                  Audit Fleet CSV Offline -&gt;
                </button>
              </div>
            </div>
          )}

          {activeRole === "policy" && (
            <div className="ciq-grand-grid-2">
              <div className="ciq-grand-box">
                <h4>Strategic Public EV Stations Like State Fuel Forecourts</h4>
                <p className="ciq-grand-muted">
                  Co-locating dual CCS2/GB/T chargers and swap bays at public forecourts and transit
                  anchors -- coordinated across Energy Commission, PURC, ECG/NEDCo, GSA, and EPA --
                  turns range anxiety into nationwide confidence.
                </p>
                <button type="button" onClick={() => goTab("lab")} className="ciq-grand-btn ciq-gbtn-primary">
                  Open Q-Energic QUBO Station Siting in Lab -&gt;
                </button>
              </div>
              <div className="ciq-grand-box">
                <h4>Downstream Packaging &amp; Air Surveillance</h4>
                <p className="ciq-grand-muted">
                  Zone-aggregated logs detect post-2027 packaging price surcharges, lined-paper
                  contamination, and calibrated coastal PM2.5 drift without exposing personal identities.
                </p>
                <button type="button" onClick={() => goTab("weather")} className="ciq-grand-btn">
                  Check 4-Model Weather &amp; RH
                </button>
              </div>
            </div>
          )}

          {activeRole === "researcher" && (
            <div className="ciq-grand-grid-2">
              <div className="ciq-grand-box">
                <h4>QUBO Station Siting &amp; Statistical Calibration</h4>
                <p className="ciq-grand-muted">
                  Runs exact Q-Energic station-siting QUBO (GECCO 2026, DOI <code>10.1145/3795101.3814703</code>),
                  8-qubit routing QAOA, 30-qubit VPP Binary VCA, and Antithetic Monte Carlo coastal RH
                  calibration -- with 10 free local custom-file evaluation passes.
                </p>
                <div className="ciq-grand-row">
                  <button type="button" onClick={() => goTab("lab")} className="ciq-grand-btn ciq-gbtn-primary">
                    Open Research Lab -&gt;
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(new CustomEvent("ciq-open-specs-modal", { detail: { tab: "formats" } }))
                    }
                    className="ciq-grand-btn"
                  >
                    CSV/QUBO Schemas &amp; 10 Free Passes
                  </button>
                </div>
              </div>
              <div className="ciq-grand-box">
                <h4>Open-Data Feedback Loop</h4>
                <p className="ciq-grand-muted">
                  Export real missing-parts demand CSVs from Pane 2 and exact QUBO siting JSONs from
                  the Research Lab to bridge street reality straight into Python, PyMC, FQkit, or Qiskit.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
