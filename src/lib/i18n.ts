"use client";

import { useCallback, useEffect, useState } from "react";

export type LocaleCode = "en" | "fr" | "es" | "ar" | "tw" | "yo" | "ha" | "sw" | "hi" | "pt" | "id" | "zh";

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
  { code: "hi", nativeName: "हिन्दी (Hindi)", englishName: "Hindi", dir: "ltr", geoApiLang: "hi" },
  { code: "yo", nativeName: "Yorùbá", englishName: "Yoruba", dir: "ltr", geoApiLang: "en" },
  { code: "ha", nativeName: "Hausa", englishName: "Hausa", dir: "ltr", geoApiLang: "en" },
  { code: "id", nativeName: "Bahasa Indonesia", englishName: "Indonesian", dir: "ltr", geoApiLang: "id" },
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
  // Core Mission (Citizenry + Policymakers Carbon Reduction & Offset)
  missionKicker: string;
  missionTitle: string;
  missionSubtitle: string;
  missionExpand: string;
  missionCollapse: string;
  missionCitizenTag: string;
  missionCitizenTitle: string;
  missionCitizenBody: string;
  missionBridgeTag: string;
  missionBridgeTitle: string;
  missionBridgeBody: string;
  missionPolicyTag: string;
  missionPolicyTitle: string;
  missionPolicyBody: string;
  // UN Sustainable Development Goals (SDGs)
  sdgKicker: string;
  sdgDisclaimer: string;
  sdgCitizenLabel: string;
  sdgPolicyLabel: string;
  sdgModuleLabel: string;
  sdg13Title: string;
  sdg11Title: string;
  sdg7Title: string;
  sdg12Title: string;
  sdg3Title: string;
  sdg17Title: string;
  // High-Tech Multi-Model Weather Super-Ensemble
  wxKicker: string;
  wxTitle: string;
  wxSubtitle: string;
  wxSyncing: string;
  wxConfidence: string;
  wxOffline: string;
  wxRefresh: string;
  wxConsensusTemp: string;
  wxSolarWindow: string;
  wxModelMatrix: string;
  wxHourly12: string;
  wxDaily5: string;
  mapKicker: string;
  mapTitle: string;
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
  missionKicker: "Core Purpose · Global Carbon Reduction & Offsetting Platform",
  missionTitle: "Reducing & Offsetting Carbon Emissions by Uniting Citizens and Key Policymakers",
  missionSubtitle:
    "CarbonIQ connects everyday citizen climate actions with evidence-driven policy decisions—turning verifiable transit, recycling, clean-cooking, and energy reductions into measurable carbon offsets and cleaner air.",
  missionExpand: "Show How It Works",
  missionCollapse: "Compact View",
  missionCitizenTag: "01 · Everyday Citizenry",
  missionCitizenTitle: "Take Action & Lower Daily Emissions",
  missionCitizenBody:
    "Choose low-emission transit corridors, shift appliances to solar windows, sort waste, and track live satellite air quality from any city.",
  missionBridgeTag: "02 · Shared Verification Bridge",
  missionBridgeTitle: "Measurable Reductions & Offset Provenance",
  missionBridgeBody:
    "Pairs Copernicus CAMS & Climate TRACE satellite telemetry with two-stage weighbridge locks and optimization models to quantify real emissions cuts.",
  missionPolicyTag: "03 · Key Policymakers",
  missionPolicyTitle: "Shape High-Impact Climate Policy",
  missionPolicyBody:
    "Use anonymized zone-level data, corridor simulations, and transparent pre-audit provenance to direct funding, infrastructure, and carbon-offset programs.",
  sdgKicker: "Targeted UN Sustainable Development Goals (Click any SDG)",
  sdgDisclaimer: "Aligned with UN 2030 Agenda targets (independent initiative)",
  sdgCitizenLabel: "Citizen Action",
  sdgPolicyLabel: "Policymaker Impact",
  sdgModuleLabel: "Active Module",
  sdg13Title: "Climate Action",
  sdg11Title: "Sustainable Cities & Communities",
  sdg7Title: "Affordable & Clean Energy",
  sdg12Title: "Responsible Consumption & Production",
  sdg3Title: "Good Health & Well-Being",
  sdg17Title: "Partnerships for the Goals",
  wxKicker: "High-Tech Weather Super-Ensemble · ECMWF IFS 9km · ECMWF AIFS AI · NOAA GFS · DWD ICON",
  wxTitle: "Multi-Model AI + Physics Weather Forecast",
  wxSubtitle:
    "Fuses 4 independent global physics & AI models plus perturbed ensemble percentiles to quantify exact forecast confidence, solar VPP windows, storm CAPE, and PM2.5 humidity drift.",
  wxSyncing: "SYNCING 4 MODELS...",
  wxConfidence: "AGREEMENT",
  wxOffline: "CACHED FORECAST",
  wxRefresh: "Refresh Models",
  wxConsensusTemp: "4-Model Temp",
  wxSolarWindow: "Peak Solar VPP Window",
  wxModelMatrix: "Live Inter-Model Comparison (Physics NWP vs. AI)",
  wxHourly12: "Next 6 Hours (Consensus Mean)",
  wxDaily5: "5-Day Multi-Model Outlook",
  mapKicker: "Interactive Global Maps · Satellite & Street Tiles · Exact 8-Qubit QUBO · Live Climate Accuracy",
  mapTitle: "CarbonIQ Interactive Maps & Qubit Clean-Air Corridor Explorer",
};

const DICTIONARIES: Record<LocaleCode, TranslationDict> = {
  en: EN,
  fr: {
    ...EN,
    wxKicker: "Super-Ensemble Météo · ECMWF IFS 9km · ECMWF AIFS IA · NOAA GFS · DWD ICON",
    wxTitle: "Prévision Météo Haute Précision IA + Physique",
    wxSubtitle: "Fusionne 4 modèles mondiaux et un ensemble probabiliste pour la confiance, le solaire VPP et les orages.",
    wxSyncing: "SYNCHRO 4 MODÈLES...",
    wxConfidence: "ACCORD",
    wxOffline: "CACHE HORS LIGNE",
    wxRefresh: "Actualiser",
    wxConsensusTemp: "Temp. 4 Modèles",
    wxSolarWindow: "Fenêtre Solaire VPP",
    wxModelMatrix: "Comparaison Inter-Modèles (Physique vs IA)",
    wxHourly12: "Prochaines 6 Heures (Moyenne)",
    wxDaily5: "Prévisions Multi-Modèles 5 Jours",
    sdgKicker: "Objectifs de Développement Durable (ODD) Ciblés (Cliquez pour détails)",
    sdgDisclaimer: "Aligné sur l'Agenda 2030 de l'ONU (initiative indépendante)",
    sdgCitizenLabel: "Action Citoyenne",
    sdgPolicyLabel: "Levier Décideurs",
    sdgModuleLabel: "Module Actif",
    sdg13Title: "Mesures relatives à la lutte contre les changements climatiques",
    sdg11Title: "Villes et communautés durables",
    sdg7Title: "Énergie propre et d'un coût abordable",
    sdg12Title: "Consommation et production responsables",
    sdg3Title: "Bonne santé et bien-être",
    sdg17Title: "Partenariats pour la réalisation des objectifs",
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
    missionKicker: "Mission Principale · Réduction & Compensation Carbone Mondiale",
    missionTitle: "Réduire et Compenser les Émissions de Carbone en Unissant Citoyens et Décideurs",
    missionSubtitle:
      "CarbonIQ relie les gestes climatiques quotidiens des citoyens aux politiques publiques fondées sur des preuves pour réduire et compenser durablement les émissions de carbone.",
    missionExpand: "Voir le fonctionnement",
    missionCollapse: "Vue compacte",
    missionCitizenTag: "01 · Citoyens",
    missionCitizenTitle: "Agir et Réduire les Émissions Quotidiennes",
    missionCitizenBody:
      "Privilégiez les corridors bas-carbone, décalez les charges vers le solaire, triez les déchets et suivez la qualité de l'air par satellite.",
    missionBridgeTag: "02 · Passerelle Vérifiée",
    missionBridgeTitle: "Réductions Mesurables & Traçabilité",
    missionBridgeBody:
      "Combine la télémétrie satellitaire CAMS et Climate TRACE avec la double vérification en centre de pesage pour quantifier chaque baisse d'émissions.",
    missionPolicyTag: "03 · Décideurs Clés",
    missionPolicyTitle: "Orienter des Politiques Climatiques Efficaces",
    missionPolicyBody:
      "Exploitez des indicateurs anonymisés par zone et des simulations de corridors pour cibler les financements et programmes de compensation carbone.",
  },
  es: {
    ...EN,
    wxKicker: "Super-Conjunto Meteorológico · ECMWF IFS 9km · ECMWF AIFS IA · NOAA GFS · DWD ICON",
    wxTitle: "Pronóstico Meteorológico IA + Física de Alta Precisión",
    wxSubtitle: "Combina 4 modelos globales y un conjunto probabilístico para confianza, energía solar VPP y tormentas.",
    wxSyncing: "SINCRONIZANDO 4 MODELOS...",
    wxConfidence: "ACUERDO",
    wxOffline: "CACHÉ OFFLINE",
    wxRefresh: "Actualizar",
    wxConsensusTemp: "Temp. 4 Modelos",
    wxSolarWindow: "Ventana Solar VPP",
    wxModelMatrix: "Comparación Entre Modelos (Física vs IA)",
    wxHourly12: "Próximas 6 Horas (Consenso)",
    wxDaily5: "Pronóstico Multi-Modelo a 5 Días",
    sdgKicker: "Objetivos de Desarrollo Sostenible (ODS) Prioritarios (Haz clic)",
    sdgDisclaimer: "Alineado con la Agenda 2030 de la ONU (iniciativa independiente)",
    sdgCitizenLabel: "Acción Ciudadana",
    sdgPolicyLabel: "Impacto Político",
    sdgModuleLabel: "Módulo Activo",
    sdg13Title: "Acción por el Clima",
    sdg11Title: "Ciudades y Comunidades Sostenibles",
    sdg7Title: "Energía Asequible y No Contaminante",
    sdg12Title: "Producción y Consumo Responsables",
    sdg3Title: "Salud y Bienestar",
    sdg17Title: "Alianzas para Lograr los Objetivos",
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
    missionKicker: "Propósito Central · Reducción y Compensación Global de Carbono",
    missionTitle: "Reducir y Compensar Emisiones de Carbono Uniendo a la Ciudadanía y a los Responsables Políticos",
    missionSubtitle:
      "CarbonIQ conecta las acciones climáticas diarias de los ciudadanos con decisiones de política pública basadas en evidencia para reducir y compensar emisiones de forma medible.",
    missionExpand: "Ver cómo funciona",
    missionCollapse: "Vista compacta",
    missionCitizenTag: "01 · Ciudadanía",
    missionCitizenTitle: "Actúa y Reduce Emisiones Diarias",
    missionCitizenBody:
      "Usa corredores de transporte limpio, desplaza consumos a horarios solares, recicla y consulta la calidad del aire satelital en cualquier ciudad.",
    missionBridgeTag: "02 · Puente Verificable",
    missionBridgeTitle: "Reducciones Medibles y Trazabilidad",
    missionBridgeBody:
      "Une datos satelitales CAMS y Climate TRACE con verificación en dos etapas y modelos de optimización para cuantificar reducciones y compensaciones.",
    missionPolicyTag: "03 · Responsables Políticos",
    missionPolicyTitle: "Diseña Políticas Climáticas de Alto Impacto",
    missionPolicyBody:
      "Utiliza resúmenes anónimos por zona y simulaciones de corredores para dirigir inversión pública, infraestructura y programas de compensación.",
  },
  ar: {
    ...EN,
    wxKicker: "التنبؤ الجوي الفائق · ECMWF IFS 9km · ECMWF AIFS AI · NOAA GFS · DWD ICON",
    wxTitle: "توقعات الطقس عالية الدقة (نماذج الفيزياء + الذكاء الاصطناعي)",
    wxSubtitle: "يدمج 4 نماذج عالمية ومجموعة احتمالية لحساب دقة التوقعات ونوافذ الطاقة الشمسية والعواصف.",
    wxSyncing: "مزامنة 4 نماذج...",
    wxConfidence: "توافق",
    wxOffline: "توقعات مخزنة",
    wxRefresh: "تحديث النماذج",
    wxConsensusTemp: "حرارة 4 نماذج",
    wxSolarWindow: "ذروة الطاقة الشمسية VPP",
    wxModelMatrix: "مقارنة مباشرة بين النماذج (فيزياء مقابل ذكاء اصطناعي)",
    wxHourly12: "الساعات الـ 6 القادمة (متوسط)",
    wxDaily5: "توقعات 5 أيام متعددة النماذج",
    sdgKicker: "أهداف التنمية المستدامة المستهدفة (انقر على أي هدف)",
    sdgDisclaimer: "متوافق مع أجندة الأمم المتحدة 2030 (مبادرة مستقلة)",
    sdgCitizenLabel: "دور المواطن",
    sdgPolicyLabel: "أثر صناع القرار",
    sdgModuleLabel: "الوحدة النشطة",
    sdg13Title: "العمل المناخي",
    sdg11Title: "مدن ومجتمعات محلية مستدامة",
    sdg7Title: "طاقة نظيفة وبأسعار معقولة",
    sdg12Title: "الاستهلاك والإنتاج المسؤولان",
    sdg3Title: "الصحة الجيدة والرفاه",
    sdg17Title: "عقد الشراكات لتحقيق الأهداف",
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
    missionKicker: "الهدف الأساسي · منصة عالمية لخفض وتعويض انبعاثات الكربون",
    missionTitle: "خفض وتعويض انبعاثات الكربون عبر توحيد المواطنين وصناع القرار الرئيسيين",
    missionSubtitle:
      "يربط CarbonIQ الممارسات المناخية اليومية للمواطنين بقرارات السياسات العامة المبنية على البيانات لتحقيق خفض وتعويض ملموس لانبعاثات الكربون.",
    missionExpand: "عرض طريقة العمل",
    missionCollapse: "عرض مختصر",
    missionCitizenTag: "01 · المواطنون",
    missionCitizenTitle: "بادر بخفض الانبعاثات اليومية",
    missionCitizenBody:
      "اختر مسارات النقل النظيف، وانقل الأحمال الكهربائية إلى ساعات الطاقة الشمسية، وفرز النفايات، وتابع جودة الهواء عبر الأقمار الصناعية.",
    missionBridgeTag: "02 · جسر التحقق المشترك",
    missionBridgeTitle: "خفض قابل للقياس وموثوقية التعويض",
    missionBridgeBody:
      "يدمج بيانات الأقمار الصناعية CAMS وClimate TRACE مع التحقق ثنائي المرحلة لقياس خفض الانبعاثات بدقة وشفافية.",
    missionPolicyTag: "03 · صناع القرار الرئيسيون",
    missionPolicyTitle: "صياغة سياسات مناخية عالية الأثر",
    missionPolicyBody:
      "استفد من البيانات المجمعة المجهولة حسب المناطق ومحاكاة الممرات لتوجيه التمويل والبنية التحتية وبرامج تعويض الكربون.",
  },
  tw: {
    ...EN,
    wxKicker: "Wim Nsakrae Nhwehwɛmu · ECMWF IFS 9km · AIFS AI · NOAA GFS · DWD ICON",
    wxTitle: "Wim Tebea Ho Kɔmputa & AI Nkaebɔ a Ɛyɛ Pɛpɛɛpɛ",
    wxSubtitle: "Ɛka wiase wim nhwehwɛmu 4 bom kyerɛ osu, owia ahoɔden bere, ne mframa ahoɔden.",
    wxSyncing: "REHWEHWƐ NHYEHYƐE 4...",
    wxConfidence: "GYIDI",
    wxOffline: "OFFLINE NSƐM",
    wxRefresh: "San Hwɛ",
    wxConsensusTemp: "Ahuhuro (4)",
    wxSolarWindow: "Awia Ahoɔden Bere",
    wxModelMatrix: "Nhyehyɛe 4 Ntotoho (Physics ne AI)",
    wxHourly12: "Nnɔnhwerew 6 a Ɛreba",
    wxDaily5: "Nnafua 5 Wim Tebea",
    sdgKicker: "UN SDG Botae 6 a Yɛreyɛ Ho Adwuma (Mia biara so hwɛ)",
    sdgDisclaimer: "Ɛne UN 2030 Agenda nhyehyɛe hyia",
    sdgCitizenLabel: "Ɔmanfo Dwumadi",
    sdgPolicyLabel: "Aban Mpanimfo Mmoa",
    sdgModuleLabel: "Adwumayɛbea",
    sdg13Title: "Wim Nsakrae Ho Dwumadi",
    sdg11Title: "Nkuro ne Mmpɔtam a Ɛkɔ So Daa",
    sdg7Title: "Ahoɔden Pa a Ne Bo Nyɛ Den",
    sdg12Title: "Adidie ne Nneɛmayɛ Pa",
    sdg3Title: "Apɔwmuden ne Ahotɔ",
    sdg17Title: "Nkabom Ma Botae No",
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
    missionKicker: "Botae Titiriw · Wiase Wisi (Carbon) Twa ne Akatua",
    missionTitle: "Yɛretew Carbon Wisi So na Yɛapata So Denam Ɔmanfo ne Aban Mpanimfo Nkabom So",
    missionSubtitle:
      "CarbonIQ ka ɔmanfo da biara nneyɛe pa ne aban mpanimfo gyinaesi bom de tew wisi (carbon emissions) so na ɛma mframa pa ne carbon offsets a wotumi susuw.",
    missionExpand: "Kyerɛ Sɛnea Ɛyɛ Adwuma",
    missionCollapse: "Twa Mu Kakra",
    missionCitizenTag: "01 · Ɔmanfo Nyinaa",
    missionCitizenTitle: "Tew Da Biara Wisi So",
    missionCitizenBody:
      "Fa akwantuo kwan pa, fa awia ahoɔden yɛ adwuma, boaboa nwura ano, na hwɛ satellite mframa pa wɔ kuro biara mu.",
    missionBridgeTag: "02 · Nkabom ne Adanse",
    missionBridgeTitle: "Wisi Twa a Wotumi Susuw",
    missionBridgeBody:
      "Ɛde CAMS ne Climate TRACE satellite nsɛm ka weighbridge nhwehwɛmu abien ho de kyerɛ wisi a yɛatew so ampa.",
    missionPolicyTag: "03 · Aban ne Mmara Hwɛfo",
    missionPolicyTitle: "Yɛ Nhyehyɛe Pa Ma Wim Nsakrae",
    missionPolicyBody:
      "Fa mmeae nsɛm a ɛmmɔ obiara din ne akwantuo nhwehwɛmu di dwuma de boa sikasɛm, akwan pa, ne carbon-offset nhyehyɛe.",
  },
  sw: {
    ...EN,
    wxKicker: "Utabiri wa Hali ya Hewa · ECMWF IFS 9km · AIFS AI · NOAA GFS · DWD ICON",
    wxTitle: "Utabiri Sahihi wa Hali ya Hewa (Fizikia + AI)",
    wxSubtitle: "Inaunganisha mifumo 4 ya kimataifa na takwimu za uwezekano kwa jua la VPP na dhoruba.",
    wxSyncing: "INASAWASISHA MIFUMO 4...",
    wxConfidence: "UAFIAKI",
    wxOffline: "HIFADHI OFFLINE",
    wxRefresh: "Sasisha",
    wxConsensusTemp: "Joto (Mifumo 4)",
    wxSolarWindow: "Dirisha la Jua VPP",
    wxModelMatrix: "Ulinganisho wa Mifumo 4 (Fizikia na AI)",
    wxHourly12: "Saa 6 Zijazo (Wastani)",
    wxDaily5: "Utabiri wa Siku 5",
    sdgKicker: "Malengo 6 ya Maendeleo Endelevu (SDG) Tunayolenga (Bofya)",
    sdgDisclaimer: "Inalingana na Ajenda ya UN 2030 (mpango huru)",
    sdgCitizenLabel: "Hatua ya Mwananchi",
    sdgPolicyLabel: "Athari za Sera",
    sdgModuleLabel: "Moduli Husika",
    sdg13Title: "Hatua Dhidi ya Tabianchi",
    sdg11Title: "Miji na Jamii Endelevu",
    sdg7Title: "Nishati Safi na Nafuu",
    sdg12Title: "Matumizi na Uzalishaji Bora",
    sdg3Title: "Afya Njema na Ustawi",
    sdg17Title: "Ushirikiano kwa Malengo",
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
    missionKicker: "Lengo Kuu · Kupunguza na Kufidia Uzalishaji wa Kaboni Duniani",
    missionTitle: "Kupunguza na Kufidia Uzalishaji wa Kaboni kwa Kuunganisha Wananchi na Watunga Sera Wakuu",
    missionSubtitle:
      "CarbonIQ inaunganisha hatua za kila siku za wananchi na maamuzi ya sera yanayotegemea ushahidi ili kupunguza na kufidia hewa chafu ya kaboni kwa uwazi.",
    missionExpand: "Onyesha Inavyofanya Kazi",
    missionCollapse: "Mwonekano Mfupi",
    missionCitizenTag: "01 · Wananchi",
    missionCitizenTitle: "Chukua Hatua Kupunguza Hewa Chafu",
    missionCitizenBody:
      "Chagua njia safi za usafiri, hamisha matumizi ya umeme saa za jua, tenga taka, na fuatilia ubora wa hewa kwa satelaiti.",
    missionBridgeTag: "02 · Daraja la Uthibitisho",
    missionBridgeTitle: "Vipimo Halisi vya Kupunguza na Fidia",
    missionBridgeBody:
      "Inaunganisha satelaiti za CAMS na Climate TRACE na uthibitisho wa hatua mbili ili kupima punguzo halisi la kaboni.",
    missionPolicyTag: "03 · Watunga Sera Wakuu",
    missionPolicyTitle: "Unda Sera Zenye Matokeo Makubwa",
    missionPolicyBody:
      "Tumia takwimu zisizotaja watu binafsi na mifumo ya njia kuelekeza ufadhili, miundombinu, na mipango ya fidia ya kaboni.",
  },
  pt: {
    ...EN,
    wxKicker: "Super-Conjunto Climático · ECMWF IFS 9km · AIFS IA · NOAA GFS · DWD ICON",
    wxTitle: "Previsão Meteorológica de Alta Precisão IA + Física",
    wxSubtitle: "Integra 4 modelos globais e conjunto probabilístico para confiança, janela solar VPP e tempestades.",
    wxSyncing: "SINCRONIZANDO 4 MODELOS...",
    wxConfidence: "CONSENSO",
    wxOffline: "CACHE OFFLINE",
    wxRefresh: "Atualizar",
    wxConsensusTemp: "Temp. 4 Modelos",
    wxSolarWindow: "Janela Solar VPP",
    wxModelMatrix: "Comparação Entre Modelos (Física vs IA)",
    wxHourly12: "Próximas 6 Horas (Média)",
    wxDaily5: "Previsão Multi-Modelo 5 Dias",
    sdgKicker: "Objetivos de Desenvolvimento Sustentável (ODS) Alvo (Clique)",
    sdgDisclaimer: "Alinhado à Agenda 2030 da ONU (iniciativa independente)",
    sdgCitizenLabel: "Ação Cidadã",
    sdgPolicyLabel: "Impacto de Políticas",
    sdgModuleLabel: "Módulo Ativo",
    sdg13Title: "Ação Contra a Mudança Global do Clima",
    sdg11Title: "Cidades e Comunidades Sustentáveis",
    sdg7Title: "Energia Limpa e Acessível",
    sdg12Title: "Consumo e Produção Responsáveis",
    sdg3Title: "Saúde e Bem-Estar",
    sdg17Title: "Parcerias e Meios de Implementação",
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
    missionKicker: "Propósito Central · Redução e Compensação Global de Carbono",
    missionTitle: "Reduzir e Compensar Emissões de Carbono Unindo Cidadãos e Formuladores de Políticas",
    missionSubtitle:
      "O CarbonIQ conecta ações climáticas cotidianas dos cidadãos a decisões públicas baseadas em evidências para reduzir e compensar emissões de carbono de forma mensurável.",
    missionExpand: "Ver como funciona",
    missionCollapse: "Visão compacta",
    missionCitizenTag: "01 · Cidadãos",
    missionCitizenTitle: "Aja e Reduza Emissões Diárias",
    missionCitizenBody:
      "Use corredores de transporte limpo, desloque cargas para janelas solares, recicle e acompanhe a qualidade do ar por satélite.",
    missionBridgeTag: "02 · Ponte Verificável",
    missionBridgeTitle: "Reduções Mensuráveis e Rastreabilidade",
    missionBridgeBody:
      "Combina dados satelitais CAMS e Climate TRACE com verificação em duas etapas para quantificar cortes reais e compensações.",
    missionPolicyTag: "03 · Formuladores de Políticas",
    missionPolicyTitle: "Crie Políticas Climáticas de Alto Impacto",
    missionPolicyBody:
      "Use resumos anônimos por zona e simulações de corredores para orientar financiamento, infraestrutura e programas de compensação.",
  },
  zh: {
    ...EN,
    wxKicker: "高精度气象超级集合 · ECMWF IFS 9km · AIFS AI · NOAA GFS · DWD ICON",
    wxTitle: "多模型 AI + 物理高精度天气预测",
    wxSubtitle: "融合 4 个全球物理与 AI 气象模型及概率集合，量化预报置信度、光伏窗口与对流风险。",
    wxSyncing: "正在同步 4 个模型...",
    wxConfidence: "一致率",
    wxOffline: "离线缓存预报",
    wxRefresh: "刷新模型",
    wxConsensusTemp: "4模型均值温度",
    wxSolarWindow: "光伏 VPP 最佳窗口",
    wxModelMatrix: "物理模型与 AI 模型实时对比",
    wxHourly12: "未来 6 小时（多模型均值）",
    wxDaily5: "未来 5 天多模型预报",
    sdgKicker: "重点对标的联合国可持续发展目标（点击查看详情）",
    sdgDisclaimer: "对标联合国 2030 议程目标（独立倡议）",
    sdgCitizenLabel: "公民行动",
    sdgPolicyLabel: "政策制定价值",
    sdgModuleLabel: "对应模块",
    sdg13Title: "气候行动",
    sdg11Title: "可持续城市和社区",
    sdg7Title: "经济适用的清洁能源",
    sdg12Title: "负责任消费和生产",
    sdg3Title: "良好健康与福祉",
    sdg17Title: "促进目标实现的伙伴关系",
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
    missionKicker: "核心使命 · 全球碳减排与碳抵消协同平台",
    missionTitle: "连接广大公民与核心政策制定者，全面减少并抵消碳排放",
    missionSubtitle:
      "CarbonIQ 将公众的日常低碳行动与循证气候政策紧密结合，把可核查的出行、回收、清洁烹饪与节能行动转化为可量化的碳减排与碳抵消成果。",
    missionExpand: "查看运作方式",
    missionCollapse: "精简视图",
    missionCitizenTag: "01 · 广大公民",
    missionCitizenTitle: "参与行动，降低日常排放",
    missionCitizenBody:
      "选择低碳公共交通走廊，将高耗电负荷移至光伏高峰时段，分类回收并实时查看全球任意城市的卫星空气质量。",
    missionBridgeTag: "02 · 协同核查桥梁",
    missionBridgeTitle: "可量化的减排与抵消溯源",
    missionBridgeBody:
      "结合哥白尼 CAMS 与 Climate TRACE 卫星遥测、双阶段称重核查与优化模型，透明记录真实减排与抵消进展。",
    missionPolicyTag: "03 · 核心政策制定者",
    missionPolicyTitle: "制定高影响力的气候政策",
    missionPolicyBody:
      "基于匿名化的区域汇总数据与走廊仿真，精准引导气候融资、基础设施建设与碳抵消机制落地。",
  },
  hi: {
    ...EN,
    langLabel: "भाषा",
    upgradedOs: "अपग्रेडेड OS",
    originalApp: "मूल ऐप",
    pitchDeck: "प्रस्तुति",
    closeEsc: "बंद करें (Esc)",
    previous: "पिछला",
    nextSlide: "अगला",
    loading: "CarbonIQ लोड हो रहा है...",
    mapKicker: "इंटरैक्टिव ग्लोबल मैप्स · सैटेलाइट · 8-क्यूबिट QUBO · सटीक जलवायु डेटा",
    mapTitle: "CarbonIQ इंटरैक्टिव मैप्स और स्वच्छ-वायु कॉरिडोर",
    gceUseGps: "मेरा GPS उपयोग करें",
    gceSearchPlaceholder: "दुनिया का कोई भी शहर खोजें (जैसे मुंबई, दिल्ली, अकरा, लंदन)...",
    gceLocateCity: "शहर खोजें",
    gceOpenSat: "Google Maps सैटेलाइट खोलें ↗",
    missionTitle: "नागरिकों और नीति निर्माताओं को जोड़कर कार्बन उत्सर्जन घटाना और ऑफसेट करना",
    wxTitle: "उच्च-सटीकता AI + भौतिकी मौसम पूर्वानुमान",
    onbTitle: "अपना CarbonIQ कार्यक्षेत्र चुनें",
    onbGuideLabel: "गाइड",
  },
  yo: {
    ...EN,
    langLabel: "Èdè",
    upgradedOs: "Ètò Tuntun",
    originalApp: "Àpù Àtijọ́",
    pitchDeck: "Àfihàn",
    closeEsc: "Pa á dé (Esc)",
    loading: "CarbonIQ ń ṣí...",
    mapKicker: "Àwòrán Àgbáyé · Sátẹ́láìtì · 8-Qubit QUBO · Ìwádìí Afẹ́fẹ́",
    mapTitle: "CarbonIQ Àwòrán Ọ̀nà Mímọ́ & Ìwádìí Afẹ́fẹ́ Àgbáyé",
    gceUseGps: "Lo GPS Mi",
    gceSearchPlaceholder: "Ṣàwárí ìlú èyíkéyìí (bí Èkó, Accra, London, Tokyo)...",
    gceLocateCity: "Wá Ìlú",
    gceOpenSat: "Ṣí Google Maps Sátẹ́láìtì ↗",
    missionTitle: "Dídín Èéfín Carbon Kù nípa Síso Àwọn Aráàlú àti Olùṣèfilọ́wọ́ Ìlànà Pọ̀",
    wxTitle: "Àsọtẹ́lẹ̀ Ojú-Ọjọ́ Gíga (AI + Físíìsì)",
    onbTitle: "Ṣètò Àyè CarbonIQ Rẹ",
    onbGuideLabel: "Ìtọ́sọ́nà",
  },
  ha: {
    ...EN,
    langLabel: "Harshe",
    upgradedOs: "Sabon Tsari",
    originalApp: "Tsohon App",
    pitchDeck: "Gabatarwa",
    closeEsc: "Rufe (Esc)",
    loading: "Ana buɗe CarbonIQ...",
    mapKicker: "Taswirar Duniya · Tauraron Ɗan Adam · 8-Qubit QUBO · Yanayi",
    mapTitle: "Taswirar CarbonIQ da Hanyoyin Tsabtace Iska na Duniya",
    gceUseGps: "Yi Amfani da GPS",
    gceSearchPlaceholder: "Nemi kowane birni a duniya (misali Kano, Accra, Lagos, London)...",
    gceLocateCity: "Nemo Birni",
    gceOpenSat: "Buɗe Google Maps Satellite ↗",
    missionTitle: "Rage da Daidaita Hayakin Carbon ta Haɗa Jama'a da Masu Tsara Manufofi",
    wxTitle: "Hasashen Yanayi Mai Ƙarfi (AI + Kimiyya)",
    onbTitle: "Tsara Wurin Aikin CarbonIQ",
    onbGuideLabel: "Jagora",
  },
  id: {
    ...EN,
    langLabel: "Bahasa",
    upgradedOs: "OS Terbaru",
    originalApp: "Aplikasi Asli",
    pitchDeck: "Presentasi",
    closeEsc: "Tutup (Esc)",
    loading: "Memuat CarbonIQ...",
    mapKicker: "Peta Global Interaktif · Satelit · 8-Qubit QUBO · Akurasi Iklim",
    mapTitle: "Peta Interaktif CarbonIQ & Koridor Udara Bersih",
    gceUseGps: "Gunakan GPS Saya",
    gceSearchPlaceholder: "Cari kota mana pun di dunia (mis. Jakarta, Surabaya, Accra, Tokyo)...",
    gceLocateCity: "Cari Kota",
    gceOpenSat: "Buka Satelit Google Maps ↗",
    missionTitle: "Mengurangi & Mengimbangi Emisi Karbon dengan Menyatukan Warga dan Pembuat Kebijakan",
    wxTitle: "Prakiraan Cuaca Presisi Tinggi (AI + Fisika)",
    onbTitle: "Sesuaikan Ruang Kerja CarbonIQ",
    onbGuideLabel: "Panduan",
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
    val === "zh" || val === "hi" || val === "yo" || val === "ha" || val === "id"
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
