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
