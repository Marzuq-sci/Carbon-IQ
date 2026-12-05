"use client";

import { useI18n, type LocaleCode } from "./i18n";

export interface LabTranslationDict {
  labKicker: string;
  labTitle: string;
  labSubtitle: string;
  labStep1Title: string;
  labStep1Body: string;
  labStep2Title: string;
  labStep2Body: string;
  labStep3Title: string;
  labStep3Body: string;
  labComputeNotice: string;
  mcKicker: string;
  mcSubtitle: string;
  mcShowGuide: string;
  mcHideGuide: string;
  mcRegionLabel: string;
  mcRegionAll: string;
  mcRegionGhana: string;
  mcRegionEu: string;
  mcRegionUk: string;
  mcWhoLabel: string;
  mcProblemLabel: string;
  mcOutputLabel: string;
  mcDecisionLabel: string;
  mcOpenBtn: string;
  mcCase1Title: string;
  mcCase1Who: string;
  mcCase1Problem: string;
  mcCase1Output: string;
  mcCase1Action: string;
  mcCase2Title: string;
  mcCase2Who: string;
  mcCase2Problem: string;
  mcCase2Output: string;
  mcCase2Action: string;
  mcCase3Title: string;
  mcCase3Who: string;
  mcCase3Problem: string;
  mcCase3Output: string;
  mcCase3Action: string;
  mcCase4Title: string;
  mcCase4Who: string;
  mcCase4Problem: string;
  mcCase4Output: string;
  mcCase4Action: string;
  corBadge: string;
  corTitle: string;
  corActiveLabel: string;
  corJurisdictionLabel: string;
  corActivityLabel: string;
  corBoundaryLabel: string;
  corGuideNote: string;
  corOysterLabel: string;
  corOysterLane: string;
  corOysterNote: string;
  corFlightLabel: string;
  corFlightLane: string;
  corFlightNote: string;
  corAccraLabel: string;
  corAccraLane: string;
  corAccraNote: string;
  corCbamLabel: string;
  corCbamLane: string;
  corCbamNote: string;
  cbamBadge: string;
  cbamTitle: string;
  cbamSubtitle: string;
  cbamLocksActive: string;
  cbamBatchesWord: string;
  cbamAll: string;
  cbamMetalsOnly: string;
  cbamLocalOnly: string;
  cbamLocked: string;
  cbamAwaiting: string;
  cbamResetBtn: string;
  cbamConfirmBtn: string;
  cbamScopeMetal: string;
  cbamScopeLocal: string;
  cbamStatusVerifier: string;
  cbamStatusLocal: string;
  cbamInstructionNote: string;
}

const EN_LAB: LabTranslationDict = {
  labKicker: "Tier-3 Quantum-Inspired Optimization, Monte Carlo & Offline MRV Core",
  labTitle: "How to Use the QUBO Lab, VPP Scheduler & Checkout",
  labSubtitle:
    "Follow these three steps to run exact low-emission routing, stress-test sensor or budget uncertainty, and export reproducible audit files.",
  labStep1Title: "1. Run Exact 8-Qubit Routing & 30-Qubit VPP",
  labStep1Body:
    "Evaluate all 256 corridor states exactly to bypass high-PM2.5 idling hotspots, or run 30-qubit annealing to shift evening electricity peaks into solar hours.",
  labStep2Title: "2. Stress-Test With Monte Carlo",
  labStep2Body:
    "Toggle coastal humidity calibration, 6-replica Parallel Tempering MCMC, and P10/P50/P90 revenue bands, then download .csv, .py, or OpenQASM 3.0 (.qasm).",
  labStep3Title: "3. Activate Passes Without Exposing Credentials",
  labStep3Body:
    "Paste a signed CIQ1 voucher for instant offline ECDSA P-256 activation or log a pending order (24h GMT verification). Never enter wallet passcodes or card numbers.",
  labComputeNotice:
    "Honest compute scope: exact 2^8 = 256 statevector enumeration runs for 8-qubit routing; 30-qubit and larger runs execute via classical annealing and Monte Carlo.",
  mcKicker: "Practical Real-World Applications — Why Run Monte Carlo Here?",
  mcSubtitle:
    "Monte Carlo stress-tests routes, coastal sensors, and CBAM cash-flow budgets against real weather, traffic, and price swings before you spend funds or sign contracts.",
  mcShowGuide: "Show Practical Guide",
  mcHideGuide: "Hide Practical Guide",
  mcRegionLabel: "Focus Region:",
  mcRegionAll: "All Regions (4)",
  mcRegionGhana: "Ghana & Accra",
  mcRegionEu: "EU & Global Trade",
  mcRegionUk: "United Kingdom",
  mcWhoLabel: "Who uses it:",
  mcProblemLabel: "Real-world problem:",
  mcOutputLabel: "What it calculates:",
  mcDecisionLabel: "Practical instruction:",
  mcOpenBtn: "Open in Monte Carlo Lab",
  mcCase1Title: "A. Coastal Humidity & Optical Sensor Stress Test",
  mcCase1Who: "Fleet Dispatchers · City Air-Quality Teams · Sensor Engineers",
  mcCase1Problem:
    "Low-cost optical dust sensors absorb moisture in 75%-90% coastal humidity and inflate PM2.5 readings, risking false alerts.",
  mcCase1Output:
    "Compares raw vs. BME280/SHT31-calibrated corridor savings across hundreds of noisy frames with a 95% confidence band.",
  mcCase1Action:
    "Run this before deploying field boxes or publishing city air maps to confirm your clean bypass still wins under heavy humidity drift.",
  mcCase2Title: "B. Parallel Tempering MCMC Route Stability",
  mcCase2Who: "Logistics Managers · EV Shuttle Operators · Transport Planners",
  mcCase2Problem:
    "Shortest-distance GPS routes trap fleets in stop-and-go idling, while simple heuristics break during sudden rush-hour spikes.",
  mcCase2Output:
    "Runs 6 coupled thermal chains to test how reliably the low-emission bypass beats congested corridors under random traffic shocks.",
  mcCase2Action:
    "Lock in standing delivery or commuter detours only when ground-state hitting probability stays high across congestion surges.",
  mcCase3Title: "C. MRV Credit & EU/UK CBAM Cash-Flow Risk",
  mcCase3Who: "Scrap-Metal Exporters · EU/UK CBAM Importers · Climate Financiers",
  mcCase3Problem:
    "Single-number revenue forecasts break when carbon prices, transit ridership, or weighbridge pass rates fluctuate monthly.",
  mcCase3Output:
    "Calculates P10 (conservative floor), P50 (expected budget), and P90 (upside) credit volumes and EUR/GBP/GHS revenue bands.",
  mcCase3Action:
    "Use P10 for bankable grant or contract floors, P50 for operating budgets, and export the .csv table straight into your finance model.",
  mcCase4Title: "D. Chunked Antithetic Streaming (Audit-Grade Proof)",
  mcCase4Who: "Accredited Verifiers · Municipal Auditors · Quantitative Researchers",
  mcCase4Problem:
    "Small 100-row spreadsheets are easily challenged as noisy or cherry-picked during formal regulatory or academic review.",
  mcCase4Output:
    "Streams variance-reduced antithetic draws smoothly in browser chunks and exports a reproducible Python batch script (.py).",
  mcCase4Action:
    "Run local chunks to tighten error bars on-device, then share the exported .py script and JSON bundle for independent replay.",
  corBadge: "Portable Zero-Custody PQC Identity · UK · Aviation · Ghana · EU CBAM",
  corTitle: "Cross-Corridor Transit, Flight & Provenance Switcher",
  corActiveLabel: "Active Corridor",
  corJurisdictionLabel: "Jurisdiction & Currency",
  corActivityLabel: "Sample Activity / Mass",
  corBoundaryLabel: "Ledger Lane & Compliance Boundary",
  corGuideNote:
    "Instruction: Select a corridor below to inspect how CarbonIQ keeps local transit, aviation, and industrial CBAM metal records strictly separated.",
  corOysterLabel: "London Oyster / TfL",
  corOysterLane: "Local Urban Transit Stream (Non-CBAM)",
  corOysterNote: "Logged to portable PQC identity without exposing raw personal journey history.",
  corFlightLabel: "Flight (LHR <-> ACC / Global)",
  corFlightLane: "Cross-Border Aviation Telemetry (Separate Ledger)",
  corFlightNote: "Tracked as distinct aviation emissions—never merged with urban transit or CBAM goods.",
  corAccraLabel: "Accra & Ghana Rail",
  corAccraLane: "Ghana Civic, Rail, Packaging & PM2.5 Stream",
  corAccraNote: "Offline-first queue with masked treasury settlement and calibrated local air context.",
  corCbamLabel: "EU / UK CBAM Corridor",
  corCbamLane: "CBAM Metal Scope (Iron, Steel, Aluminium)",
  corCbamNote: "Structured chain-of-custody evidence for accredited verifier review; excludes household waste.",
  cbamBadge: "Two-Stage Anti-Fraud MRV · EU / UK CBAM Pre-Audit Provenance",
  cbamTitle: "Chain-of-Custody & Two-Stage Verification Ledger",
  cbamSubtitle:
    "Separates secondary metals (iron, steel, aluminium) from non-CBAM local packaging and air telemetry. Structured records support downstream reviewers without replacing accredited verifiers.",
  cbamLocksActive: "Two-Stage Locks Active",
  cbamBatchesWord: "batches",
  cbamAll: "All Streams",
  cbamMetalsOnly: "CBAM Metals Only",
  cbamLocalOnly: "Local / Non-CBAM",
  cbamLocked: "Gate + Hub Locked",
  cbamAwaiting: "Awaiting Hub Lock",
  cbamResetBtn: "Reset Hub Weighbridge Lock",
  cbamConfirmBtn: "Confirm Hub Weighbridge Lock",
  cbamScopeMetal: "CBAM Metal Pre-Audit Scope",
  cbamScopeLocal: "Local Civic / Non-CBAM Stream",
  cbamStatusVerifier: "Ready for Accredited Verifier Review",
  cbamStatusLocal: "Local Civic / Non-CBAM Stream",
  cbamInstructionNote:
    "Instruction: Click Confirm or Reset on any batch card to test how pickup claims remain pending until independent Hub weighbridge matching.",
};

const LAB_DICTIONARIES: Record<LocaleCode, LabTranslationDict> = {
  en: EN_LAB,
  fr: {
    ...EN_LAB,
    cbamBadge: "MRV Anti-Fraude en Deux Étapes · Pré-Audit CBAM UE / RU",
    cbamTitle: "Registre de Chaîne de Traçabilité & Double Vérification",
    cbamSubtitle: "Sépare les métaux secondaires (fer, acier, aluminium) des emballages locaux et capteurs d'air sans remplacer les vérificateurs accrédités.",
    cbamLocksActive: "Verrous Double Étape Actifs",
    cbamBatchesWord: "lots",
    cbamAll: "Tous les Flux",
    cbamMetalsOnly: "Métaux CBAM Uniquement",
    cbamLocalOnly: "Local / Hors CBAM",
    cbamLocked: "Portail + Pesage Verrouillés",
    cbamAwaiting: "En Attente du Pont-Bascule",
    cbamResetBtn: "Réinitialiser le Verrou Pesage",
    cbamConfirmBtn: "Confirmer le Verrou Pesage Hub",
    cbamScopeMetal: "Périmètre Pré-Audit Métaux CBAM",
    cbamScopeLocal: "Flux Civique Local / Hors CBAM",
    cbamStatusVerifier: "Prêt pour Revue par Vérificateur Accrédité",
    cbamStatusLocal: "Flux Civique Local / Hors CBAM",
    cbamInstructionNote: "Consigne : Cliquez sur Confirmer ou Réinitialiser pour voir comment un lot reste en attente jusqu'à confirmation sur le pont-bascule du Hub.",
  },
  es: {
    ...EN_LAB,
    cbamBadge: "MRV Antifraude en Dos Etapas · Pre-Auditoría CBAM",
    cbamTitle: "Registro de Cadena de Custodia y Doble Verificación",
    cbamSubtitle: "Separa metales secundarios (hierro, acero, aluminio) de residuos locales sin reemplazar a los verificadores acreditados.",
    cbamLocksActive: "Candados de Dos Etapas Activos",
    cbamBatchesWord: "lotes",
    cbamAll: "Todos los Flujos",
    cbamMetalsOnly: "Solo Metales CBAM",
    cbamLocalOnly: "Local / No CBAM",
    cbamLocked: "Puerta + Báscula Verificados",
    cbamAwaiting: "Esperando Báscula del Hub",
    cbamResetBtn: "Reiniciar Candado de Báscula",
    cbamConfirmBtn: "Confirmar Pesaje en Báscula Hub",
    cbamScopeMetal: "Alcance Pre-Auditoría Metales CBAM",
    cbamScopeLocal: "Flujo Cívico Local / No CBAM",
    cbamStatusVerifier: "Listo para Revisión de Verificador Acreditado",
    cbamStatusLocal: "Flujo Cívico Local / No CBAM",
    cbamInstructionNote: "Instrucción: Pulsa Confirmar o Reiniciar en cualquier lote para comprobar que el registro espera la confirmación independiente en báscula.",
  },
  ar: {
    ...EN_LAB,
    cbamBadge: "تحقق MRV ثنائي المرحلة ضد التزوير · ما قبل تدقيق CBAM",
    cbamTitle: "سجل سلسلة الحفظ والتحقق ثنائي المرحلة",
    cbamSubtitle: "يفصل المعادن المعاد تدويرها (الحديد والصلب والألمنيوم) عن التغليف المحلي وبيانات الهواء دون استبدال المدققين المعتمدين.",
    cbamLocksActive: "أقفال المرحلتين النشطة",
    cbamBatchesWord: "دفعات",
    cbamAll: "كل التدفقات",
    cbamMetalsOnly: "معادن CBAM فقط",
    cbamLocalOnly: "محلي / خارج CBAM",
    cbamLocked: "تم قفل البوابة + الميزان",
    cbamAwaiting: "بانتظار ميزان المركز",
    cbamResetBtn: "إعادة ضبط قفل الميزان",
    cbamConfirmBtn: "تأكيد قفل ميزان المركز",
    cbamScopeMetal: "نطاق ما قبل تدقيق معادن CBAM",
    cbamScopeLocal: "مسار مدني محلي / خارج CBAM",
    cbamStatusVerifier: "جاهز لمراجعة المدقق المعتمد",
    cbamStatusLocal: "مسار مدني محلي / خارج CBAM",
    cbamInstructionNote: "التعليمات: انقر على تأكيد أو إعادة ضبط على أي دفعة لاختبار بقاء السجل معلقاً حتى مطابقته على ميزان المركز.",
  },
  tw: {
    ...EN_LAB,
    labStep3Body: "Fa CIQ1 voucher bue ntɛm offline (ECDSA P-256). Nkyerɛw bank kokoam nsɛmfua anaa MoMo kokoam nɔma biara wɔ ha.",
    cbamTitle: "Chain-of-Custody & Weighbridge Nhwehwɛmu Abien",
    cbamSubtitle: "Yi dade ne aluminium a wɔasan ayɛ fi nwura foforo ne mframa nsɛm ho ma nhwehwɛmufo a wɔwɔ tumi.",
    cbamLocksActive: "Nhwehwɛmu Abien a Awie",
    cbamBatchesWord: "nkoaa",
    cbamAll: "Nyinaa",
    cbamMetalsOnly: "CBAM Dade Nkoaa",
    cbamLocalOnly: "Kurom / Ɛnyɛ CBAM",
    cbamLocked: "Gate + Hub Awie",
    cbamAwaiting: "Retwɛn Hub Weighbridge",
    cbamResetBtn: "San Sɔ Weighbridge Hwɛ",
    cbamConfirmBtn: "Gye Hub Weighbridge Tom",
    cbamInstructionNote: "Akwankyerɛ: Mia Gye Tom anaa San Sɔ Hwɛ so hwɛ sɛnea nwura boaboani twɛn Hub weighbridge adanse.",
  },
  yo: {
    ...EN_LAB,
    cbamTitle: "Àkọsílẹ̀ Ìtọpinpin & Ìjẹ́rìísí Ìwọ̀n Ẹ̀ẹ̀mejì",
    cbamConfirmBtn: "Jẹ́rìísí Ìwọ̀n Hub",
    cbamResetBtn: "Tún Ìwọ̀n Hub Ṣe",
    cbamInstructionNote: "Ìtọ́sọ́nà: Tẹ Jẹ́rìísí tàbí Tún Ṣe láti rí bí ìkójọpọ̀ ṣe ń dúró de ìjẹ́rìísí òṣùwọ̀n Hub.",
  },
  ha: {
    ...EN_LAB,
    cbamTitle: "Littafin Tabbatarwa Mataki Biyu (Gate + Hub)",
    cbamConfirmBtn: "Tabbatar da Sikeli a Hub",
    cbamResetBtn: "Sake Saita Sikeli",
    cbamInstructionNote: "Umarni: Danna Tabbatar ko Sake Saita don ganin yadda lissafin shara ke jiran tabbatarwar sikeli a Hub.",
  },
  sw: {
    ...EN_LAB,
    cbamTitle: "Daftari la Ufuatiliaji na Uthibitisho Hatua Mbili",
    cbamLocksActive: "Kufuli za Hatua Mbili",
    cbamBatchesWord: "mizigo",
    cbamAll: "Yote",
    cbamMetalsOnly: "Vyuma vya CBAM Pekee",
    cbamLocalOnly: "Ndani / Sio CBAM",
    cbamLocked: "Lango + Mizani Imethibitishwa",
    cbamAwaiting: "Inasubiri Mizani ya Kituo",
    cbamResetBtn: "Weka Upya Mizani",
    cbamConfirmBtn: "Thibitisha Mizani ya Kituo",
    cbamInstructionNote: "Maelekezo: Bofya Thibitisha au Weka Upya kuona jinsi mzigo unavyosubiri uthibitisho huru wa mizani.",
  },
  hi: {
    ...EN_LAB,
    cbamTitle: "चेन-ऑफ़-कस्टडी और दो-चरणीय वजन सत्यापन लेजर",
    cbamAll: "सभी स्ट्रीम",
    cbamMetalsOnly: "केवल CBAM धातुएँ",
    cbamLocalOnly: "स्थानीय / गैर-CBAM",
    cbamLocked: "गेट + हब लॉक पूर्ण",
    cbamAwaiting: "हब वजन की प्रतीक्षा",
    cbamResetBtn: "हब वजन लॉक रीसेट करें",
    cbamConfirmBtn: "हब वजन लॉक पुष्टि करें",
    cbamInstructionNote: "निर्देश: किसी भी बैच पर पुष्टि या रीसेट क्लिक करें और देखें कि हब वजन मिलान तक रिकॉर्ड कैसे लंबित रहता है।",
  },
  pt: {
    ...EN_LAB,
    cbamTitle: "Registro de Cadeia de Custódia e Verificação em Duas Etapas",
    cbamAll: "Todos os Fluxos",
    cbamMetalsOnly: "Apenas Metais CBAM",
    cbamLocalOnly: "Local / Não CBAM",
    cbamLocked: "Portão + Balança Confirmados",
    cbamAwaiting: "Aguardando Balança do Hub",
    cbamResetBtn: "Reiniciar Trava da Balança",
    cbamConfirmBtn: "Confirmar Pesagem na Balança Hub",
    cbamInstructionNote: "Instrução: Clique em Confirmar ou Reiniciar para ver como o lote aguarda confirmação independente na balança do Hub.",
  },
  id: {
    ...EN_LAB,
    cbamTitle: "Buku Besar Rantai Pengawasan & Verifikasi Dua Tahap",
    cbamAll: "Semua Aliran",
    cbamMetalsOnly: "Khusus Logam CBAM",
    cbamLocalOnly: "Lokal / Non-CBAM",
    cbamLocked: "Gerbang + Timbangan Terkunci",
    cbamAwaiting: "Menunggu Timbangan Hub",
    cbamResetBtn: "Reset Kunci Timbangan",
    cbamConfirmBtn: "Konfirmasi Timbangan Hub",
    cbamInstructionNote: "Instruksi: Klik Konfirmasi atau Reset pada batch mana pun untuk melihat proses verifikasi independen di Hub.",
  },
  zh: {
    ...EN_LAB,
    cbamBadge: "双阶段防欺诈 MRV · EU / UK CBAM 预审溯源",
    cbamTitle: "监管链与双阶段核查账本",
    cbamSubtitle: "将再生金属（铁、钢、铝）与非 CBAM 本地包装及空气遥测严格分离，辅助下游核查而不替代认证核查机构。",
    cbamLocksActive: "已激活双阶段锁",
    cbamBatchesWord: "批次",
    cbamAll: "全部流向",
    cbamMetalsOnly: "仅 CBAM 金属",
    cbamLocalOnly: "本地 / 非 CBAM",
    cbamLocked: "门岗 + 地磅已锁定",
    cbamAwaiting: "等待枢纽地磅复核",
    cbamResetBtn: "重置枢纽地磅锁",
    cbamConfirmBtn: "确认枢纽地磅锁定",
    cbamScopeMetal: "CBAM 金属预审范围",
    cbamScopeLocal: "本地公民 / 非 CBAM 流向",
    cbamStatusVerifier: "可供认证核查机构审查",
    cbamStatusLocal: "本地公民 / 非 CBAM 流向",
    cbamInstructionNote: "操作说明：点击任意批次卡片的「确认」或「重置」，演示回收申报如何必须经独立枢纽地磅复核后才生效。",
  },
};

export function useLabI18n() {
  const { locale, dir, setLocale, locales, t } = useI18n();
  return {
    locale,
    dir,
    setLocale,
    locales,
    t,
    lt: LAB_DICTIONARIES[locale] || EN_LAB,
  };
}
