import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = process.cwd();

function writeUtf8(relPath, content) {
  const full = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  const clean = content.replace(/^\r?\n/, "").replace(/\r\n/g, "\n").trimEnd() + "\n";
  fs.writeFileSync(full, clean, "utf8");
  console.log("[OK] Wrote " + relPath);
}

// Verify we are inside carboniq-web
const tabPath = path.join(ROOT, "src", "components", "CarbonIQTabbedWorkspace.tsx");
if (!fs.existsSync(tabPath)) {
  console.error("[ERROR] Run this script inside C:\\Projects\\carboniq-web (CarbonIQTabbedWorkspace.tsx not found).");
  process.exit(1);
}

// Backups for guaranteed clean rollback if TypeScript or build fails
const backups = [];
function backupFile(fullPath) {
  if (fs.existsSync(fullPath)) {
    const bakPath = fullPath + ".bak_grand";
    fs.copyFileSync(fullPath, bakPath);
    backups.push({ orig: fullPath, bak: bakPath });
  }
}

function restoreBackups() {
  for (let i = 0; i < backups.length; i++) {
    const b = backups[i];
    if (fs.existsSync(b.bak)) {
      fs.copyFileSync(b.bak, b.orig);
      fs.unlinkSync(b.bak);
    }
  }
}

function clearBackups() {
  for (let i = 0; i < backups.length; i++) {
    if (fs.existsSync(backups[i].bak)) fs.unlinkSync(backups[i].bak);
  }
}

// Determine active stylesheet target
const calmCssPath = path.join(ROOT, "src", "styles", "carboniq-clean-calm.css");
const globalsCssPath = path.join(ROOT, "src", "app", "globals.css");
const cssTarget = fs.existsSync(calmCssPath) ? calmCssPath : globalsCssPath;

backupFile(tabPath);
backupFile(cssTarget);

const readmePath = path.join(ROOT, "README.md");
const readmePreBackup = path.join(ROOT, "README.pre_grand_backup.md");
if (fs.existsSync(readmePath) && !fs.existsSync(readmePreBackup)) {
  fs.copyFileSync(readmePath, readmePreBackup);
  console.log("[OK] Saved original README.md to README.pre_grand_backup.md");
}

try {
  // -------------------------------------------------------------------------
  // 1. Write Grounded Accra Operational Data & Exact Q-Energic Siting Engine
  // -------------------------------------------------------------------------
  writeUtf8(
    "src/lib/accraOperationsData.ts",
    `
export type TriageLane = "ABOSSEY_OKAI" | "CERTIFIED_EV_BAY";
export type ConnectorType = "GB/T" | "CCS2" | "Type 2" | "Swap";
export type ChargerStatus = "WORKING" | "ECG_OUTAGE" | "QUEUE";

export interface EvFaultRule {
  id: string;
  label: string;
  symptoms: string;
  lane: TriageLane;
  typicalWait: string;
  costRangeGhs: string;
  whyThisLane: string;
  checklist: string[];
  recommendedHubs: { name: string; location: string; contact: string; note: string }[];
  defaultMissingPart: string;
}

export interface ChargerStation {
  id: string;
  name: string;
  area: string;
  powerKw: string;
  connectors: ConnectorType[];
  operatorType: string;
  backupNote: string;
  defaultStatus: ChargerStatus;
}

export interface PartsDemandEntry {
  id: string;
  vehicleModel: string;
  year: string;
  partName: string;
  lane: TriageLane;
  area: string;
  votes: number;
  loggedAt: string;
  status: "OPEN_DEMAND" | "STOCK_REQUESTED";
}

export interface SitingCandidate {
  id: number;
  code: string;
  name: string;
  corridor: string;
  feeder: "ECG_CENTRAL" | "ECG_EAST_SPINTEX" | "ECG_NORTH_N4" | "ECG_WEST_MALLAM";
  capexUnits: number;
  demandScore: number;
  equityScore: number;
  powerKw: number;
  plugSpec: string;
  anchorType: string;
}

export interface SitingSolution {
  selectedIds: number[];
  selectedSites: SitingCandidate[];
  bitstring: string;
  energy: number;
  totalDemandCovered: number;
  totalCapexUnits: number;
  totalPowerKw: number;
  feederLoads: Record<string, { loadKw: number; capKw: number; overloaded: boolean }>;
  evaluatedStates: number;
}

export const EV_MODELS_IN_GHANA: string[] = [
  "BYD Dolphin / Seagull (GB/T or CCS2)",
  "BYD E2 / Qin Plus EV (GB/T)",
  "Hyundai Kona / Ioniq EV (CCS2)",
  "Kia Niro EV / EV6 (CCS2)",
  "MG4 / MG ZS EV (CCS2)",
  "Nissan Leaf (Type 2 / CHAdeMO)",
  "Wuling / Dongfeng Ride-Hail EV (GB/T)",
  "SmartTransyt Electric Minibus (Trotro)",
  "Kofa / SolarTaxi Electric Bike / Tricycle (Swap)",
];

export const EV_FAULT_MATRIX: EvFaultRule[] = [
  {
    id: "suspension",
    label: "Suspension, Shocks, Ball Joints & Link Bars",
    symptoms: "Knocking sound over potholes, pulling to one side, uneven tyre wear",
    lane: "ABOSSEY_OKAI",
    typicalWait: "Same day (2-5 hours)",
    costRangeGhs: "GHS 350 - 1,800 (parts + fitting)",
    whyThisLane:
      "EV suspension, lower arms, bushings, and hub bearings are 100% mechanical with zero high-voltage involvement. Drivers do not need to park for weeks when dimensions match locally.",
    checklist: [
      "Snap a clear photo of the VIN / chassis plate inside the driver door or windshield.",
      "Remove or photograph the worn ball joint / link bar with a reference bolt before going to Abossey Okai.",
      "Compare 2-3 written quotes by Genuine, OEM, and Aftermarket grade.",
      "Remind the fitter: NEVER place a floor jack under the flat HV battery tray -- use reinforced pinch-weld jack points only.",
    ],
    recommendedHubs: [
      {
        name: "Abossey Okai Mechanical Parts Dealers",
        location: "Abossey Okai, Accra",
        contact: "In-person VIN / sample match",
        note: "Suspension arms, bushes, link bars, shock absorbers",
      },
      {
        name: "EVCare Pro (ST Mobility)",
        location: "Accra Service Centres",
        contact: "+233 30 296 2256 | solartaxi.co",
        note: "Alternative if EV weight-rated struts or alignment specs are required",
      },
    ],
    defaultMissingPart: "Front Lower Control Arm / Ball Joint Assembly",
  },
  {
    id: "brakes_tyres",
    label: "Brake Pads, Rotors, Tyres & Alignment",
    symptoms: "Squealing brakes, longer stopping distance, worn treads, steering vibration",
    lane: "ABOSSEY_OKAI",
    typicalWait: "1-3 hours",
    costRangeGhs: "GHS 250 - 1,500",
    whyThisLane:
      "Regenerative braking makes EV brake pads last 2-3x longer than diesel cars, and when they finally wear out, pad swaps and XL load-rated tyres are ordinary mechanical work.",
    checklist: [
      "Confirm tyre load index (XL / Extra Load) because EVs are heavier than petrol equivalents.",
      "Match brake pad backing plate shape directly against the old pads at Abossey Okai.",
      "Do not force electronic parking brake calipers back without OBD-II service retract mode.",
    ],
    recommendedHubs: [
      {
        name: "Abossey Okai Brake & Tyre Lanes",
        location: "Abossey Okai / Kaneshie",
        contact: "Sample-matched pads & XL tyres",
        note: "Standard friction & wheel alignment work",
      },
      {
        name: "EVCare Pro Annual Service (GHS 650/yr)",
        location: "Accra / Kumasi / Takoradi",
        contact: "+233 30 296 2256",
        note: "Includes brake service + battery health + software update",
      },
    ],
    defaultMissingPart: "Ceramic Front Brake Pads (EV Spec)",
  },
  {
    id: "aux_12v",
    label: "12V Auxiliary Battery Dead (Car Won't Wake Up)",
    symptoms: "Dashboard dark, doors will not unlock, relays clicking even when main battery has charge",
    lane: "ABOSSEY_OKAI",
    typicalWait: "30-90 minutes",
    costRangeGhs: "GHS 700 - 1,600",
    whyThisLane:
      "Every EV still uses a standard 12V car battery to boot its computers and close the main high-voltage contactors. Replacing a dead 12V unit is a fast local swap.",
    checklist: [
      "Check terminal polarity (L vs. R) and Ah rating printed on the old 12V battery.",
      "Verify with a multimeter (< 11.8V confirms dead 12V, not a dead main traction pack).",
      "NEVER jump-start a petrol car from an EV 12V system -- replace or gently boost the EV 12V only.",
    ],
    recommendedHubs: [
      {
        name: "Abossey Okai / Authorized 12V Battery Dealers",
        location: "Accra-wide",
        contact: "Exact Ah & terminal match",
        note: "AGM / EFB 12V batteries widely stocked in Accra",
      },
    ],
    defaultMissingPart: "12V AGM Auxiliary Battery (45Ah)",
  },
  {
    id: "charging_port",
    label: "Won't Charge / GB/T or CCS2 Port Lock Fault",
    symptoms: "Charger clicks and stops, plug stuck in port, Charging System Error on dash",
    lane: "CERTIFIED_EV_BAY",
    typicalWait: "Same day diagnostics",
    costRangeGhs: "GHS 250 - 2,200",
    whyThisLane:
      "Charging faults involve communication handshake pins (CP/PP), high-voltage contactors, or onboard charger (OBC) relays -- roadside rewiring risks burning the OBC or causing arc shock.",
    checklist: [
      "First rule out an ECG feeder outage or plug mismatch (GB/T vs. CCS2 adapter lock).",
      "Test at a second verified hub (e.g. IJANU 60 kW Dual CCS2/GB/T) to isolate car vs. station fault.",
      "Photograph the exact dashboard error code and charger screen before heading to the EV bay.",
    ],
    recommendedHubs: [
      {
        name: "EVCare Pro (ST Mobility)",
        location: "Accra / Kumasi / Takoradi / Tamale",
        contact: "+233 30 296 2256 | evcarepro.com",
        note: "EV diagnostics, OBC checks & software updates",
      },
      {
        name: "IJANU 60 kW Dual Test Point",
        location: "Dizengoff Complex, Industrial Area",
        contact: "Energy Commission listed hub",
        note: "Dual CCS2 & GB/T verification",
      },
    ],
    defaultMissingPart: "GB/T to CCS2 Active Adapter / Charge Port Actuator",
  },
  {
    id: "hv_inverter",
    label: "High-Voltage Battery / Inverter / Thermal Warning",
    symptoms: "Red triangle or turtle mode, sudden range drop, loud cooling pump, orange HV warning",
    lane: "CERTIFIED_EV_BAY",
    typicalWait: "1-3 days (or parts order)",
    costRangeGhs: "Diagnostic from GHS 300; varies by module",
    whyThisLane:
      "Traction packs run at 350V-800V DC (lethal shock hazard). Untrained tampering breaks cell balance and causes weeks of downtime. Always isolate at a certified insulated-tool EV bay.",
    checklist: [
      "Do NOT allow any roadside fitter to cut or probe orange high-voltage harnesses.",
      "Check battery coolant reservoir visually (never open hot) -- low coolant triggers safe turtle mode.",
      "Ask for an OBD/BMS cell-voltage printout; if a relay, sensor, or pump is out of stock, log it in Parts Ledger immediately.",
    ],
    recommendedHubs: [
      {
        name: "EVCare Pro -- ST Mobility Certified EV Bay",
        location: "Accra (4 national centres)",
        contact: "+233 30 296 2256 | enquiry@solartaxi.co",
        note: "Certified HV diagnostics, battery health & fleet plans",
      },
    ],
    defaultMissingPart: "HV Battery Coolant Pump / BMS Contactor Relay",
  },
  {
    id: "body_ac",
    label: "AC Blower, Cabin Filter, Wipers, Mirrors & Glass",
    symptoms: "Weak AC airflow, cracked mirror, worn wipers, bumper clip damage",
    lane: "ABOSSEY_OKAI",
    typicalWait: "1-4 hours",
    costRangeGhs: "GHS 150 - 1,200",
    whyThisLane:
      "Cabin filters, wiper blades, mirrors, and glass are standard body/cabin work -- except EV electric AC compressors strictly require non-conductive POE oil (never ordinary PAG oil).",
    checklist: [
      "For AC regas: strictly verify non-conductive POE oil -- ordinary PAG oil causes HV insulation faults.",
      "Match cabin filter size and mirror harness plug directly at Abossey Okai.",
    ],
    recommendedHubs: [
      {
        name: "Abossey Okai Body & Glass Lanes",
        location: "Abossey Okai, Accra",
        contact: "Sample-matched glass & trim",
        note: "Cabin filters, glass, lamps & bumper clips",
      },
      {
        name: "EVCare Pro (for HV Electric AC Compressor / POE Oil)",
        location: "Accra Service Centres",
        contact: "+233 30 296 2256",
        note: "Use certified EV bay for HV compressor service",
      },
    ],
    defaultMissingPart: "EV Electric AC Compressor (POE Oil Spec) / Side Mirror",
  },
];

export const ACCRA_CHARGERS: ChargerStation[] = [
  {
    id: "ijanu-dizengoff",
    name: "IJANU 60 kW DC Fast Charger",
    area: "Dizengoff Complex, Industrial Area, Accra",
    powerKw: "60 kW DC (Level 3)",
    connectors: ["CCS2", "GB/T"],
    operatorType: "Energy Commission Public Listing",
    backupNote: "Dual CCS2 + GB/T guns -- key fast top-up hub for Uber/Bolt/Yango EV drivers.",
    defaultStatus: "WORKING",
  },
  {
    id: "pobad-ac-mall",
    name: "POBAD Charging Station",
    area: "A&C Mall, East Legon, Accra",
    powerKw: "Level 2 AC",
    connectors: ["Type 2", "CCS2"],
    operatorType: "Energy Commission Public Listing",
    backupNote: "Handy for East Legon, Shiashie, and UG Legon shift breaks.",
    defaultStatus: "WORKING",
  },
  {
    id: "total-liberation",
    name: "TotalEnergies Forecourt Charger",
    area: "Total Fuel Station, Liberation Road, Airport Area",
    powerKw: "Level 2 AC",
    connectors: ["Type 2"],
    operatorType: "Fuel Forecourt Co-Location (EC Listed)",
    backupNote: "Working model for co-locating EV chargers at major Accra fuel stations.",
    defaultStatus: "WORKING",
  },
  {
    id: "palace-spintex",
    name: "Porsche Charging Station -- Palace Mall",
    area: "Spintex Road, Accra",
    powerKw: "Level 2 AC",
    connectors: ["Type 2"],
    operatorType: "Commercial Mall Hub (EC Listed)",
    backupNote: "Serves the Spintex-Tema commuter and ride-hail corridor.",
    defaultStatus: "QUEUE",
  },
  {
    id: "kempinski-central",
    name: "Porsche Charging Station -- Kempinski",
    area: "Kempinski Hotel Parking Lot, Ministries / Central Accra",
    powerKw: "Level 2 AC",
    connectors: ["Type 2"],
    operatorType: "Central Business District Hub (EC Listed)",
    backupNote: "Close to Ministries, Osu, and Central Accra offices.",
    defaultStatus: "WORKING",
  },
  {
    id: "kofa-swap-accra",
    name: "Kofa Swap & Go Network (33 Accra Stations)",
    area: "Greater Accra Metro (33 Active Swap Points)",
    powerKw: "2-Min Kore2 Swap (2.3 kWh)",
    connectors: ["Swap"],
    operatorType: "Battery-as-a-Service Swap Network",
    backupNote: "Zero charge wait for 2/3-wheel riders; packs also back up ECG outages.",
    defaultStatus: "WORKING",
  },
];

export const INITIAL_PARTS_LEDGER: PartsDemandEntry[] = [
  {
    id: "PRT-ACC-101",
    vehicleModel: "BYD Dolphin / Seagull (GB/T or CCS2)",
    year: "2023",
    partName: "Front Lower Control Arm Bushing & Ball Joint",
    lane: "ABOSSEY_OKAI",
    area: "Kaneshie / Abossey Okai",
    votes: 14,
    loggedAt: "2026-12-04",
    status: "STOCK_REQUESTED",
  },
  {
    id: "PRT-ACC-102",
    vehicleModel: "BYD E2 / Qin Plus EV (GB/T)",
    year: "2022",
    partName: "GB/T to CCS2 Certified Fast-Charge Adapter",
    lane: "CERTIFIED_EV_BAY",
    area: "Industrial Area / Circle",
    votes: 19,
    loggedAt: "2026-12-05",
    status: "OPEN_DEMAND",
  },
  {
    id: "PRT-ACC-103",
    vehicleModel: "Hyundai Kona / Ioniq EV (CCS2)",
    year: "2021",
    partName: "Charge Port Locking Actuator Pin",
    lane: "CERTIFIED_EV_BAY",
    area: "East Legon / Spintex",
    votes: 8,
    loggedAt: "2026-12-05",
    status: "OPEN_DEMAND",
  },
  {
    id: "PRT-ACC-104",
    vehicleModel: "SmartTransyt Electric Minibus (Trotro)",
    year: "2024",
    partName: "Heavy-Duty Rear Brake Pads (Regen Spec)",
    lane: "ABOSSEY_OKAI",
    area: "Madina / Adenta",
    votes: 11,
    loggedAt: "2026-12-06",
    status: "STOCK_REQUESTED",
  },
];

export const SITING_CANDIDATES: SitingCandidate[] = [
  {
    id: 0,
    code: "S1",
    name: "Circle / Kwame Nkrumah Interchange GOIL Anchor",
    corridor: "Central / Ring Rd",
    feeder: "ECG_CENTRAL",
    capexUnits: 14,
    demandScore: 96,
    equityScore: 84,
    powerKw: 120,
    plugSpec: "Dual 60kW CCS2+GB/T",
    anchorType: "State Fuel Forecourt",
  },
  {
    id: 1,
    code: "S2",
    name: "Madina Zongo Junction Transit Hub",
    corridor: "N4 Adenta-Legon",
    feeder: "ECG_NORTH_N4",
    capexUnits: 12,
    demandScore: 91,
    equityScore: 95,
    powerKw: 120,
    plugSpec: "Dual 60kW + Swap",
    anchorType: "Trotro / SmartTransyt Terminal",
  },
  {
    id: 2,
    code: "S3",
    name: "Kaneshie / Abossey Okai Mobility Hub",
    corridor: "West / Graphic Rd",
    feeder: "ECG_WEST_MALLAM",
    capexUnits: 11,
    demandScore: 88,
    equityScore: 92,
    powerKw: 90,
    plugSpec: "60kW Dual + EV Bay Link",
    anchorType: "Parts & Driver Hub",
  },
  {
    id: 3,
    code: "S4",
    name: "Spintex / Tetteh Quarshie Interchange",
    corridor: "East / Airport-Spintex",
    feeder: "ECG_EAST_SPINTEX",
    capexUnits: 15,
    demandScore: 94,
    equityScore: 76,
    powerKw: 120,
    plugSpec: "Dual 60kW CCS2+GB/T",
    anchorType: "Commercial Forecourt",
  },
  {
    id: 4,
    code: "S5",
    name: "Tema Motorway / Ashaiman Rail Feeder",
    corridor: "Tema-Mpakadan Rail",
    feeder: "ECG_EAST_SPINTEX",
    capexUnits: 13,
    demandScore: 85,
    equityScore: 90,
    powerKw: 90,
    plugSpec: "60kW Dual + Solar Buffer",
    anchorType: "GRDA Rail Feeder",
  },
  {
    id: 5,
    code: "S6",
    name: "Mallam / Kasoa Highway Gateway",
    corridor: "West Commuter Belt",
    feeder: "ECG_WEST_MALLAM",
    capexUnits: 12,
    demandScore: 89,
    equityScore: 94,
    powerKw: 120,
    plugSpec: "Dual 60kW + Swap",
    anchorType: "State Fuel Forecourt",
  },
  {
    id: 6,
    code: "S7",
    name: "Achimota New Station / Dome Corridor",
    corridor: "N6 North-West",
    feeder: "ECG_NORTH_N4",
    capexUnits: 10,
    demandScore: 82,
    equityScore: 88,
    powerKw: 90,
    plugSpec: "60kW Dual + Swap",
    anchorType: "Public Transit Terminal",
  },
  {
    id: 7,
    code: "S8",
    name: "Osu / Liberation Rd Airport Corridor",
    corridor: "CBD / Airport",
    feeder: "ECG_CENTRAL",
    capexUnits: 16,
    demandScore: 87,
    equityScore: 68,
    powerKw: 90,
    plugSpec: "Dual 60kW CCS2+GB/T",
    anchorType: "State Fuel Forecourt",
  },
];

const REDUNDANT_PAIRS: [number, number][] = [
  [0, 7],
  [3, 4],
  [1, 6],
  [2, 5],
];

export function solveQEnergicSiting(
  targetStationsK: number,
  feederCapKw: number,
  equityWeight: number
): SitingSolution {
  const n = SITING_CANDIDATES.length;
  const totalStates = 1 << n;
  const lambdaK = 420;
  const lambdaGrid = 3.5;
  const lambdaPair = 42;

  let bestMask = 0;
  let bestEnergy = Number.POSITIVE_INFINITY;

  for (let mask = 0; mask < totalStates; mask++) {
    let count = 0;
    let linearTerm = 0;
    const feederKw: Record<string, number> = {
      ECG_CENTRAL: 0,
      ECG_EAST_SPINTEX: 0,
      ECG_NORTH_N4: 0,
      ECG_WEST_MALLAM: 0,
    };

    for (let i = 0; i < n; i++) {
      if ((mask >> i) & 1) {
        const s = SITING_CANDIDATES[i];
        count += 1;
        linearTerm += s.capexUnits * 2.4 - s.demandScore * 1.15 - s.equityScore * equityWeight;
        feederKw[s.feeder] += s.powerKw;
      }
    }

    const countPenalty = lambdaK * Math.pow(count - targetStationsK, 2);

    let gridPenalty = 0;
    const loads = Object.values(feederKw);
    for (let idx = 0; idx < loads.length; idx++) {
      if (loads[idx] > feederCapKw) {
        gridPenalty += lambdaGrid * Math.pow(loads[idx] - feederCapKw, 2);
      }
    }

    let pairPenalty = 0;
    for (let p = 0; p < REDUNDANT_PAIRS.length; p++) {
      const a = REDUNDANT_PAIRS[p][0];
      const b = REDUNDANT_PAIRS[p][1];
      if (((mask >> a) & 1) && ((mask >> b) & 1)) {
        pairPenalty += lambdaPair;
      }
    }

    const energy = linearTerm + countPenalty + gridPenalty + pairPenalty;
    if (energy < bestEnergy) {
      bestEnergy = energy;
      bestMask = mask;
    }
  }

  const selectedIds: number[] = [];
  const selectedSites: SitingCandidate[] = [];
  const feederLoads: Record<string, { loadKw: number; capKw: number; overloaded: boolean }> = {
    ECG_CENTRAL: { loadKw: 0, capKw: feederCapKw, overloaded: false },
    ECG_EAST_SPINTEX: { loadKw: 0, capKw: feederCapKw, overloaded: false },
    ECG_NORTH_N4: { loadKw: 0, capKw: feederCapKw, overloaded: false },
    ECG_WEST_MALLAM: { loadKw: 0, capKw: feederCapKw, overloaded: false },
  };

  let totalDemandCovered = 0;
  let totalCapexUnits = 0;
  let totalPowerKw = 0;

  for (let i = 0; i < n; i++) {
    if ((bestMask >> i) & 1) {
      const s = SITING_CANDIDATES[i];
      selectedIds.push(i);
      selectedSites.push(s);
      totalDemandCovered += s.demandScore;
      totalCapexUnits += s.capexUnits;
      totalPowerKw += s.powerKw;
      feederLoads[s.feeder].loadKw += s.powerKw;
    }
  }

  const feederKeys = Object.keys(feederLoads);
  for (let k = 0; k < feederKeys.length; k++) {
    const fk = feederKeys[k];
    feederLoads[fk].overloaded = feederLoads[fk].loadKw > feederCapKw;
  }

  const bitstring = Array.from({ length: n }, (_, i) => ((bestMask >> i) & 1).toString()).join("");

  return {
    selectedIds,
    selectedSites,
    bitstring,
    energy: bestEnergy,
    totalDemandCovered,
    totalCapexUnits,
    totalPowerKw,
    feederLoads,
    evaluatedStates: totalStates,
  };
}
`
  );

  // -------------------------------------------------------------------------
  // 2. Write Unified Home Operations Hub (Triage + Parts/Chargers + Compact)
  // -------------------------------------------------------------------------
  writeUtf8(
    "src/components/CarbonIQAccraOperationsHub.tsx",
    `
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
      loggedAt: "2026-12-06",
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
    downloadText("accra-ev-parts-demand-ledger.csv", [header, ...rows].join("\\n") + "\\n", "text/csv");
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
                    Scan &amp; Sort in EcoCycle ↗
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
`
  );

  // -------------------------------------------------------------------------
  // 3. Write Q-Energic QUBO Public EV Station Siting Panel (Mounted in #view=lab)
  // -------------------------------------------------------------------------
  writeUtf8(
    "src/components/CarbonIQQuboSitingPanel.tsx",
    `
"use client";

import React, { useMemo, useState } from "react";
import { SITING_CANDIDATES, solveQEnergicSiting } from "../lib/accraOperationsData";

function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2) + "\\n"], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function CarbonIQQuboSitingPanel() {
  const [targetK, setTargetK] = useState(4);
  const [feederCapKw, setFeederCapKw] = useState(180);
  const [equityWeight, setEquityWeight] = useState(0.65);

  const solution = useMemo(
    () => solveQEnergicSiting(targetK, feederCapKw, equityWeight),
    [targetK, feederCapKw, equityWeight]
  );

  const feederSummary = Object.entries(solution.feederLoads)
    .map(([k, v]) => k.replace("ECG_", "") + ": " + String(v.loadKw) + "/" + String(v.capKw) + "kW")
    .join(" | ");

  const anyOverloaded = Object.values(solution.feederLoads).some((f) => f.overloaded);

  const handleExport = () => {
    downloadJson("accra-q-energic-ev-siting.json", {
      schema: "carboniq.q-energic-siting.v1",
      reference_doi: "10.1145/3795101.3814703",
      target_stations_K: targetK,
      ecg_feeder_cap_kw: feederCapKw,
      equity_weight: equityWeight,
      exact_ground_state_bitstring: solution.bitstring,
      energy: Number(solution.energy.toFixed(3)),
      selected_stations: solution.selectedSites,
      feeder_loads: solution.feederLoads,
    });
  };

  return (
    <section
      id="ciq-q-energic-siting"
      className="ciq-grand-wrap"
      aria-labelledby="ciq-siting-heading"
    >
      <div className="ciq-grand-between">
        <div>
          <span className="ciq-grand-kicker">Q-Energic Microgrid Adaptation | ACM GECCO 2026 (10.1145/3795101.3814703)</span>
          <h2 id="ciq-siting-heading" className="ciq-grand-title">
            Strategic Public EV Station &amp; Swap Hub Siting QUBO (Greater Accra)
          </h2>
          <p className="ciq-grand-muted">
            Places state-backed EV charging and battery-swap hubs across Accra forecourts and transit
            terminals using exact 2^8 = 256 binary optimization subject to ECG feeder headroom limits.
          </p>
        </div>
        <button type="button" onClick={handleExport} className="ciq-grand-btn ciq-gbtn-primary">
          Export Siting QUBO (.json)
        </button>
      </div>

      <div className="ciq-grand-row">
        <label className="ciq-grand-field">
          Stations to Deploy (K = {targetK})
          <input
            type="range"
            min={2}
            max={6}
            step={1}
            value={targetK}
            onChange={(e) => setTargetK(Number(e.target.value))}
          />
        </label>
        <label className="ciq-grand-field">
          ECG Feeder Headroom Cap ({feederCapKw} kW/feeder)
          <input
            type="range"
            min={120}
            max={260}
            step={10}
            value={feederCapKw}
            onChange={(e) => setFeederCapKw(Number(e.target.value))}
          />
        </label>
        <label className="ciq-grand-field">
          Corridor Equity Weight ({equityWeight.toFixed(2)})
          <input
            type="range"
            min={0.1}
            max={1.4}
            step={0.05}
            value={equityWeight}
            onChange={(e) => setEquityWeight(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="ciq-grand-grid-3">
        <div className="ciq-grand-box">
          <span className="ciq-grand-small">Exact 2^8 Ground State |x*&gt;</span>
          <div className="ciq-grand-kpi">|{solution.bitstring}&gt;</div>
          <span className="ciq-grand-small">
            H* = {solution.energy.toFixed(2)} ({solution.evaluatedStates} states)
          </span>
        </div>
        <div className="ciq-grand-box">
          <span className="ciq-grand-small">Selected Stations &amp; Peak Draw</span>
          <div className="ciq-grand-kpi">{solution.selectedSites.length} Hubs | {solution.totalPowerKw} kW</div>
          <span className="ciq-grand-small">Demand covered: {solution.totalDemandCovered}</span>
        </div>
        <div className="ciq-grand-box">
          <span className="ciq-grand-small">ECG Feeder Compliance</span>
          <div className="ciq-grand-kpi">{anyOverloaded ? "Upgrade Flagged" : "All Feeders Safe"}</div>
          <span className="ciq-grand-small">{feederSummary}</span>
        </div>
      </div>

      <div className="ciq-grand-table-wrap">
        <table className="ciq-grand-table">
          <thead>
            <tr>
              <th>Qubit</th>
              <th>Candidate Forecourt / Transit Anchor</th>
              <th>ECG Feeder</th>
              <th>Power &amp; Plugs</th>
              <th>Demand / Equity</th>
              <th>Decision</th>
            </tr>
          </thead>
          <tbody>
            {SITING_CANDIDATES.map((s) => {
              const picked = solution.selectedIds.includes(s.id);
              return (
                <tr key={s.id}>
                  <td><code>x[{s.id}]</code></td>
                  <td>
                    <strong>{s.name}</strong>
                    <div className="ciq-grand-small">{s.anchorType} | {s.corridor}</div>
                  </td>
                  <td>{s.feeder.replace("ECG_", "")}</td>
                  <td>{s.powerKw} kW | {s.plugSpec}</td>
                  <td>{s.demandScore} / {s.equityScore}</td>
                  <td>
                    <span className={picked ? "ciq-grand-badge ciq-gb-ok" : "ciq-grand-badge ciq-gb-warn"}>
                      {picked ? "BUILD (1)" : "Defer (0)"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
`
  );

  // -------------------------------------------------------------------------
  // 4. Append Clean Theme-Synced Styles to carboniq-clean-calm.css (or globals)
  // -------------------------------------------------------------------------
  let css = fs.readFileSync(cssTarget, "utf8");
  const mStart = "/* === GRAND ACCRA OPERATIONS & Q-ENERGIC SITING START === */";
  const mEnd = "/* === GRAND ACCRA OPERATIONS & Q-ENERGIC SITING END === */";
  if (css.includes(mStart) && css.includes(mEnd)) {
    const i1 = css.indexOf(mStart);
    const i2 = css.indexOf(mEnd) + mEnd.length;
    css = (css.slice(0, i1).trimEnd() + "\n" + css.slice(i2).trimStart()).trimEnd();
  }

  const grandCss = `
${mStart}
.ciq-grand-wrap {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px 20px;
  border-radius: 10px;
  background: var(--ciq-calm-surface, #1c222d);
  color: var(--ciq-calm-ink, #f4f6fa);
  border: 1.5px solid var(--ciq-calm-border, rgba(148, 163, 184, 0.28));
}

.ciq-grand-header {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ciq-grand-kicker {
  display: inline-block;
  font-size: 11.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--ciq-calm-accent, #38bdf8);
  margin-bottom: 3px;
}

.ciq-grand-title {
  margin: 0 0 4px;
  font-size: clamp(1.18rem, 1.8vw, 1.5rem);
  font-weight: 750;
  line-height: 1.28;
  color: var(--ciq-calm-ink, #f4f6fa);
}

.ciq-grand-subhead {
  margin: 0 0 4px;
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--ciq-calm-ink, #f4f6fa);
}

.ciq-grand-muted {
  margin: 0;
  font-size: 14px;
  color: var(--ciq-calm-muted, #cbd5e1);
}

.ciq-grand-small {
  font-size: 12.5px;
  color: var(--ciq-calm-muted, #cbd5e1);
}

.ciq-grand-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.ciq-grand-tab {
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid var(--ciq-calm-border, rgba(148, 163, 184, 0.3));
  background: var(--ciq-calm-card, #222937);
  color: var(--ciq-calm-ink, #f4f6fa);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
}

.ciq-grand-tab[data-active="true"] {
  background: #0284c7;
  color: #ffffff;
  border-color: transparent;
}

.ciq-grand-pane {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.ciq-grand-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.ciq-grand-between {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.ciq-grand-grid-2 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
  gap: 12px;
}

.ciq-grand-grid-3 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
}

.ciq-grand-fault-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(215px, 1fr));
  gap: 8px;
}

.ciq-grand-fault-btn {
  text-align: left;
  padding: 10px 12px;
  border-radius: 7px;
  border: 1.5px solid var(--ciq-calm-border, rgba(148, 163, 184, 0.28));
  background: var(--ciq-calm-card, #222937);
  color: var(--ciq-calm-ink, #f4f6fa);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ciq-grand-fault-btn[data-active="true"] {
  border-color: var(--ciq-calm-accent, #38bdf8);
  background: var(--ciq-calm-hover, #293243);
}

.ciq-grand-banner {
  padding: 13px 15px;
  border-radius: 8px;
  border: 1px solid var(--ciq-calm-border, rgba(148, 163, 184, 0.28));
  border-left-width: 5px;
  background: var(--ciq-calm-card, #222937);
}

.ciq-gb-lane-ok { border-left-color: #10b981; }
.ciq-gb-lane-hv { border-left-color: #f43f5e; }

.ciq-grand-box {
  padding: 14px 15px;
  border-radius: 8px;
  background: var(--ciq-calm-card, #222937);
  border: 1px solid var(--ciq-calm-border, rgba(148, 163, 184, 0.26));
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ciq-grand-box h4 {
  margin: 0;
  font-size: 15px;
  color: var(--ciq-calm-ink, #f4f6fa);
}

.ciq-grand-hub-item {
  padding: 9px 11px;
  border-radius: 6px;
  border: 1px solid var(--ciq-calm-border, rgba(148, 163, 184, 0.25));
  background: var(--ciq-calm-surface, #1c222d);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ciq-grand-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 7px;
  font-size: 14px;
}

.ciq-grand-check {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  cursor: pointer;
}

.ciq-grand-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  width: fit-content;
}

.ciq-gb-ok { background: rgba(16, 185, 129, 0.16); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.45); }
.ciq-gb-hv { background: rgba(244, 63, 94, 0.16); color: #f43f5e; border: 1px solid rgba(244, 63, 94, 0.45); }
.ciq-gb-warn { background: rgba(245, 158, 11, 0.16); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.45); }

html[data-ciq-mode="light"] .ciq-gb-ok { color: #047857; }
html[data-ciq-mode="light"] .ciq-gb-hv { color: #be123c; }
html[data-ciq-mode="light"] .ciq-gb-warn { color: #b45309; }

.ciq-grand-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12.5px;
  font-weight: 600;
  flex: 1 1 170px;
}

.ciq-grand-field input,
.ciq-grand-field select {
  padding: 7px 10px;
  border-radius: 5px;
  border: 1px solid var(--ciq-calm-border, rgba(148, 163, 184, 0.35));
  background: var(--ciq-calm-surface, #1c222d);
  color: var(--ciq-calm-ink, #f4f6fa);
  font-size: 14px;
}

.ciq-grand-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 7px 12px;
  border-radius: 5px;
  border: 1px solid var(--ciq-calm-border, rgba(148, 163, 184, 0.35));
  background: var(--ciq-calm-surface, #1c222d);
  color: var(--ciq-calm-ink, #f4f6fa);
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.ciq-grand-btn:hover { background: var(--ciq-calm-hover, #293243); }
.ciq-gbtn-primary { background: #0284c7; color: #ffffff; border-color: transparent; }
.ciq-gbtn-green { background: #0f766e; color: #ffffff; border-color: transparent; }

.ciq-grand-pill {
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid var(--ciq-calm-border, rgba(148, 163, 184, 0.35));
  background: var(--ciq-calm-surface, #1c222d);
  color: var(--ciq-calm-ink, #f4f6fa);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.ciq-grand-pill[data-active="true"] {
  background: #0284c7;
  color: #ffffff;
  border-color: transparent;
}

.ciq-grand-kpi {
  font-size: 1.38rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: var(--ciq-calm-ink, #f4f6fa);
}

.ciq-grand-divider {
  height: 1px;
  background: var(--ciq-calm-border, rgba(148, 163, 184, 0.24));
  margin: 4px 0;
}

.ciq-grand-table-wrap { width: 100%; overflow-x: auto; }
.ciq-grand-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
  font-variant-numeric: tabular-nums;
}

.ciq-grand-table th,
.ciq-grand-table td {
  text-align: left;
  padding: 9px 10px;
  border-bottom: 1px solid var(--ciq-calm-border, rgba(148, 163, 184, 0.24));
  vertical-align: top;
}

.ciq-grand-table th {
  font-size: 11.5px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--ciq-calm-muted, #94a3b8);
}

@media (max-width: 720px) {
  .ciq-grand-wrap { padding: 14px; }
  .ciq-grand-grid-2,
  .ciq-grand-grid-3,
  .ciq-grand-fault-grid { grid-template-columns: minmax(0, 1fr); }
}
${mEnd}
`;

  fs.writeFileSync(cssTarget, css.trimEnd() + "\n\n" + grandCss.trim() + "\n", "utf8");
  console.log("[OK] Updated stylesheet " + path.relative(ROOT, cssTarget));

  // -------------------------------------------------------------------------
  // 5. Wire Both Into CarbonIQTabbedWorkspace.tsx (Replacing Passive Story Card)
  // -------------------------------------------------------------------------
  let src = fs.readFileSync(tabPath, "utf8");
  let edits = 0;

  // Remove old CarbonIQRealWorldStory import if present so Home stays clean and unstacked
  if (src.includes("CarbonIQRealWorldStory")) {
    src = src.replace(/^\s*import\s+CarbonIQRealWorldStory\b[^\n]*\r?\n/gm, "");
    edits++;
  }

  // Add new imports idempotently
  const firstImport = src.match(/^import .*;\r?\n/m);
  if (firstImport) {
    let insertAt = firstImport.index + firstImport[0].length;
    const needed = [
      ["CarbonIQAccraOperationsHub", 'import CarbonIQAccraOperationsHub from "./CarbonIQAccraOperationsHub";\n'],
      ["CarbonIQQuboSitingPanel", 'import CarbonIQQuboSitingPanel from "./CarbonIQQuboSitingPanel";\n'],
    ];
    for (let i = 0; i < needed.length; i++) {
      if (!src.includes(needed[i][0])) {
        src = src.slice(0, insertAt) + needed[i][1] + src.slice(insertAt);
        insertAt += needed[i][1].length;
        edits++;
      }
    }
  }

  const useSelectTab = /\bconst\s+selectTab\s*=|\bfunction\s+selectTab\b/.test(src);
  const handlerExpr = useSelectTab ? "(id) => selectTab(id as never)" : "(id) => setActiveTab(id as never)";

  // Mount CarbonIQAccraOperationsHub on Home (replaces CarbonIQRealWorldStory if present)
  if (!src.includes("<CarbonIQAccraOperationsHub")) {
    const oldStoryRx = /<CarbonIQRealWorldStory\b[\s\S]*?\/>/;
    const homeTagRx = /(<CarbonIQHomePage\b[\s\S]*?\/>)/;
    if (oldStoryRx.test(src)) {
      src = src.replace(oldStoryRx, "<CarbonIQAccraOperationsHub onSelectTab={" + handlerExpr + "} />");
      edits++;
      console.log("[WIRE] Replaced passive CarbonIQRealWorldStory with live CarbonIQAccraOperationsHub.");
    } else if (homeTagRx.test(src)) {
      src = src.replace(
        homeTagRx,
        "<CarbonIQAccraOperationsHub onSelectTab={" + handlerExpr + "} />\n              $1"
      );
      edits++;
      console.log("[WIRE] Mounted CarbonIQAccraOperationsHub at top of Home view.");
    } else {
      throw new Error("Could not find <CarbonIQHomePage /> inside CarbonIQTabbedWorkspace.tsx");
    }
  }

  // Mount CarbonIQQuboSitingPanel inside #view=lab right above ResearchEcosystemHub
  if (!src.includes("<CarbonIQQuboSitingPanel")) {
    const resHubRx = /(<ResearchEcosystemHub\b[\s\S]*?\/>)/;
    const labFallbackRx = /(<QuantumResearcherProPanel\b[\s\S]*?\/>|<QuantumCarbonOptimizer\b[\s\S]*?\/>|<ClimateScienceLab\b[\s\S]*?\/>)/;
    if (resHubRx.test(src)) {
      src = src.replace(resHubRx, "<CarbonIQQuboSitingPanel />\n              $1");
      edits++;
      console.log("[WIRE] Mounted CarbonIQQuboSitingPanel inside Research Lab view.");
    } else if (labFallbackRx.test(src)) {
      src = src.replace(labFallbackRx, "<>\n              $1\n              <CarbonIQQuboSitingPanel />\n            </>");
      edits++;
      console.log("[WIRE] Mounted CarbonIQQuboSitingPanel alongside Lab component.");
    } else {
      console.log("[WARN] Could not auto-detect Research Lab mount tag; skipping lab mount.");
    }
  }

  fs.writeFileSync(tabPath, src, "utf8");
  console.log("[WIRE] Applied " + String(edits) + " integration edit(s) to CarbonIQTabbedWorkspace.tsx");

  // -------------------------------------------------------------------------
  // 6. Write the Complete 6-Voice Stakeholder README.md for carboniq-web
  // -------------------------------------------------------------------------
  writeUtf8(
    "README.md",
    `
# CarbonIQ -- Urban Carbon Economy, Mobility & Civic Optimization Platform

> **One unified platform, six different conversations.**
> Climate and mobility software fails when it addresses an Abossey Okai spare-parts dealer, an Uber/Bolt/Yango driver, a chop-bar owner, an EPA/Energy Commission regulator, and a quantum optimization researcher in one flat corporate tone.
> Jump straight to the section written in **your** language and technical depth.

## The CarbonIQ Constellation

* **CarbonIQ (This Repository -- Live Civic, Mobility & CBAM Platform):** https://marzuq-sci.github.io/Carbon-IQ/
* **EcoCycle (Live Sister App -- AI Waste Scanner & Roaming Collectors):** https://eco-cycle-app-iota.vercel.app/
* **CarbonIQ-EcoCycle Public Benchmarks (GitHub + Colab GPU):** https://github.com/Marzuq-sci/carboniq-ecocycle-benchmarks
* **CarbonIQ-Research (Standalone Scientific Compute Expansion):** Dedicated portal for heavy Monte Carlo, PT-MCMC, QUBO/VNA, and theoretical archive workflows.

---

## Pick Your Seat at the Table

1. [For the Guy on the Street & Households (Plain Everyday Talk)](#1-for-the-guy-on-the-street--households)
2. [For Uber, Bolt, Yango & Trotro Drivers (Daily GHS Math, Abossey Okai & Chargers)](#2-for-uber-bolt-yango--trotro-drivers)
3. [For Entrepreneurs, Artisans, Parts Dealers & Fleet Heads (Market Opportunity & Supply Chain)](#3-for-entrepreneurs-artisans-parts-dealers--fleet-heads)
4. [For Policymakers, Regulators & State Utilities (EPA, Energy Commission, PURC, ECG, GSA)](#4-for-policymakers-regulators--state-utilities)
5. [For Researchers, Mathematicians & Statisticians (Q-Energic QUBO, Monte Carlo & 10 Free Passes)](#5-for-researchers-mathematicians--statisticians)
6. [For Software Engineers & Auditors (Architecture, Security & Build Verification)](#6-for-software-engineers--auditors)

---

## 1. For the Guy on the Street & Households

**No big grammar. Here is how CarbonIQ helps your home, street, and daily commute:**

* **Stop breathing backyard rubbish smoke:** When bins overflow or a Zoomlion pickup delays and somebody burns rubbish behind the house, that thick black smoke goes straight into everyone's lungs. CarbonIQ's **Zero-Burn Street Batching** lets neighbors flag ready bags together so an *Aboboyaa* rider, Zoomlion contractor, or **EcoCycle** collector sees a full, worthwhile load and actually comes.
* **Know what is safe to eat from after January 1, 2027:** When Ghana's EPA Styrofoam (takeaway foam pack) ban begins on **January 1, 2027**, cheap shiny bowls will flood markets. Many look like ceramic, but if they are cheap **melamine**, microwaving leftover *waakye* or ladling boiling tomato stew into a scratched bowl can leach harmful chemicals into food -- and scrap buyers cannot melt or buy them when they crack. Favor properly glazed local ceramics, stainless steel, glass, or genuine unlined plant-fiber packs.
* **Breathe cleaner air on the road:** Electric *trotros* like **SmartTransyt** and electric Uber/Bolt/Yango vehicles blow zero black diesel soot at Okponglo, Circle, or Madina traffic. Use the **3D Earth & Corridors** view and **EcoCycle** scanner to connect daily routines to verified clean value.

---

## 2. For Uber, Bolt, Yango & Trotro Drivers

**Let us be straight about why many drivers hesitate to leave diesel or petrol -- and how CarbonIQ tackles those bottlenecks directly:**

Drivers operating EVs in Accra already clear stronger daily margins because electricity costs far less per kilometer than fuel and routine EV servicing is lighter (for example, ST Mobility's **EVCare Pro** annual EV service plan benchmarks around **GHS 650/year** vs. **GHS 1,800-2,400/year** for a petrol car).

**The real fear is Tuesday afternoon breakdown downtime:**
*"If something knocks under my car or a warning light comes on, I can't just drive to Abossey Okai, buy the part, fix it, and get back online by evening."*

CarbonIQ builds three direct solutions right into the Home Operations Hub:

1. **EV Breakdown Triage (Abossey Okai vs. Certified EV Bay):**
   * **Lane A -- Safe for Abossey Okai & Standard Fitters:** Shocks, ball joints, link bars, hub bearings, brake pads, XL tyres, wipers, mirrors, and the standard **12V auxiliary battery** are ordinary mechanical parts. Follow the **VIN + sample photo + 3-quote checklist** (and always tell fitters to jack on reinforced pinch-weld points, never under the flat HV battery tray).
   * **Lane B -- Certified EV Bay Only (Never Roadside):** Orange high-voltage harnesses, traction pack, inverter, BMS, and onboard charging port errors go strictly to a certified EV bay (such as **EVCare Pro / ST Mobility**, +233 30 296 2256) so nobody bricks your battery.
2. **Connector-Matched Accra Chargers (GB/T vs. CCS2) + Live ECG Outage Flags:**
   * Filter Energy Commission-listed hubs strictly by your car's actual plug -- including **IJANU 60 kW Dual CCS2 & GB/T** (Dizengoff Complex, Industrial Area), **POBAD** (A&C Mall, East Legon), **TotalEnergies** (Liberation Rd), **Palace Mall** (Spintex), **Kempinski**, and **Kofa's 33 Swap & Go stations** for 2/3-wheelers.
   * Report **Working**, **ECG Down**, or **Queue** so the next driver does not waste battery driving to a dead feeder.
3. **Missing Part in Accra? Log It in 10 Seconds:**
   * Log any out-of-stock part into the **Accra EV Spare-Parts Demand Ledger** or tap **+1 Need This Too** so dealers and fleet depots know exactly what to import.

---

## 3. For Entrepreneurs, Artisans, Parts Dealers & Fleet Heads

**Policy creates market vacancies. Ground-level data shows you where the durable margin sits.**

* **Post-Styrofoam Craftsmanship & Packaging Supply (Jan 1, 2027 Window):**
  The nationwide EPS ban redirects chop-bar, hostel, and restaurant demand immediately. Instead of chasing unlabelled melamine imports that risk food-safety backlash, local ceramicists, metalworkers, and agri-fiber packers can win durable B2B contracts with **properly glazed food-grade ceramics, stainless returnable bowl loops, and unlined agricultural-fiber packs** (bagasse, bamboo, rice husk).
* **Abossey Okai & EV Spare-Parts Inventory Intelligence:**
  Export **accra-ev-parts-demand-ledger.csv** directly from the Home Operations Hub to see live, driver-voted shortages across BYD, Hyundai, Kia, MG, Nissan, and SmartTransyt wear-parts.
* **Whole-Chain Logistics & EU CBAM Readiness (Regulation EU 2023/956):**
  Running a diesel truck across Accra to haul e-waste or spent EV batteries destroys clean-tech margins and bloats Scope 3 emissions. Use CarbonIQ's offline **CSV Audit Studio** and **CBAM Provenance Ledger** (enforcing strict stream separation and two-stage gate + hub weighbridge locks, I_gate * I_hub = 1) to prepare verifier-ready secondary aluminium and steel dossiers without sending private records to third-party servers.

---

## 4. For Policymakers, Regulators & State Utilities

*(Prepared for EPA Ghana, Energy Commission, PURC, ECG / NEDCo, GRIDCo, Ghana Standards Authority, Ministry of Transport, and MMDAs)*

Like the Paris Agreement at municipal scale, lasting urban decarbonization works when every group makes one manageable shift backed by transparent **MRV**. CarbonIQ provides zone-aggregated decision support while leaving licensing, tariffs, and enforcement strictly with statutory authorities:

* **Strategic Public EV Charging Placement (State Fuel-Forecourt Anchor Model):**
  Just as state-backed fuel networks established nationwide petrol/diesel trust, co-locating fast chargers and swap cabinets at strategic forecourts and transit hubs removes range anxiety. The **Q-Energic QUBO Station Siting** panel inside the **Research Lab (#view=lab)** models site deployment explicitly against **ECG feeder headroom (kW)**, ride-hail demand, and corridor equity.
* **Multi-Agency Licensing Clarity:**
  Maps commercial charging readiness across **Energy Commission** (supply licensing), **PURC** (regulated resale tariffs), **ECG / NEDCo** (feeder capacity & metering), **GRIDCo** (bulk transmission), **GSA** (import conformity & IP enclosure ratings), **MMDAs** (site permits), and **EPA** (large-site permitting & end-of-life battery recovery).
* **Pre- & Post-Jan 1, 2027 Styrofoam Transition Surveillance:**
  Downstream zone audits prevent vendor self-reporting bias and catch price surcharges, plastic-lined paperboard contamination in organic loops, and unsafe food-contact substitutes early.

---

## 5. For Researchers, Mathematicians & Statisticians

**Transparent claims, exact file schemas, offline solvers, and 10 Free Evaluation Passes.**

Click **Specs · 10 Free** in the top bar at any time to inspect the Pipeline Honesty Contract, download valid **.csv** and **QUBO .json** templates, and test up to **10 custom files** offline with instant verified JSON receipts (built-in demos and MIT Python/Colab exports remain unlimited).

### 5.1 Urban EV Station-Siting QUBO (Adapted from Q-Energic, ACM GECCO 2026)
Building on Farhani, Fah, Samir, Adam, Mulila, and Osumanu (2026), *"QUBO Model for Energy Planning: Quantum-Enhanced Microgrid Optimization for Rural Electrification in Africa"* (ACM GECCO Companion '26, DOI: 10.1145/3795101.3814703), binary station build variables x_i in {0, 1} across N candidate anchors minimize:

    H_siting(x) = sum_i (C_i - w_dem * D_i - w_eq * E_i) * x_i
                + lambda_K * (sum_i x_i - K)^2
                + lambda_grid * sum_f max(0, sum_{i in f} P_i * x_i - P_f_max)^2
                + lambda_pair * sum_{i < j} M_{i,j} * x_i * x_j

Inside **Research Lab (#view=lab)**, CarbonIQ evaluates all 2^8 = 256 states deterministically in-browser, audits per-feeder ECG headroom, and exports **accra-q-energic-ev-siting.json** alongside existing 8-qubit routing QAOA, 30-qubit VPP Binary VCA, Parallel Tempering MCMC, and Antithetic Welford Monte Carlo coastal PM2.5 RH calibration tools.

### 5.2 Accepted Custom Researcher Input Formats
* **Emissions / CBAM .csv:** event_id, timestamp_utc, corridor, stream_type, material_or_mode, quantity, unit, emission_factor_kgco2e, gate_confirmed, hub_verified
* **Air Sensor Calibration .csv:** timestamp_utc, zone_code, pm25_raw_ugm3, rh_pct, temp_c, ref_pm25_ugm3
* **QUBO Matrix .json:** { "problem_name", "variables": [...], "linear": {"0": w_i}, "quadratic": {"0,1": w_ij}, "lambda_penalty": 12.0 }

---

## 6. For Software Engineers & Auditors

* **Three-Tier Architecture:** Tier 1 O(1) Edge (PWA/offline NFC/QR/USSD/ESP32) -> Tier 2 O(N) Hub Clearing & Two-Stage Weighbridge -> Tier 3 Bounded Combinatorial & Statistical Optimization.
* **Web Stack:** Next.js Static Export (output: "export", trailingSlash: true), React 19, strict TypeScript (npx tsc --noEmit), hash-locked static CSP (scripts/inject-csp.mjs), single consolidated Fluent 2 CSS foundation (src/styles/carboniq-clean-calm.css), and 1-click Light/Dark theme switching.
* **Local Verification Gate:**

~~~bash
npx tsc --noEmit
npm run build
npm run dev
~~~
`
  );

  // -------------------------------------------------------------------------
  // 7. Strict TypeScript & Production Static Build Verification Gate
  // -------------------------------------------------------------------------
  console.log("\n=== 1. Running TypeScript Safety Gate (npx tsc --noEmit) ===");
  execSync("npx tsc --noEmit", { stdio: "inherit" });

  console.log("\n=== 2. Running Static Export Build (npm run build) ===");
  execSync("npm run build", { stdio: "inherit" });

  clearBackups();
  console.log("\n[PASS] Grand CarbonIQ integration compiled with 0 TypeScript errors and clean static export!");
  console.log("Nothing was pushed to GitHub yet.");
  console.log("Start local preview on http://localhost:3000 with:  npm run dev");
} catch (err) {
  console.error("\n[ROLLBACK] Error encountered -- restoring modified files cleanly.");
  restoreBackups();
  throw err;
}