"use client";

import { useCallback, useEffect, useState } from "react";

export type LocaleCode = "en" | "fr" | "es" | "ar" | "tw" | "sw" | "pt" | "zh";

export interface LocaleMeta {
  code: LocaleCode;
  nativeName: string;
  englishName: string;
  dir: "ltr" | "rtl";
  geoApiLang: string;
}

export const SUPPORTED_LOCALES: LocaleMeta[] = [
  { code: "en", nativeName: "English", englishName: "English", dir: "ltr", geoApiLang: "en" },
  { code: "fr", nativeName: "Français", englishName: "French", dir: "ltr", geoApiLang: "fr" },
  { code: "es", nativeName: "Español", englishName: "Spanish", dir: "ltr", geoApiLang: "es" },
  { code: "ar", nativeName: "العربية", englishName: "Arabic", dir: "rtl", geoApiLang: "ar" },
  { code: "tw", nativeName: "Twi (Akan)", englishName: "Twi", dir: "ltr", geoApiLang: "en" },
  { code: "sw", nativeName: "Kiswahili", englishName: "Swahili", dir: "ltr", geoApiLang: "en" },
  { code: "pt", nativeName: "Português", englishName: "Portuguese", dir: "ltr", geoApiLang: "pt" },
  { code: "zh", nativeName: "中文", englishName: "Chinese", dir: "ltr", geoApiLang: "zh" },
];

export interface TranslationDict {
  langLabel: string;
  upgradedOs: string;
  originalApp: string;
  pitchDeck: string;
  closeEsc: string;
  previous: string;
  nextSlide: string;
  loading: string;
  // Global Coordinate Engine
  gceKicker: string;
  gceTitle: string;
  gceSubtitle: string;
  gceSyncing: string;
  gceLive: string;
  gceOffline: string;
  gceUseGps: string;
  gceSearchPlaceholder: string;
  gceLocateCity: string;
  gceSearching: string;
  gceFetchCoords: string;
  gceActivePin: string;
  gceOpenSat: string;
  gceOpenTransit: string;
  gceOpenCycle: string;
  gceTraceTitle: string;
  gceClimateUsTitle: string;
  gceExpAwait: string;
  gceExpLow: string;
  gceExpMod: string;
  gceExpHigh: string;
  // Onboarding
  onbBadge: string;
  onbTitle: string;
  onbSkip: string;
  onbStep1Title: string;
  onbStep1Sub: string;
  onbStep2Title: string;
  onbStep2Sub: string;
  onbStep3Title: string;
  onbStep3Sub: string;
  onbStep4Title: string;
  onbStep4Sub: string;
  onbBack: string;
  onbNext: string;
  onbEnterWorkspace: string;
  onbGuideLabel: string;
  onbCompleted: string;
  roleCommuter: string;
  roleResearcher: string;
  roleOperator: string;
  roleExporter: string;
  roleRegulator: string;
}

const EN: TranslationDict = {
  langLabel: "Language",
  upgradedOs: "Upgraded OS",
  originalApp: "Original App",
  pitchDeck: "Pitch Deck",
  closeEsc: "Close (Esc)",
  previous: "Previous",
  nextSlide: "Next Slide",
  loading: "Loading CarbonIQ...",
  gceKicker: "Global Coordinate Engine · Copernicus CAMS Satellite · Google Maps · Climate TRACE · Climate.us",
  gceTitle: "Planetary Air, GHG & Corridor Telemetry — Any City or GPS Coordinate",
  gceSubtitle:
    "Query any coordinate on Earth for live Copernicus CAMS satellite air and GHG telemetry, open Google Maps Satellite and low-emission corridors, cross-check Climate TRACE sources, and compare against Climate.us global baselines.",
  gceSyncing: "SYNCING SATELLITE...",
  gceLive: "LIVE CAMS SATELLITE",
  gceOffline: "OFFLINE CACHE READY",
  gceUseGps: "Use My GPS",
  gceSearchPlaceholder: "Search any city worldwide (e.g. Lagos, Berlin, Jakarta, Cairo)...",
  gceLocateCity: "Locate City",
  gceSearching: "Searching...",
  gceFetchCoords: "Fetch Coordinates",
  gceActivePin: "Active Pin",
  gceOpenSat: "Open Google Maps Satellite View ↗",
  gceOpenTransit: "Google Maps Public Transit Corridor ↗",
  gceOpenCycle: "Clean-Air Cycling Corridor ↗",
  gceTraceTitle: "Climate TRACE · Satellite Emissions Sources",
  gceClimateUsTitle: "Climate.us & Planetary Reference Baselines",
  gceExpAwait: "Awaiting Telemetry",
  gceExpLow: "Low Particulate Load (WHO 24h Band)",
  gceExpMod: "Moderate Soot / Aerosol Load",
  gceExpHigh: "Elevated Particulate / SLCP Alert",
  onbBadge: "CarbonIQ · Guided Onboarding",
  onbTitle: "Tailor Your CarbonIQ Workspace",
  onbSkip: "Skip ✕",
  onbStep1Title: "1. Who Are You Using CarbonIQ As Today?",
  onbStep1Sub: "Pick your language and role. All modules remain open and can be switched anytime.",
  onbStep2Title: "2. Select Your Immediate Needs",
  onbStep2Sub: "Choose up to 3 focus areas to tailor your launch checklist.",
  onbStep3Title: "3. Zero-Custody, Offline & Settlement Boundaries",
  onbStep3Sub: "Note how CarbonIQ enforces regulatory honesty, offline caching, and signed CIQ1 vouchers:",
  onbStep4Title: "4. Your Tailored First-Run Checklist",
  onbStep4Sub: "Check off tasks as you explore. Your language, role, and progress stay saved locally.",
  onbBack: "← Back",
  onbNext: "Next Step →",
  onbEnterWorkspace: "Enter Workspace ✓",
  onbGuideLabel: "Guide",
  onbCompleted: "Completed",
  roleCommuter: "Commuter & Traveler",
  roleResearcher: "Researcher & Optimizer",
  roleOperator: "Collector & Hub Operator",
  roleExporter: "Industrial & CBAM Exporter",
  roleRegulator: "Regulator & Policymaker",
};

const DICTIONARIES: Record<LocaleCode, TranslationDict> = {
  en: EN,
  fr: {
    ...EN,
    langLabel: "Langue",
    upgradedOs: "OS Amélioré",
    originalApp: "App Originale",
    pitchDeck: "Présentation",
    closeEsc: "Fermer (Échap)",
    previous: "Précédent",
    nextSlide: "Diapo Suivante",
    loading: "Chargement de CarbonIQ...",
    gceKicker: "Moteur Mondial · Satellite Copernicus CAMS · Google Maps · Climate TRACE · Climate.us",
    gceTitle: "Télémétrie Air, GES & Corridors — Toute Ville ou Coordonnée GPS",
    gceSubtitle:
      "Interrogez n'importe quel point du globe pour la qualité de l'air et les GES via CAMS, ouvrez Google Maps Satellite et les corridors bas-carbone, vérifiez Climate TRACE et les repères Climate.us.",
    gceSyncing: "SYNCHRO SATELLITE...",
    gceLive: "SATELLITE CAMS EN DIRECT",
    gceOffline: "CACHE HORS LIGNE PRÊT",
    gceUseGps: "Utiliser Mon GPS",
    gceSearchPlaceholder: "Rechercher une ville (ex. Dakar, Paris, Abidjan, Montréal)...",
    gceLocateCity: "Localiser",
    gceSearching: "Recherche...",
    gceFetchCoords: "Charger GPS",
    gceActivePin: "Point Actif",
    gceOpenSat: "Ouvrir Vue Satellite Google Maps ↗",
    gceOpenTransit: "Corridor Transports Publics Google Maps ↗",
    gceOpenCycle: "Corridor Vélo Air Pur ↗",
    gceTraceTitle: "Climate TRACE · Sources d'Émissions Satellite",
    gceClimateUsTitle: "Climate.us & Repères Climatiques Mondiaux",
    gceExpAwait: "En attente de télémétrie",
    gceExpLow: "Faible Charge Particulaire (Seuil OMS)",
    gceExpMod: "Charge Modérée en Suie / Aérosols",
    gceExpHigh: "Alerte Particules / Polluants SLCP",
    onbBadge: "CarbonIQ · Guide de Démarrage",
    onbTitle: "Personnalisez Votre Espace CarbonIQ",
    onbSkip: "Ignorer ✕",
    onbStep1Title: "1. Quel Est Votre Rôle Aujourd'hui ?",
    onbStep1Sub: "Choisissez votre langue et votre rôle. Tous les modules restent accessibles.",
    onbStep2Title: "2. Sélectionnez Vos Besoins Prioritaires",
    onbStep2Sub: "Choisissez jusqu'à 3 objectifs pour adapter votre liste de démarrage.",
    onbStep3Title: "3. Zéro-Garde, Hors Ligne & Règlements",
    onbStep3Sub: "Découvrez comment CarbonIQ garantit la conformité et la résilience hors ligne :",
    onbStep4Title: "4. Votre Liste de Démarrage Personnalisée",
    onbStep4Sub: "Cochez les étapes au fil de votre exploration. Votre progression reste enregistrée.",
    onbBack: "← Retour",
    onbNext: "Étape Suivante →",
    onbEnterWorkspace: "Ouvrir l'Espace ✓",
    onbGuideLabel: "Guide",
    onbCompleted: "Terminé",
    roleCommuter: "Navetteur & Voyageur",
    roleResearcher: "Chercheur & Optimiseur",
    roleOperator: "Collecteur & Centre Hub",
    roleExporter: "Exportateur Industriel / CBAM",
    roleRegulator: "Régulateur & Décideur",
  },
  es: {
    ...EN,
    langLabel: "Idioma",
    upgradedOs: "OS Mejorado",
    originalApp: "App Original",
    pitchDeck: "Presentación",
    closeEsc: "Cerrar (Esc)",
    previous: "Anterior",
    nextSlide: "Siguiente",
    loading: "Cargando CarbonIQ...",
    gceKicker: "Motor Global · Satélite Copernicus CAMS · Google Maps · Climate TRACE · Climate.us",
    gceTitle: "Telemetría Global de Aire, GEI y Corredores — Cualquier Ciudad o GPS",
    gceSubtitle:
      "Consulta cualquier coordenada del planeta para telemetría satelital CAMS de aire y GEI, abre Google Maps Satélite y corredores limpios, y contrasta con Climate TRACE y Climate.us.",
    gceSyncing: "SINCRONIZANDO SATÉLITE...",
    gceLive: "SATÉLITE CAMS EN VIVO",
    gceOffline: "CACHÉ SIN CONEXIÓN LISTA",
    gceUseGps: "Usar Mi GPS",
    gceSearchPlaceholder: "Buscar cualquier ciudad (ej. Madrid, Bogotá, Ciudad de México)...",
    gceLocateCity: "Buscar Ciudad",
    gceSearching: "Buscando...",
    gceFetchCoords: "Consultar GPS",
    gceActivePin: "Punto Activo",
    gceOpenSat: "Abrir Vista Satelital Google Maps ↗",
    gceOpenTransit: "Corredor Transporte Público Google Maps ↗",
    gceOpenCycle: "Corredor Ciclista Aire Limpio ↗",
    gceTraceTitle: "Climate TRACE · Fuentes Satelitales de Emisiones",
    gceClimateUsTitle: "Climate.us y Referencias Climáticas Globales",
    gceExpAwait: "Esperando telemetría",
    gceExpLow: "Carga Baja de Partículas (Rango OMS)",
    gceExpMod: "Carga Moderada de Hollín / Aerosoles",
    gceExpHigh: "Alerta Elevada de Partículas / SLCP",
    onbBadge: "CarbonIQ · Guía Inicial",
    onbTitle: "Adapta Tu Espacio CarbonIQ",
    onbSkip: "Omitir ✕",
    onbStep1Title: "1. ¿Cuál Es Tu Rol Hoy en CarbonIQ?",
    onbStep1Sub: "Elige tu idioma y rol. Todos los módulos siguen disponibles en todo momento.",
    onbStep2Title: "2. Elige Tus Necesidades Inmediatas",
    onbStep2Sub: "Selecciona hasta 3 áreas para personalizar tu lista de inicio.",
    onbStep3Title: "3. Sin Custodia, Modo Sin Conexión y Límites",
    onbStep3Sub: "Así garantiza CarbonIQ transparencia regulatoria y funcionamiento sin conexión:",
    onbStep4Title: "4. Tu Lista de Inicio Personalizada",
    onbStep4Sub: "Marca cada paso al explorar. Tu idioma y progreso se guardan en este dispositivo.",
    onbBack: "← Atrás",
    onbNext: "Siguiente Paso →",
    onbEnterWorkspace: "Entrar al Espacio ✓",
    onbGuideLabel: "Guía",
    onbCompleted: "Completado",
    roleCommuter: "Viajero y Transporte",
    roleResearcher: "Investigador y Optimizador",
    roleOperator: "Recolector y Centro Hub",
    roleExporter: "Exportador Industrial / CBAM",
    roleRegulator: "Regulador y Política Pública",
  },
  ar: {
    ...EN,
    langLabel: "اللغة",
    upgradedOs: "النظام المطور",
    originalApp: "التطبيق الأصلي",
    pitchDeck: "العرض التقديمي",
    closeEsc: "إغلاق (Esc)",
    previous: "السابق",
    nextSlide: "الشريحة التالية",
    loading: "جاري تحميل CarbonIQ...",
    gceKicker: "المحرك العالمي · أقمار كوبرنيكوس CAMS · خرائط جوجل · Climate TRACE · Climate.us",
    gceTitle: "رصد جودة الهواء والغازات والممرات — لأي مدينة أو إحداثيات GPS",
    gceSubtitle:
      "استعلم عن أي إحداثيات على الأرض للحصول على بيانات الأقمار الصناعية لجودة الهواء والانبعاثات، وافتح خرائط جوجل الفضائية وممرات النقل النظيف ومؤشرات Climate.us.",
    gceSyncing: "جاري مزامنة القمر الصناعي...",
    gceLive: "بيانات CAMS المباشرة",
    gceOffline: "النسخة المحلية جاهزة",
    gceUseGps: "استخدم موقعي GPS",
    gceSearchPlaceholder: "ابحث عن أي مدينة في العالم (مثل القاهرة، الرياض، الدار البيضاء)...",
    gceLocateCity: "تحديد المدينة",
    gceSearching: "جاري البحث...",
    gceFetchCoords: "جلب الإحداثيات",
    gceActivePin: "الموقع النشط",
    gceOpenSat: "فتح خرائط جوجل الفضائية ↗",
    gceOpenTransit: "ممر النقل العام في خرائط جوجل ↗",
    gceOpenCycle: "مسار الدراجات للهواء النقي ↗",
    gceTraceTitle: "Climate TRACE · مصادر الانبعاثات عبر الأقمار الصناعية",
    gceClimateUsTitle: "Climate.us والمؤشرات المناخية العالمية",
    gceExpAwait: "بانتظار البيانات",
    gceExpLow: "مستوى جسيمات منخفض (معيار منظمة الصحة)",
    gceExpMod: "مستوى متوسط من الجسيمات والهباء",
    gceExpHigh: "تنبيه ارتفاع الجسيمات والملوثات",
    onbBadge: "CarbonIQ · دليل البدء السريع",
    onbTitle: "خصص مساحة عمل CarbonIQ الخاصة بك",
    onbSkip: "تخطي ✕",
    onbStep1Title: "1. ما هو دورك في استخدام CarbonIQ اليوم؟",
    onbStep1Sub: "اختر لغتك ودورك. جميع الوحدات تبقى متاحة ويمكن التبديل في أي وقت.",
    onbStep2Title: "2. اختر احتياجاتك الفورية",
    onbStep2Sub: "حدد حتى 3 مجالات لتخصيص قائمة البدء الخاصة بك.",
    onbStep3Title: "3. حدود عدم الحفظ والعمل دون إنترنت",
    onbStep3Sub: "تعرف على كيفية حماية الخصوصية والعمل دون اتصال والتحقق المشفر:",
    onbStep4Title: "4. قائمة البدء المخصصة لك",
    onbStep4Sub: "حدد المهام أثناء الاستكشاف. يتم حفظ اللغة والدور والتقدم محلياً.",
    onbBack: "رجوع →",
    onbNext: "← الخطوة التالية",
    onbEnterWorkspace: "دخول مساحة العمل ✓",
    onbGuideLabel: "الدليل",
    onbCompleted: "مكتمل",
    roleCommuter: "مسافر ومستخدم نقل",
    roleResearcher: "باحث ومطور نماذج",
    roleOperator: "مشغل مركز وجمع",
    roleExporter: "مصدّر صناعي / CBAM",
    roleRegulator: "جهة تنظيمية وصانع قرار",
  },
  tw: {
    ...EN,
    langLabel: "Kasa",
    upgradedOs: "App Foforo",
    originalApp: "App Dedaw",
    pitchDeck: "Nkyerɛkyerɛmu",
    closeEsc: "To Mu (Esc)",
    previous: "Akyi",
    nextSlide: "Nea Edi Hɔ",
    loading: "CarbonIQ rebue...",
    gceKicker: "Wiase Nyinaa GPS · CAMS Satellite · Google Maps · Climate TRACE · Climate.us",
    gceTitle: "Wiase Mframa Pa, Wisi ne Akwantuo Nsɛm — Kuro Biara anaa GPS",
    gceSubtitle:
      "Hwehwɛ kuro biara anaa GPS wɔ wiase mu nya mframa pa ne wisi ho nsɛm fi CAMS satellite, bue Google Maps Satellite ne akwantuo akwan pa, na hwɛ Climate TRACE ne Climate.us.",
    gceSyncing: "REHWEHWƐ SATELLITE...",
    gceLive: "CAMS SATELLITE NNSƐM",
    gceOffline: "OFFLINE NSƐM WƆ HƆ",
    gceUseGps: "Fa Me GPS",
    gceSearchPlaceholder: "Hwehwɛ kuro biara (sɛ ebia Accra, Kumasi, Lagos, London)...",
    gceLocateCity: "Hwehwɛ Kuro",
    gceSearching: "Rehwehwɛ...",
    gceFetchCoords: "Hwehwɛ GPS",
    gceActivePin: "Baabi a Yɛwɔ",
    gceOpenSat: "Bue Google Maps Satellite ↗",
    gceOpenTransit: "Google Maps Akwantuo Kwan ↗",
    gceOpenCycle: "Sakre Mframa Pa Kwan ↗",
    gceTraceTitle: "Climate TRACE · Satellite Wisi Fibea",
    gceClimateUsTitle: "Climate.us ne Wiase Wim Nsakrae Nsɛm",
    gceExpAwait: "Retwɛn nsɛm",
    gceExpLow: "Mframa Pa (Wisi Sua)",
    gceExpMod: "Wisi Wɔ Mfinimfini",
    gceExpHigh: "Kɔkɔbɔ: Wisi ne PM2.5 Dɔɔso",
    onbBadge: "CarbonIQ · Ahyɛase Akwankyerɛ",
    onbTitle: "Siesie Wo CarbonIQ Adwumayɛbea",
    onbSkip: "Twa Mu ✕",
    onbStep1Title: "1. Dɛn Na Wode CarbonIQ Bɛyɛ Ɛnnɛ?",
    onbStep1Sub: "Paw wo kasa ne wo dwumadi. Wubetumi abue biribiara bere biara.",
    onbStep2Title: "2. Paw Nea Wohia Ntɛm",
    onbStep2Sub: "Paw nneɛma bɛyɛ 3 na yɛnsiesie wo ahyɛase akwankyerɛ.",
    onbStep3Title: "3. Ahobammɔ, Offline ne Sika Ho Nhyehyɛe",
    onbStep3Sub: "CarbonIQ nnye sika anaa password; offline ne CIQ1 tokens yɛ adwuma ntɛm:",
    onbStep4Title: "4. Wo Ahyɛase Nneɛma a Ɛsɛ sɛ Woyɛ",
    onbStep4Sub: "Twa nsɛnkyerɛnne wɔ nea woawie so. Yɛkora wo kasa ne wo nhyehyɛe wɔ ha.",
    onbBack: "← Akyi",
    onbNext: "Nea Edi Hɔ →",
    onbEnterWorkspace: "Kɔ Adwumayɛbea ✓",
    onbGuideLabel: "Akwankyerɛ",
    onbCompleted: "Awie",
    roleCommuter: "Ɔkwantufo ne Akwantuo",
    roleResearcher: "Nhwehwɛmufo ne Nyansahufo",
    roleOperator: "Nwura Boaboani ne Hub",
    roleExporter: "Nneɛma Kra/Tɔn (CBAM)",
    roleRegulator: "Aban ne Mmara Hwɛfo",
  },
  sw: {
    ...EN,
    langLabel: "Lugha",
    upgradedOs: "Mfumo Mpya",
    originalApp: "Programu Asili",
    pitchDeck: "Muhtasari",
    closeEsc: "Funga (Esc)",
    previous: "Nyuma",
    nextSlide: "Inayofuata",
    loading: "Inapakia CarbonIQ...",
    gceKicker: "Injini ya Dunia · Satelaiti ya CAMS · Google Maps · Climate TRACE · Climate.us",
    gceTitle: "Takwimu za Hewa, Gesi na Njia Safi — Mji Wowote au GPS",
    gceSubtitle:
      "Tafuta eneo lolote duniani kupata takwimu za satelaiti ya CAMS, fungua Google Maps Satellite na njia za usafiri wa umma, na linganisha na Climate TRACE na Climate.us.",
    gceSyncing: "INASAWASISHA SATELAITI...",
    gceLive: "SATELAITI YA CAMS MOJA KWA MOJA",
    gceOffline: "HIFADHI YA OFFLINE TAYARI",
    gceUseGps: "Tumia GPS Yangu",
    gceSearchPlaceholder: "Tafuta mji wowote duniani (mf. Nairobi, Dar es Salaam, Kigali)...",
    gceLocateCity: "Tafuta Mji",
    gceSearching: "Inatafuta...",
    gceFetchCoords: "Vuta GPS",
    gceActivePin: "Eneo Linaloonyeshwa",
    gceOpenSat: "Fungua Google Maps Satellite ↗",
    gceOpenTransit: "Njia ya Usafiri wa Umma Google Maps ↗",
    gceOpenCycle: "Njia ya Baiskeli ya Hewa Safi ↗",
    gceTraceTitle: "Climate TRACE · Vyanzo vya Uzalishaji Gesi",
    gceClimateUsTitle: "Climate.us na Viashiria vya Tabianchi Duniani",
    gceExpAwait: "Inasubiri takwimu",
    gceExpLow: "Kiwango Kidogo cha Chembe (WHO)",
    gceExpMod: "Kiwango cha Wastani cha Moshi",
    gceExpHigh: "Tahadhari: Kiwango cha Juu cha PM2.5",
    onbBadge: "CarbonIQ · Mwongozo wa Kuanza",
    onbTitle: "Sanidi Eneo Lako la CarbonIQ",
    onbSkip: "Ruka ✕",
    onbStep1Title: "1. Unatumia CarbonIQ Kama Nani Leo?",
    onbStep1Sub: "Chagua lugha na jukumu lako. Moduli zote zinasalia wazi wakati wowote.",
    onbStep2Title: "2. Chagua Mahitaji Yako ya Haraka",
    onbStep2Sub: "Chagua hadi maeneo 3 ili kuandaa orodha yako ya kuanza.",
    onbStep3Title: "3. Usalama, Offline na Mipaka ya Malipo",
    onbStep3Sub: "Jinsi CarbonIQ inavyolinda faragha, kufanya kazi bila mtandao na vocha za CIQ1:",
    onbStep4Title: "4. Orodha Yako Maalum ya Kuanza",
    onbStep4Sub: "Weka alama unapokamilisha hatua. Lugha na maendeleo yako yanahifadhiwa hapa.",
    onbBack: "← Nyuma",
    onbNext: "Hatua Inayofuata →",
    onbEnterWorkspace: "Ingia Kazini ✓",
    onbGuideLabel: "Mwongozo",
    onbCompleted: "Imekamilika",
    roleCommuter: "Msafiri na Usafiri",
    roleResearcher: "Mtafiti na Mchambuzi",
    roleOperator: "Mkusanyaji na Kituo",
    roleExporter: "Msafirishaji / CBAM",
    roleRegulator: "Mdhibiti na Mtunga Sera",
  },
  pt: {
    ...EN,
    langLabel: "Idioma",
    upgradedOs: "OS Atualizado",
    originalApp: "App Original",
    pitchDeck: "Apresentação",
    closeEsc: "Fechar (Esc)",
    previous: "Anterior",
    nextSlide: "Próximo",
    loading: "Carregando CarbonIQ...",
    gceKicker: "Motor Global · Satélite Copernicus CAMS · Google Maps · Climate TRACE · Climate.us",
    gceTitle: "Telemetria Global de Ar, GEE e Corredores — Qualquer Cidade ou GPS",
    gceSubtitle:
      "Consulte qualquer coordenada do planeta para telemetria satelital CAMS de ar e GEE, abra o Google Maps Satélite e corredores limpos, e compare com Climate TRACE e Climate.us.",
    gceSyncing: "SINCRONIZANDO SATÉLITE...",
    gceLive: "SATÉLITE CAMS AO VIVO",
    gceOffline: "CACHE OFFLINE PRONTO",
    gceUseGps: "Usar Meu GPS",
    gceSearchPlaceholder: "Pesquisar qualquer cidade (ex. São Paulo, Luanda, Lisboa)...",
    gceLocateCity: "Localizar",
    gceSearching: "Pesquisando...",
    gceFetchCoords: "Buscar GPS",
    gceActivePin: "Ponto Ativo",
    gceOpenSat: "Abrir Visão Satélite Google Maps ↗",
    gceOpenTransit: "Corredor Transporte Público Google Maps ↗",
    gceOpenCycle: "Corredor Cicloviário Ar Limpo ↗",
    gceTraceTitle: "Climate TRACE · Fontes Satelitais de Emissões",
    gceClimateUsTitle: "Climate.us e Referências Climáticas Globais",
    gceExpAwait: "Aguardando telemetria",
    gceExpLow: "Baixa Carga de Partículas (OMS)",
    gceExpMod: "Carga Moderada de Fuligem / Aerossóis",
    gceExpHigh: "Alerta Elevado de Partículas / SLCP",
    onbBadge: "CarbonIQ · Guia Inicial",
    onbTitle: "Personalize Seu Espaço CarbonIQ",
    onbSkip: "Pular ✕",
    onbStep1Title: "1. Qual É o Seu Perfil Hoje no CarbonIQ?",
    onbStep1Sub: "Escolha seu idioma e perfil. Todos os módulos permanecem acessíveis.",
    onbStep2Title: "2. Selecione Suas Necessidades Imediatas",
    onbStep2Sub: "Escolha até 3 focos para personalizar sua lista inicial.",
    onbStep3Title: "3. Sem Custódia, Modo Offline e Liquidação",
    onbStep3Sub: "Veja como o CarbonIQ garante conformidade e operação offline:",
    onbStep4Title: "4. Sua Lista Inicial Personalizada",
    onbStep4Sub: "Marque as etapas conforme explora. Seu idioma e progresso ficam salvos localmente.",
    onbBack: "← Voltar",
    onbNext: "Próxima Etapa →",
    onbEnterWorkspace: "Entrar no Espaço ✓",
    onbGuideLabel: "Guia",
    onbCompleted: "Concluído",
    roleCommuter: "Passageiro e Viajante",
    roleResearcher: "Pesquisador e Otimizador",
    roleOperator: "Coletor e Operador de Hub",
    roleExporter: "Exportador Industrial / CBAM",
    roleRegulator: "Regulador e Gestor Público",
  },
  zh: {
    ...EN,
    langLabel: "语言",
    upgradedOs: "升级系统",
    originalApp: "原版应用",
    pitchDeck: "演示文稿",
    closeEsc: "关闭 (Esc)",
    previous: "上一页",
    nextSlide: "下一页",
    loading: "正在加载 CarbonIQ...",
    gceKicker: "全球坐标引擎 · 哥白尼 CAMS 卫星 · Google 地图 · Climate TRACE · Climate.us",
    gceTitle: "全球空气、温室气体与低碳走廊遥测 — 支持任意城市或 GPS 坐标",
    gceSubtitle:
      "查询全球任意坐标的 CAMS 卫星空气质量与温室气体数据，打开 Google 卫星地图与公共交通走廊，并对照 Climate TRACE 排放源与 Climate.us 全球基准。",
    gceSyncing: "正在同步卫星数据...",
    gceLive: "CAMS 卫星实时数据",
    gceOffline: "离线缓存就绪",
    gceUseGps: "使用我的 GPS",
    gceSearchPlaceholder: "搜索全球任意城市（如 上海、东京、新加坡、伦敦）...",
    gceLocateCity: "定位城市",
    gceSearching: "搜索中...",
    gceFetchCoords: "获取坐标",
    gceActivePin: "当前坐标",
    gceOpenSat: "打开 Google 卫星地图 ↗",
    gceOpenTransit: "Google 地图公共交通走廊 ↗",
    gceOpenCycle: "洁净空气骑行路线 ↗",
    gceTraceTitle: "Climate TRACE · 卫星排放源追踪",
    gceClimateUsTitle: "Climate.us 全球气候基准参考",
    gceExpAwait: "等待遥测数据",
    gceExpLow: "颗粒物负荷较低（世卫组织标准）",
    gceExpMod: "中等烟尘 / 气溶胶负荷",
    gceExpHigh: "高颗粒物 / 短期气候污染物警报",
    onbBadge: "CarbonIQ · 新手引导",
    onbTitle: "定制您的 CarbonIQ 工作区",
    onbSkip: "跳过 ✕",
    onbStep1Title: "1. 您今天以什么身份使用 CarbonIQ？",
    onbStep1Sub: "选择您的语言与角色。所有功能模块随时保持开放并可切换。",
    onbStep2Title: "2. 选择您当前的重点需求",
    onbStep2Sub: "最多选择 3 个重点方向，系统将自动生成专属启动清单。",
    onbStep3Title: "3. 非托管合规、离线模式与凭证边界",
    onbStep3Sub: "了解 CarbonIQ 如何保障隐私、支持离线缓存以及验证 CIQ1 签名凭证：",
    onbStep4Title: "4. 您的专属首次使用清单",
    onbStep4Sub: "探索时可逐项勾选，语言、角色和进度均保存在本地设备。",
    onbBack: "← 上一步",
    onbNext: "下一步 →",
    onbEnterWorkspace: "进入工作区 ✓",
    onbGuideLabel: "指南",
    onbCompleted: "已完成",
    roleCommuter: "通勤与出行者",
    roleResearcher: "研究员与优化人员",
    roleOperator: "回收与枢纽运营方",
    roleExporter: "工业与 CBAM 出口方",
    roleRegulator: "监管与政策制定者",
  },
};

const STORAGE_LOCALE_KEY = "ciq_locale_v1";
const LOCALE_EVENT = "ciq:locale-change";

export function isLocaleCode(val: string | null | undefined): val is LocaleCode {
  return (
    val === "en" ||
    val === "fr" ||
    val === "es" ||
    val === "ar" ||
    val === "tw" ||
    val === "sw" ||
    val === "pt" ||
    val === "zh"
  );
}

export function detectBrowserLocale(): LocaleCode {
  if (typeof navigator === "undefined") return "en";
  const langs = Array.isArray(navigator.languages) && navigator.languages.length > 0
    ? navigator.languages
    : [navigator.language || "en"];
  for (const raw of langs) {
    const base = raw.toLowerCase().split("-")[0];
    if (base === "ak" || base === "tw") return "tw";
    if (isLocaleCode(base)) return base;
  }
  return "en";
}

function applyDocumentLocale(code: LocaleCode) {
  if (typeof document === "undefined") return;
  const meta = SUPPORTED_LOCALES.find((l) => l.code === code) || SUPPORTED_LOCALES[0];
  document.documentElement.lang = meta.code;
  document.documentElement.dir = meta.dir;
}

export function useI18n() {
  const [locale, setLocaleState] = useState<LocaleCode>("en");

  useEffect(() => {
    let initial: LocaleCode = "en";
    try {
      const saved = window.localStorage.getItem(STORAGE_LOCALE_KEY);
      if (isLocaleCode(saved)) {
        initial = saved;
      } else {
        initial = detectBrowserLocale();
      }
    } catch {
      initial = detectBrowserLocale();
    }
    setLocaleState(initial);
    applyDocumentLocale(initial);

    const onChange = (e: Event) => {
      const custom = e as CustomEvent<LocaleCode>;
      if (isLocaleCode(custom.detail)) {
        setLocaleState(custom.detail);
        applyDocumentLocale(custom.detail);
      }
    };
    window.addEventListener(LOCALE_EVENT, onChange);
    return () => window.removeEventListener(LOCALE_EVENT, onChange);
  }, []);

  const setLocale = useCallback((next: LocaleCode) => {
    setLocaleState(next);
    applyDocumentLocale(next);
    try {
      window.localStorage.setItem(STORAGE_LOCALE_KEY, next);
    } catch {
      // Ignore restricted storage
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent<LocaleCode>(LOCALE_EVENT, { detail: next }));
    }
  }, []);

  const meta = SUPPORTED_LOCALES.find((l) => l.code === locale) || SUPPORTED_LOCALES[0];

  return {
    locale,
    setLocale,
    dir: meta.dir,
    meta,
    t: DICTIONARIES[locale],
    locales: SUPPORTED_LOCALES,
  };
}
