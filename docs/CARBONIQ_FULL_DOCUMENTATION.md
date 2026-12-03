# CarbonIQ â€” Complete System, Mathematical, Security & Accra Ground-Truth Documentation

> **Author:** CarbonIQ Institutional Treasury Â· University of Ghana, Legon, Accra
> **Scope:** Offline-First Urban Mobility, Dual-PQC MRV Telemetry, Two-Stage Waste Provenance & Tier-3 QUBO Optimization

---

## 01. Accra Ground Truth & Urban Transport Reality
_Why single-occupancy luxury SUVs and unlit legacy rail corridors define the design_

CarbonIQ rejects imported smart-city templates in favor of Accra's actual physical terrain.

1. The Corporate-to-Track Juxtaposition:
   - Prime commercial districts (Airport Residential Area / Noi Fetreke St) sit meters from pitch-black, dormant narrow-gauge railway corridors lined with residential compounds, workshops, parked trucks, and corridor waste.
   - Over 90% of Ghana's passenger and freight volume runs on roads, while high-emission single-occupancy SUVs consume road space right beside under-resourced neighborhoods bearing the PM2.5 burden.

2. Honest 3-Status Ghana Rail Classification:
   - ACTIVE STANDARD GAUGE: Tema-Mpakadan (96.7 km) commercial passenger service.
   - DORMANT / ENCROACHED LEGACY NARROW GAUGE: Unlit urban track beds explicitly flagged 'Do Not Route at Night'.
   - UNDER CLEARANCE / REBUILD: Multi-year Eastern (Accra-Kumasi) and Western line reconstructions and active right-of-way buffer clearances.

3. Global South Applicability:
   - Identical urban rail-reserve dynamics appear in Lagos (Oshodi/Agege), Nairobi (Kibera/Mukuru), Cape Town (Central Line), Karachi (KCR), Mumbai, Dhaka, and Manila.

---

## 02. Three-Tier Asymmetric System Architecture
_O(1) offline edge -> O(N) clearing & anti-fraud -> NP-hard cloud optimization_

- TIER 1 â€” Household & Informal Edge | Compute: O(1)
  Actors: Commuters, households, trotros, Aayalolo QBS buses, SmartTransyt EVs, Aboboyaa collectors.
  Rails: Offline NFC cards, QR codes, USSD shortcodes for basic feature phones, humidity-calibrated ESP32 PM2.5 + RH/T nodes, and Matter/SmartThings APIs.

- TIER 2 â€” Hub & Clearing Middleware | Compute: O(N)
  Actors: Transport terminals, Black Soldier Fly (BSF) & recycling weighbridge hubs, regulated PSP/MoMo rails.
  Function: Batch-syncs offline taps, enforces two-stage physical verification, and computes verified MRV credits.

- TIER 3 â€” Enterprise & Municipal Core | Compute: NP-Hard
  Actors: Municipal planners, logistics fleets, grid operators, academic & institutional verifiers.
  Function: ST-GNN idling prediction and QUBO/annealing solvers for green fleet routing and Virtual Power Plant (VPP) peak shaving.

---

## 03. Mathematical Foundations & Validated Benchmarks
_Equation (1) MRV credit minting, two-stage AND gate, and canonical QUBO formulation_

1. Equation (1) â€” Orthogonal Three-Channel MRV Credit Minting (kg CO2e avoided):
   Delta_CC_u = eta_transit * SUM_{r in R_u} ( e_car - e_veh,r / N_pax,r ) * d_r
              + gamma_waste * ( I_USSD * I_BSF ) * m_org
              + kappa_grid(t) * SUM_{a in A_u} ( P_{a,base} - P_{a,actual}(t) )

2. Equation (4) â€” Canonical QUBO Objective (Tier 3 Core):
   min_{z in {0,1}^N} J(z) = z^T Q z + C = SUM_p Q_pp z_p + SUM_{p < q} Q_pq z_p z_q + C

3. Simulated & Calibrated GAMA Benchmarks:
   - Green Fleet Routing: -73.68% emission-weighted routing cost vs. shortest-distance GPS baseline (68.18% +/- 0.54% across 400 noisy Monte Carlo frames).
   - Virtual Power Plant (VPP): -46.21% evening peak shaving at 20:00 and -19.18% direct grid carbon reduction.

---

## 04. Dual-Family Post-Quantum Cryptography & Vault Isolation
_ML-KEM-768 + QCSD-3328 + HKDF-SHA-512 + AES-256-GCM_

1. Hybrid / Dual-PQC Envelope:
   - Client-side payload protection combines lattice-based ML-KEM-768 with code-based QCSD-3328 (plus RSA-2048 OAEP compatibility), bound via HKDF-SHA-512 into authenticated AES-256-GCM encryption.

2. Strict Offline Key Isolation:
   - Private decryption keys are NEVER committed to Git and NEVER shipped in browser or APK bundles.
   - Local operator keys reside in secrets/carboniq-private-keys.enc.json sealed with scrypt (N=131072, r=8, p=1) + AES-256-GCM.

---

## 05. Ghana Act 987, Payment Rails & Nov 2026 Cyber Containment
_Non-custodial boundary, Absa/MoMo reference, and BoG/CSA fallback posture_

1. Explicit Non-Custodial Scope (Ghana Payment Systems and Services Act, Act 987):
   - CarbonIQ is an MRV, telemetry, and mobility-intelligence layerâ€”NOT a deposit-taking bank, e-money issuer, or central clearing switch.
   - CarbonIQ NEVER requests, collects, or stores MoMo PINs, banking passwords, card CVVs, or OTPs.
   - Settlement references (Absa Bank Ghana via NEXT_PUBLIC_ABSA_ACCOUNT_NO; MTN MoMo ****2322 (Verified Treasury Ref); Account Name: CarbonIQ Institutional Treasury) are display-only until verified via licensed PSP/bank settlement.

2. Active Nov 2026 BoG / CSA Payment-Rail Containment Context:
   - Switch to official ATMs, physical cards, USSD (*170# / bank USSD), GhanaPay, or branch counters during app/transfer disruptions.
   - Official Ghana CSA 24h Desk: Call/SMS 292 | WhatsApp 0501603111 | Email report@csa.gov.gh.

---

## 06. Two-Track Institutional Strategy: UG Legon & EU CBAM
_Strict domain firewall between local Ghana civic pilots and European border carbon records_

Track 1 â€” UG Legon Packaging & Calibrated Ambient Air Pilot (Ghana / EPA):
  - Downstream campus dining packaging audits across 5 zones + two humidity-corrected ESP32 (PMS5003 + BME280/SHT31) nodes co-located 48-72h against reference monitors.
  - Strictly PII-free, zone-aggregated reporting; explicitly NOT claimed as EU CBAM goods.

Track 2 â€” EU CBAM & Digital Product Passport (DPP) Provenance:
  - Definitive EU CBAM regime active since Jan 1, 2026 (first annual declaration due Sep 30, 2027).
  - Applies the two-stage Gate + Hub weighbridge pattern exclusively to CBAM-covered secondary metals (iron, steel, aluminium) to support accredited verifiers.

---

## 07. Worst-Case Threat Model & Operational Resilience
_Defending against device theft, SIM/eSIM failure, supply-chain attacks, and dead venue Wi-Fi_

1. Street / Device Snatch & eSIM Resilience:
   - Default OLED Street Night Mode (#050810) prevents screen glare on dark corridors and keeps Layer 1 usable in 3 seconds.

2. Supply-Chain & CI/CD Hardening:
   - GitHub Actions pinned to immutable 40-character commit SHAs with npm ci --ignore-scripts.
   - Static output locked via SHA-256 CSP hashing (scripts/inject-csp.mjs) and out/.nojekyll.
   - .env.local, secrets/, and .rebuild-backup/ are gitignored and blocked from staging.

---

## 08. Build, Pre-Flight Audit & Deployment Protocol
_Mandatory verification gates before any Git commit or push_

1. TypeScript Strict Gate:      npx tsc --noEmit
2. Static Export Build:         npm run build
3. Hash-Locked CSP Injection:   node scripts/inject-csp.mjs + out/.nojekyll
4. Full Automated Audit Gate:   node scripts/run-audit.mjs (0 [FAIL])
5. Staged-File Secret Guard:    Zero matches for secrets/, .env.local, or .rebuild-backup/.

---
