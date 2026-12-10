"use client";

import { useEffect, useState } from "react";

export type ShellLocaleCode =
  | "en"
  | "fr"
  | "es"
  | "ar"
  | "tw"
  | "yo"
  | "ha"
  | "sw"
  | "hi"
  | "pt"
  | "id"
  | "zh";

export const SHELL_LOCALES: readonly ShellLocaleCode[] = [
  "en",
  "fr",
  "es",
  "ar",
  "tw",
  "yo",
  "ha",
  "sw",
  "hi",
  "pt",
  "id",
  "zh",
] as const;

export interface ShellMessages {
  themeSwitchLight: string;
  themeSwitchDark: string;
  themeLight: string;
  themeDark: string;
  dockAria: string;
  dockHome: string;
  dockHomeTitle: string;
  dockMap: string;
  dockMapTitle: string;
  dockCsv: string;
  dockCsvTitle: string;
  dockLab: string;
  dockLabTitle: string;
  dockWeather: string;
  dockWeatherTitle: string;
  dockCorridors: string;
  dockCorridorsTitle: string;
  dockMission: string;
  dockMissionTitle: string;
  homeAria: string;
  homeHeroTitle: string;
  homeHeroSubtitle: string;
  homeRegionAria: string;
  homeRegionGlobal: string;
  homeRegionGlobalStation: string;
  homeFocusLabel: string;
  homePinLabel: string;
  cardMapTitle: string;
  cardMapBody: string;
  cardEvTitle: string;
  cardEvBody: string;
  cardEvMeta: string;
  cardEvTag: string;
  cardCsvTitle: string;
  cardCsvBody: string;
  cardCsvMeta: string;
  cardLabTitle: string;
  cardLabBody: string;
  cardLabMeta: string;
  cardWeatherTitle: string;
  cardWeatherBody: string;
  cardCbamTitle: string;
  cardCbamBody: string;
  cardCbamMeta: string;
  homeFooterNote: string;
  homeFooterRepo: string;
  homeFooterColab: string;
  homeFooterMission: string;
}

export const SHELL_DICTIONARY: Record<ShellLocaleCode, ShellMessages> = {
  "en": {
    "themeSwitchLight": "Switch to Light Mode",
    "themeSwitchDark": "Switch to Dark Mode",
    "themeLight": "Light",
    "themeDark": "Dark",
    "dockAria": "CarbonIQ 7-tab mobile navigation",
    "dockHome": "Home",
    "dockHomeTitle": "Home Dashboard & EcoCycle Directory",
    "dockMap": "Earth",
    "dockMapTitle": "3D Earth Globe & Z22 Map",
    "dockCsv": "CSV",
    "dockCsvTitle": "Worldwide CSV Audit Studio",
    "dockLab": "Lab",
    "dockLabTitle": "Climate Science, QUBO & Monte Carlo Lab",
    "dockWeather": "Weather",
    "dockWeatherTitle": "4-Model Weather Engine",
    "dockCorridors": "CBAM",
    "dockCorridorsTitle": "Global CBAM & Corridor Ledger",
    "dockMission": "SDGs",
    "dockMissionTitle": "UN SDGs & Policy Mission",
    "homeAria": "CarbonIQ Workspace",
    "homeHeroTitle": "Climate, mobility, and optimization tools.",
    "homeHeroSubtitle": "Explore street-level corridors in 3D, run client-side emissions and QUBO workloads, triage EV operations, or audit CBAM batches in one offline-ready workspace.",
    "homeRegionAria": "Active location focus",
    "homeRegionGlobal": "Global",
    "homeRegionGlobalStation": "Global View",
    "homeFocusLabel": "Focus",
    "homePinLabel": "Pin",
    "cardMapTitle": "3D Earth & Street Explorer",
    "cardMapBody": "Inspect global cities, satellite and dark basemaps, pinpoint GPS coordinates, and toggle corridor and particulate overlays.",
    "cardEvTitle": "EV Breakdown & Parts Ledger",
    "cardEvBody": "Route EV faults safely between mechanical bays and certified high-voltage service, filter GB/T and CCS2 chargers, and log missing parts.",
    "cardEvMeta": "Triage \u00b7 Chargers \u00b7 Ledger",
    "cardEvTag": "Offline Ready",
    "cardCsvTitle": "CSV Studio",
    "cardCsvBody": "Upload fleet, energy, or inventory CSVs directly in the browser, run uncertainty draws, and export clean results with zero cloud custody.",
    "cardCsvMeta": "Client-side processing",
    "cardLabTitle": "Climate & QUBO Workbench",
    "cardLabBody": "Calibrate coastal optical PM2.5 drift, model GWP20/100 radiative forcing, configure custom QUBO matrices, and export Python or JSON scripts.",
    "cardLabMeta": "Interactive solvers",
    "cardWeatherTitle": "Global Coordinate & Weather",
    "cardWeatherBody": "Query atmospheric, humidity, wind, and air-quality telemetry for any latitude and longitude worldwide.",
    "cardCbamTitle": "CBAM & Corridor Portability",
    "cardCbamBody": "Build batch-level secondary-metal provenance records for EU/UK CBAM audits and test corridor portability across global grids.",
    "cardCbamMeta": "Chain-of-custody builder",
    "homeFooterNote": "Methodology, benchmarks, and reproducible Colab notebooks live separately from the app.",
    "homeFooterRepo": "Benchmarks Repo",
    "homeFooterColab": "Colab Notebook",
    "homeFooterMission": "Scope & Mission"
  },
  "fr": {
    "themeSwitchLight": "Passer en mode clair",
    "themeSwitchDark": "Passer en mode sombre",
    "themeLight": "Clair",
    "themeDark": "Sombre",
    "dockAria": "Navigation mobile 7 onglets CarbonIQ",
    "dockHome": "Accueil",
    "dockHomeTitle": "Tableau de bord & Annuaire EcoCycle",
    "dockMap": "Terre",
    "dockMapTitle": "Globe 3D & Carte Z22",
    "dockCsv": "CSV",
    "dockCsvTitle": "Studio d'audit CSV mondial",
    "dockLab": "Labo",
    "dockLabTitle": "Labo Climat, QUBO & Monte Carlo",
    "dockWeather": "Meteo",
    "dockWeatherTitle": "Moteur meteo 4 modeles",
    "dockCorridors": "CBAM",
    "dockCorridorsTitle": "Registre CBAM & Corridors mondiaux",
    "dockMission": "ODD",
    "dockMissionTitle": "ODD ONU & Mission politique",
    "homeAria": "Espace de travail CarbonIQ",
    "homeHeroTitle": "Outils climat, mobilite et optimisation.",
    "homeHeroSubtitle": "Explorez les corridors urbains en 3D, executez des calculs d'emissions et QUBO hors ligne, triez les pannes VE ou auditez des lots CBAM dans un seul espace.",
    "homeRegionAria": "Zone geographique active",
    "homeRegionGlobal": "Monde",
    "homeRegionGlobalStation": "Vue mondiale",
    "homeFocusLabel": "Cible",
    "homePinLabel": "Point",
    "cardMapTitle": "Explorateur Terre 3D & Rues",
    "cardMapBody": "Inspectez les villes mondiales, fonds satellite et sombres, coordonnees GPS et couches de corridors et particules.",
    "cardEvTitle": "Pannes VE & Registre Pieces",
    "cardEvBody": "Orientez les pannes VE entre ateliers mecaniques et baies haute tension agreees, filtrez les bornes GB/T et CCS2 et consignez les pieces.",
    "cardEvMeta": "Triage \u00b7 Bornes \u00b7 Registre",
    "cardEvTag": "Hors ligne",
    "cardCsvTitle": "Studio CSV",
    "cardCsvBody": "Importez vos fichiers CSV de flotte ou d'energie dans le navigateur, lancez des tirages d'incertitude et exportez sans garde cloud.",
    "cardCsvMeta": "Traitement local",
    "cardLabTitle": "Atelier Climat & QUBO",
    "cardLabBody": "Calibrez la derive optique PM2.5 cotiere, modelisez le forcage GWP20/100, configurez vos matrices QUBO et exportez en Python ou JSON.",
    "cardLabMeta": "Solveurs interactifs",
    "cardWeatherTitle": "Coordonnees & Meteo Mondiales",
    "cardWeatherBody": "Interrogez les donnees atmospheriques, d'humidite, de vent et de qualite de l'air pour toute latitude et longitude.",
    "cardCbamTitle": "CBAM & Portabilite Corridors",
    "cardCbamBody": "Construisez des preuves de tracabilite par lot de metaux secondaires pour les audits EU/UK CBAM et testez la portabilite.",
    "cardCbamMeta": "Chaine de controle",
    "homeFooterNote": "Methodologie, benchmarks et notebooks Colab reproductibles sont heberges separement de l'application.",
    "homeFooterRepo": "Depot Benchmarks",
    "homeFooterColab": "Notebook Colab",
    "homeFooterMission": "Portee & Mission"
  },
  "es": {
    "themeSwitchLight": "Cambiar a modo claro",
    "themeSwitchDark": "Cambiar a modo oscuro",
    "themeLight": "Claro",
    "themeDark": "Oscuro",
    "dockAria": "Navegacion movil de 7 pestanas CarbonIQ",
    "dockHome": "Inicio",
    "dockHomeTitle": "Panel principal y Directorio EcoCycle",
    "dockMap": "Tierra",
    "dockMapTitle": "Globo 3D y Mapa Z22",
    "dockCsv": "CSV",
    "dockCsvTitle": "Estudio de auditoria CSV global",
    "dockLab": "Lab",
    "dockLabTitle": "Laboratorio de Clima, QUBO y Monte Carlo",
    "dockWeather": "Clima",
    "dockWeatherTitle": "Motor meteorologico de 4 modelos",
    "dockCorridors": "CBAM",
    "dockCorridorsTitle": "Registro global CBAM y Corredores",
    "dockMission": "ODS",
    "dockMissionTitle": "ODS ONU y Mision politica",
    "homeAria": "Espacio de trabajo CarbonIQ",
    "homeHeroTitle": "Herramientas de clima, movilidad y optimizacion.",
    "homeHeroSubtitle": "Explora corredores urbanos en 3D, ejecuta cargas de emisiones y QUBO en el navegador, clasifica fallas VE o audita lotes CBAM sin conexion.",
    "homeRegionAria": "Enfoque de ubicacion activa",
    "homeRegionGlobal": "Global",
    "homeRegionGlobalStation": "Vista global",
    "homeFocusLabel": "Enfoque",
    "homePinLabel": "Pin",
    "cardMapTitle": "Explorador Tierra 3D y Calles",
    "cardMapBody": "Inspecciona ciudades globales, mapas satelitales y oscuros, coordenadas GPS exactas y capas de corredores y particulas.",
    "cardEvTitle": "Averias VE y Registro de Repuestos",
    "cardEvBody": "Dirige fallas VE con seguridad entre talleres mecanicos y bahias de alto voltaje certificadas, filtra cargadores GB/T y CCS2 y registra piezas.",
    "cardEvMeta": "Triaje \u00b7 Cargadores \u00b7 Registro",
    "cardEvTag": "Sin conexion",
    "cardCsvTitle": "Estudio CSV",
    "cardCsvBody": "Carga archivos CSV de flota o energia en el navegador, ejecuta simulaciones de incertidumbre y exporta sin custodia en la nube.",
    "cardCsvMeta": "Procesamiento local",
    "cardLabTitle": "Banco de Clima y QUBO",
    "cardLabBody": "Calibra la deriva optica PM2.5 costera, modela forzamiento GWP20/100, configura matrices QUBO y exporta scripts Python o JSON.",
    "cardLabMeta": "Solucionadores interactivos",
    "cardWeatherTitle": "Coordenadas y Clima Global",
    "cardWeatherBody": "Consulta telemetria atmosferica, humedad, viento y calidad del aire para cualquier latitud y longitud del mundo.",
    "cardCbamTitle": "CBAM y Portabilidad de Corredores",
    "cardCbamBody": "Crea registros de trazabilidad de metales secundarios por lote para auditorias EU/UK CBAM y prueba la portabilidad global.",
    "cardCbamMeta": "Cadena de custodia",
    "homeFooterNote": "La metodologia, los benchmarks y los cuadernos Colab reproducibles se mantienen aparte de la aplicacion.",
    "homeFooterRepo": "Repo Benchmarks",
    "homeFooterColab": "Cuaderno Colab",
    "homeFooterMission": "Alcance y Mision"
  },
  "ar": {
    "themeSwitchLight": "\u0627\u0644\u062a\u0628\u062f\u064a\u0644 \u0625\u0644\u0649 \u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u0641\u0627\u062a\u062d",
    "themeSwitchDark": "\u0627\u0644\u062a\u0628\u062f\u064a\u0644 \u0625\u0644\u0649 \u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u062f\u0627\u0643\u0646",
    "themeLight": "\u0641\u0627\u062a\u062d",
    "themeDark": "\u062f\u0627\u0643\u0646",
    "dockAria": "\u0634\u0631\u064a\u0637 \u0627\u0644\u062a\u0646\u0642\u0644 \u0627\u0644\u0645\u062d\u0645\u0648\u0644 \u0630\u0648 7 \u062a\u0628\u0648\u064a\u0628\u0627\u062a \u0641\u064a CarbonIQ",
    "dockHome": "\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629",
    "dockHomeTitle": "\u0644\u0648\u062d\u0629 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629 \u0648\u062f\u0644\u064a\u0644 EcoCycle",
    "dockMap": "\u0627\u0644\u0623\u0631\u0636",
    "dockMapTitle": "\u062e\u0631\u064a\u0637\u0629 \u0627\u0644\u0623\u0631\u0636 \u062b\u0644\u0627\u062b\u064a\u0629 \u0627\u0644\u0623\u0628\u0639\u0627\u062f \u0648 Z22",
    "dockCsv": "CSV",
    "dockCsvTitle": "\u0627\u0633\u062a\u0648\u062f\u064a\u0648 \u062a\u062f\u0642\u064a\u0642 CSV \u0627\u0644\u0639\u0627\u0644\u0645\u064a",
    "dockLab": "\u0627\u0644\u0645\u062e\u062a\u0628\u0631",
    "dockLabTitle": "\u0645\u062e\u062a\u0628\u0631 \u0639\u0644\u0648\u0645 \u0627\u0644\u0645\u0646\u0627\u062e \u0648 QUBO \u0648\u0645\u0648\u0646\u062a \u0643\u0627\u0631\u0644\u0648",
    "dockWeather": "\u0627\u0644\u0637\u0642\u0633",
    "dockWeatherTitle": "\u0645\u062d\u0631\u0643 \u0627\u0644\u0637\u0642\u0633 \u0631\u0628\u0627\u0639\u064a \u0627\u0644\u0646\u0645\u0627\u0630\u062c",
    "dockCorridors": "CBAM",
    "dockCorridorsTitle": "\u0633\u062c\u0644 CBAM \u0648\u0627\u0644\u0645\u0645\u0631\u0627\u062a \u0627\u0644\u0639\u0627\u0644\u0645\u064a\u0629",
    "dockMission": "\u0627\u0644\u0623\u0647\u062f\u0627\u0641",
    "dockMissionTitle": "\u0623\u0647\u062f\u0627\u0641 \u0627\u0644\u062a\u0646\u0645\u064a\u0629 \u0627\u0644\u0645\u0633\u062a\u062f\u0627\u0645\u0629 \u0648\u0627\u0644\u0633\u064a\u0627\u0633\u0627\u062a",
    "homeAria": "\u0645\u0633\u0627\u062d\u0629 \u0639\u0645\u0644 CarbonIQ",
    "homeHeroTitle": "\u0623\u062f\u0648\u0627\u062a \u0627\u0644\u0645\u0646\u0627\u062e \u0648\u0627\u0644\u062a\u0646\u0642\u0644 \u0648\u0627\u0644\u062a\u062d\u0633\u064a\u0646.",
    "homeHeroSubtitle": "\u0627\u0633\u062a\u0643\u0634\u0641 \u0627\u0644\u0645\u0645\u0631\u0627\u062a \u0627\u0644\u062d\u0636\u0631\u064a\u0629 \u062b\u0644\u0627\u062b\u064a\u0629 \u0627\u0644\u0623\u0628\u0639\u0627\u062f\u060c \u0648\u0634\u063a\u0651\u0644 \u062d\u0633\u0627\u0628\u0627\u062a \u0627\u0644\u0627\u0646\u0628\u0639\u0627\u062b\u0627\u062a \u0648 QUBO \u0645\u062d\u0644\u064a\u0627\u064b\u060c \u0648\u0627\u0641\u0631\u0632 \u0623\u0639\u0637\u0627\u0644 \u0627\u0644\u0645\u0631\u0643\u0628\u0627\u062a \u0627\u0644\u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629\u060c \u0623\u0648 \u062f\u0642\u0642 \u062f\u0641\u0639\u0627\u062a CBAM \u062f\u0648\u0646 \u0625\u0646\u062a\u0631\u0646\u062a.",
    "homeRegionAria": "\u0627\u0644\u062a\u0631\u0643\u064a\u0632 \u0627\u0644\u062c\u063a\u0631\u0627\u0641\u064a \u0627\u0644\u0646\u0634\u0637",
    "homeRegionGlobal": "\u0639\u0627\u0644\u0645\u064a",
    "homeRegionGlobalStation": "\u0639\u0631\u0636 \u0639\u0627\u0644\u0645\u064a",
    "homeFocusLabel": "\u0627\u0644\u062a\u0631\u0643\u064a\u0632",
    "homePinLabel": "\u0627\u0644\u0645\u0648\u0642\u0639",
    "cardMapTitle": "\u0645\u0633\u062a\u0643\u0634\u0641 \u0627\u0644\u0623\u0631\u0636 \u062b\u0644\u0627\u062b\u064a\u0629 \u0627\u0644\u0623\u0628\u0639\u0627\u062f \u0648\u0627\u0644\u0634\u0648\u0627\u0631\u0639",
    "cardMapBody": "\u0627\u0633\u062a\u0639\u0631\u0636 \u0627\u0644\u0645\u062f\u0646 \u0627\u0644\u0639\u0627\u0644\u0645\u064a\u0629 \u0648\u062e\u0631\u0627\u0626\u0637 \u0627\u0644\u0623\u0642\u0645\u0627\u0631 \u0627\u0644\u0635\u0646\u0627\u0639\u064a\u0629 \u0648\u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u062f\u0627\u0643\u0646\u060c \u0648\u062d\u062f\u062f \u0625\u062d\u062f\u0627\u062b\u064a\u0627\u062a GPS \u0648\u0637\u0628\u0642\u0627\u062a \u0627\u0644\u0645\u0645\u0631\u0627\u062a \u0648\u0627\u0644\u062c\u0633\u064a\u0645\u0627\u062a.",
    "cardEvTitle": "\u0623\u0639\u0637\u0627\u0644 \u0627\u0644\u0645\u0631\u0643\u0628\u0627\u062a \u0627\u0644\u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629 \u0648\u0633\u062c\u0644 \u0627\u0644\u0642\u0637\u0639",
    "cardEvBody": "\u0648\u062c\u0651\u0647 \u0623\u0639\u0637\u0627\u0644 \u0627\u0644\u0645\u0631\u0643\u0628\u0627\u062a \u0627\u0644\u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629 \u0628\u0623\u0645\u0627\u0646 \u0628\u064a\u0646 \u0627\u0644\u0648\u0631\u0634 \u0627\u0644\u0645\u064a\u0643\u0627\u0646\u064a\u0643\u064a\u0629 \u0648\u0645\u0631\u0627\u0643\u0632 \u0627\u0644\u062c\u0647\u062f \u0627\u0644\u0639\u0627\u0644\u064a \u0627\u0644\u0645\u0639\u062a\u0645\u062f\u0629\u060c \u0648\u0635\u0641\u0651 \u0634\u0648\u0627\u062d\u0646 GB/T \u0648 CCS2\u060c \u0648\u0633\u062c\u0644 \u0627\u0644\u0642\u0637\u0639 \u0627\u0644\u0646\u0627\u0642\u0635\u0629.",
    "cardEvMeta": "\u0627\u0644\u0641\u0631\u0632 \u00b7 \u0627\u0644\u0634\u0648\u0627\u062d\u0646 \u00b7 \u0627\u0644\u0633\u062c\u0644",
    "cardEvTag": "\u064a\u0639\u0645\u0644 \u062f\u0648\u0646 \u0625\u0646\u062a\u0631\u0646\u062a",
    "cardCsvTitle": "\u0627\u0633\u062a\u0648\u062f\u064a\u0648 CSV",
    "cardCsvBody": "\u0627\u0631\u0641\u0639 \u0645\u0644\u0641\u0627\u062a CSV \u0644\u0644\u0623\u0633\u0637\u0648\u0644 \u0623\u0648 \u0627\u0644\u0637\u0627\u0642\u0629 \u0645\u0628\u0627\u0634\u0631\u0629 \u0641\u064a \u0627\u0644\u0645\u062a\u0635\u0641\u062d\u060c \u0648\u0634\u063a\u0651\u0644 \u0639\u064a\u0646\u0627\u062a \u0639\u062f\u0645 \u0627\u0644\u064a\u0642\u064a\u0646\u060c \u0648\u0635\u062f\u0651\u0631 \u0646\u062a\u0627\u0626\u062c \u0646\u0638\u064a\u0641\u0629 \u062f\u0648\u0646 \u062d\u0641\u0638 \u0633\u062d\u0627\u0628\u064a.",
    "cardCsvMeta": "\u0645\u0639\u0627\u0644\u062c\u0629 \u0639\u0644\u0649 \u0627\u0644\u062c\u0647\u0627\u0632",
    "cardLabTitle": "\u0645\u0646\u0635\u0629 \u0627\u0644\u0645\u0646\u0627\u062e \u0648 QUBO",
    "cardLabBody": "\u0639\u0627\u064a\u0631 \u0627\u0646\u062d\u0631\u0627\u0641 PM2.5 \u0627\u0644\u0633\u0627\u062d\u0644\u064a\u060c \u0648\u0646\u0645\u0630\u062c \u0627\u0644\u0625\u0634\u0639\u0627\u0639 GWP20/100\u060c \u0648\u0627\u0636\u0628\u0637 \u0645\u0635\u0641\u0648\u0641\u0627\u062a QUBO \u0627\u0644\u0645\u062e\u0635\u0635\u0629\u060c \u0648\u0635\u062f\u0651\u0631 \u0633\u0643\u0631\u0628\u062a\u0627\u062a Python \u0623\u0648 JSON.",
    "cardLabMeta": "\u062e\u0648\u0627\u0631\u0632\u0645\u064a\u0627\u062a \u062a\u0641\u0627\u0639\u0644\u064a\u0629",
    "cardWeatherTitle": "\u0627\u0644\u0625\u062d\u062f\u0627\u062b\u064a\u0627\u062a \u0648\u0627\u0644\u0637\u0642\u0633 \u0627\u0644\u0639\u0627\u0644\u0645\u064a",
    "cardWeatherBody": "\u0627\u0633\u062a\u0639\u0644\u0645 \u0639\u0646 \u0628\u064a\u0627\u0646\u0627\u062a \u0627\u0644\u063a\u0644\u0627\u0641 \u0627\u0644\u062c\u0648\u064a \u0648\u0627\u0644\u0631\u0637\u0648\u0628\u0629 \u0648\u0627\u0644\u0631\u064a\u0627\u062d \u0648\u062c\u0648\u062f\u0629 \u0627\u0644\u0647\u0648\u0627\u0621 \u0644\u0623\u064a \u062e\u0637 \u0639\u0631\u0636 \u0648\u0637\u0648\u0644 \u0641\u064a \u0627\u0644\u0639\u0627\u0644\u0645.",
    "cardCbamTitle": "CBAM \u0648\u0642\u0627\u0628\u0644\u064a\u0629 \u0646\u0642\u0644 \u0627\u0644\u0645\u0645\u0631\u0627\u062a",
    "cardCbamBody": "\u0623\u0646\u0634\u0626 \u0633\u062c\u0644\u0627\u062a \u062a\u062a\u0628\u0639 \u0644\u0644\u0645\u0639\u0627\u062f\u0646 \u0627\u0644\u062b\u0627\u0646\u0648\u064a\u0629 \u0639\u0644\u0649 \u0645\u0633\u062a\u0648\u0649 \u0627\u0644\u062f\u0641\u0639\u0629 \u0644\u062a\u062f\u0642\u064a\u0642 EU/UK CBAM \u0648\u0627\u062e\u062a\u0628\u0631 \u0642\u0627\u0628\u0644\u064a\u0629 \u0627\u0644\u0646\u0642\u0644 \u0639\u0628\u0631 \u0627\u0644\u0634\u0628\u0643\u0627\u062a.",
    "cardCbamMeta": "\u0628\u0627\u0646\u064a \u0633\u0644\u0633\u0644\u0629 \u0627\u0644\u062d\u064a\u0627\u0632\u0629",
    "homeFooterNote": "\u062a\u062a\u0648\u0641\u0631 \u0627\u0644\u0645\u0646\u0647\u062c\u064a\u0629 \u0648\u0627\u0644\u0627\u062e\u062a\u0628\u0627\u0631\u0627\u062a \u0627\u0644\u0645\u0631\u062c\u0639\u064a\u0629 \u0648\u062f\u0641\u0627\u062a\u0631 Colab \u0627\u0644\u0642\u0627\u0628\u0644\u0629 \u0644\u0625\u0639\u0627\u062f\u0629 \u0627\u0644\u0625\u0646\u062a\u0627\u062c \u0628\u0634\u0643\u0644 \u0645\u0646\u0641\u0635\u0644 \u0639\u0646 \u0627\u0644\u062a\u0637\u0628\u064a\u0642.",
    "homeFooterRepo": "\u0645\u0633\u062a\u0648\u062f\u0639 \u0627\u0644\u0627\u062e\u062a\u0628\u0627\u0631\u0627\u062a",
    "homeFooterColab": "\u062f\u0641\u062a\u0631 Colab",
    "homeFooterMission": "\u0627\u0644\u0646\u0637\u0627\u0642 \u0648\u0627\u0644\u0631\u0633\u0627\u0644\u0629"
  },
  "tw": {
    "themeSwitchLight": "Sesa K\u0254 Hann Tebea",
    "themeSwitchDark": "Sesa K\u0254 Sum Tebea",
    "themeLight": "Hann",
    "themeDark": "Sum",
    "dockAria": "CarbonIQ fon so akwankyer\u025b 7",
    "dockHome": "Fie",
    "dockHomeTitle": "Fie Dashboard & EcoCycle Nkrataa",
    "dockMap": "Asase",
    "dockMapTitle": "3D Asase Globe & Z22 Map",
    "dockCsv": "CSV",
    "dockCsvTitle": "Wiase CSV Nhwehw\u025bmu Bea",
    "dockLab": "Lab",
    "dockLabTitle": "Wiem Tebea, QUBO & Monte Carlo Lab",
    "dockWeather": "Wiem",
    "dockWeatherTitle": "4-Model Wiem Tebea Afidie",
    "dockCorridors": "CBAM",
    "dockCorridorsTitle": "Wiase CBAM & Corridor Nwoma",
    "dockMission": "SDGs",
    "dockMissionTitle": "UN SDGs & Mmara Botae",
    "homeAria": "CarbonIQ Adwumay\u025b Bea",
    "homeHeroTitle": "Wiem tebea, akwantu, ne QUBO nhyehy\u025be nnwinnade.",
    "homeHeroSubtitle": "Hw\u025b akwan so w\u0254 3D mu, y\u025b emissions ne QUBO nkontaa w\u0254 fon so, kyeky\u025b EV \u0254haw mu, anaa hw\u025b CBAM batches a internet nni h\u0254.",
    "homeRegionAria": "Baabi a wode w'ani asi so",
    "homeRegionGlobal": "Wiase",
    "homeRegionGlobalStation": "Wiase Nyinaa",
    "homeFocusLabel": "Beae",
    "homePinLabel": "Pin",
    "cardMapTitle": "3D Asase & Kwan So Hw\u025bfo\u0254",
    "cardMapBody": "Hw\u025b nkurow ak\u025bse, satellite ne sum maps, GPS bea p\u025bp\u025b\u025bp\u025b, ne PM2.5 mframa nkyer\u025bmu.",
    "cardEvTitle": "EV \u0186haw & Nne\u025bma Nwoma",
    "cardEvBody": "Kyer\u025b EV \u0254haw kwan k\u0254 m\u025bkanik bea anaa HV adwumay\u025b bea, yiyi GB/T ne CCS2 chargers, na kyer\u025bw nne\u025bma a \u025bhia.",
    "cardEvMeta": "Nhwehw\u025bmu \u00b7 Chargers \u00b7 Nwoma",
    "cardEvTag": "Offline Ready",
    "cardCsvTitle": "CSV Studio",
    "cardCsvBody": "Fa fleet anaa aho\u0254den CSV bra browser mu, y\u025b Monte Carlo nhwehw\u025bmu, na yi nsunsuanso\u0254 a cloud nkora so.",
    "cardCsvMeta": "Fon so adwumay\u025b",
    "cardLabTitle": "Wiem Tebea & QUBO Adwumay\u025b Bea",
    "cardLabBody": "Siesie mpoano PM2.5 sensor, y\u025b GWP20/100 nhwehw\u025bmu, hyehy\u025b QUBO matrix, na yi Python anaa JSON.",
    "cardLabMeta": "Solvers a \u025by\u025b adwuma",
    "cardWeatherTitle": "Wiase GPS & Wiem Tebea",
    "cardWeatherBody": "Hw\u025b mframa, nsuwansuwa, mframa aho\u0254den, ne mframa pa tebea w\u0254 wiase baabiara.",
    "cardCbamTitle": "CBAM & Corridor Nkitahodi",
    "cardCbamBody": "Y\u025b dade\u025b batch adanse\u025b ma EU/UK CBAM nhwehw\u025bmu na s\u0254 corridor portability hw\u025b.",
    "cardCbamMeta": "Adanse\u025b nhyehy\u025be",
    "homeFooterNote": "Nkyer\u025bkyer\u025bmu, benchmarks, ne Colab notebooks da nky\u025bn fi app yi ho.",
    "homeFooterRepo": "Benchmarks Repo",
    "homeFooterColab": "Colab Notebook",
    "homeFooterMission": "Botae & Mmara"
  },
  "yo": {
    "themeSwitchLight": "Yipada si Ipo Im\u1ecdl\u1eb9",
    "themeSwitchDark": "Yipada si Ipo Okunkun",
    "themeLight": "Im\u1ecdl\u1eb9",
    "themeDark": "Okunkun",
    "dockAria": "It\u1ecds\u1ecdna alagbeka taabu 7 ti CarbonIQ",
    "dockHome": "Ile",
    "dockHomeTitle": "Dasibodu Ile & It\u1ecdka EcoCycle",
    "dockMap": "Aye",
    "dockMapTitle": "Aye 3D & Maapu Z22",
    "dockCsv": "CSV",
    "dockCsvTitle": "Ile-i\u1e63\u1eb9 Ay\u1eb9wo CSV Agbaye",
    "dockLab": "Laabu",
    "dockLabTitle": "Laabu Oju-\u1ecdj\u1ecd, QUBO & Monte Carlo",
    "dockWeather": "Oju-\u1ecdj\u1ecd",
    "dockWeatherTitle": "\u1eb8r\u1ecd Oju-\u1ecdj\u1ecd Aw\u1ecdn Awo\u1e63e 4",
    "dockCorridors": "CBAM",
    "dockCorridorsTitle": "Iwe CBAM & Aw\u1ecdn \u1eccna Agbaye",
    "dockMission": "SDGs",
    "dockMissionTitle": "UN SDGs & I\u1e63\u1eb9 Ilana",
    "homeAria": "Ibi-i\u1e63\u1eb9 CarbonIQ",
    "homeHeroTitle": "Aw\u1ecdn irin\u1e63\u1eb9 oju-\u1ecdj\u1ecd, irinna, ati i\u1e63ap\u1eb9r\u1eb9.",
    "homeHeroSubtitle": "\u1e62awari aw\u1ecdn opopona ni 3D, \u1e63i\u1e63\u1eb9 itujade ati QUBO lori \u1eb9r\u1ecd r\u1eb9, \u1e63e iyapa EV, tabi \u1e63ay\u1eb9wo aw\u1ecdn ipele CBAM laisi intan\u1eb9ti.",
    "homeRegionAria": "Ibi idojuk\u1ecd l\u1ecdw\u1ecdl\u1ecdw\u1ecd",
    "homeRegionGlobal": "Agbaye",
    "homeRegionGlobalStation": "Wiwo Agbaye",
    "homeFocusLabel": "Idojuk\u1ecd",
    "homePinLabel": "Aami",
    "cardMapTitle": "Olu\u1e63awari Aye 3D & Opopona",
    "cardMapBody": "\u1e62ay\u1eb9wo aw\u1ecdn ilu agbaye, sat\u1eb9laiti ati maapu okunkun, aw\u1ecdn ipoidojuko GPS, ati f\u1eb9l\u1eb9j\u1eb9 opopona ati eruku.",
    "cardEvTitle": "Abaw\u1ecdn EV & Iwe \u1eb8ya",
    "cardEvBody": "T\u1ecd aw\u1ecdn abaw\u1ecdn EV lailewu laarin aw\u1ecdn ile-is\u1eb9 m\u1eb9kaniki ati HV ti a f\u1ecdw\u1ecdsi, \u1e63e al\u1eb9m\u1ecd GB/T ati CCS2, ki o si k\u1ecd \u1eb9ya.",
    "cardEvMeta": "Iyapa \u00b7 Gbigba \u00b7 Iwe \u1eb8ya",
    "cardEvTag": "Laisi Intan\u1eb9ti",
    "cardCsvTitle": "CSV Studio",
    "cardCsvBody": "Gbe CSV \u1ecdk\u1ecd tabi agbara soke taara ninu a\u1e63awakiri, \u1e63e i\u1e63iro aidaniloju, ki o si gbe esi jade laisi ifipam\u1ecd aw\u1ecdsanma.",
    "cardCsvMeta": "I\u1e63i\u1e63\u1eb9 lori \u1eb9r\u1ecd",
    "cardLabTitle": "Ibi-i\u1e63\u1eb9 Oju-\u1ecdj\u1ecd & QUBO",
    "cardLabBody": "\u1e62e atun\u1e63e PM2.5 eti okun, \u1e63e awo\u1e63e GWP20/100, \u1e63eto matrix QUBO, ki o si gbe Python tabi JSON jade.",
    "cardLabMeta": "Aw\u1ecdn oluyanju ibara\u1eb9nis\u1ecdr\u1ecd",
    "cardWeatherTitle": "Ipoidojuko & Oju-\u1ecdj\u1ecd Agbaye",
    "cardWeatherBody": "Beere data af\u1eb9f\u1eb9, \u1ecdrinrin, at\u1eb9gun, ati didara af\u1eb9f\u1eb9 fun eyikeyi latitude ati longitude ni agbaye.",
    "cardCbamTitle": "CBAM & Gbigbe Opopona",
    "cardCbamBody": "K\u1ecd aw\u1ecdn igbasil\u1eb9 ipil\u1eb9 irin keji fun ay\u1eb9wo EU/UK CBAM ki o si dan gbigbe opopona wo.",
    "cardCbamMeta": "Oluk\u1ecd \u1eb9w\u1ecdn it\u1ecds\u1ecdna",
    "homeFooterNote": "Ilana, aw\u1ecdn ibi-af\u1eb9de, ati aw\u1ecdn iwe Colab wa l\u1ecdt\u1ecd kuro ninu app yii.",
    "homeFooterRepo": "Ibi Benchmarks",
    "homeFooterColab": "Iwe Colab",
    "homeFooterMission": "Ipinnu & I\u1e63\u1eb9"
  },
  "ha": {
    "themeSwitchLight": "Koma Yanayin Haske",
    "themeSwitchDark": "Koma Yanayin Duhu",
    "themeLight": "Haske",
    "themeDark": "Duhu",
    "dockAria": "Kewayar wayar hannu mai shafuka 7 na CarbonIQ",
    "dockHome": "Gida",
    "dockHomeTitle": "Babban Shafi & Kundin EcoCycle",
    "dockMap": "Duniya",
    "dockMapTitle": "Taswirar Duniya 3D & Z22",
    "dockCsv": "CSV",
    "dockCsvTitle": "Cibiyar Binciken CSV ta Duniya",
    "dockLab": "Lab",
    "dockLabTitle": "Lab din Yanayi, QUBO & Monte Carlo",
    "dockWeather": "Yanayi",
    "dockWeatherTitle": "Injin Yanayi mai Samfura 4",
    "dockCorridors": "CBAM",
    "dockCorridorsTitle": "Littafin CBAM & Hanyoyin Duniya",
    "dockMission": "SDGs",
    "dockMissionTitle": "UN SDGs & Manufofin Aiki",
    "homeAria": "Wurin Aikin CarbonIQ",
    "homeHeroTitle": "Kayan aikin yanayi, sufuri, da ingantawa.",
    "homeHeroSubtitle": "Bincika hanyoyin birni a 3D, gudanar da lissafin hayaki da QUBO a na'ura, rarraba matsalar EV, ko duba rukunin CBAM ba tare da intanet ba.",
    "homeRegionAria": "Wurin da aka mayar da hankali",
    "homeRegionGlobal": "Duniya",
    "homeRegionGlobalStation": "Kallon Duniya",
    "homeFocusLabel": "Mayar da hankali",
    "homePinLabel": "Alama",
    "cardMapTitle": "Mai Binciken Duniya 3D & Tituna",
    "cardMapBody": "Duba biranen duniya, taswirar tauraron dan adam da duhu, lambobin GPS, da bayanan kura da hanyoyi.",
    "cardEvTitle": "Matsalar EV & Littafin Kayan Gyara",
    "cardEvBody": "Tura matsalar EV lafiya tsakanin bitar kanikanci da cibiyar HV mai lasisi, tace tashoshin GB/T da CCS2, kuma rubuta kayan da suka bace.",
    "cardEvMeta": "Rarraba \u00b7 Caji \u00b7 Littafi",
    "cardEvTag": "Offline Ready",
    "cardCsvTitle": "CSV Studio",
    "cardCsvBody": "Loda fayilolin CSV na motoci ko makamashi kai tsaye a browser, gudanar da gwajin rashin tabbas, kuma fitar da sakamako ba tare da cloud ba.",
    "cardCsvMeta": "Aiki a cikin na'ura",
    "cardLabTitle": "Cibiyar Yanayi & QUBO",
    "cardLabBody": "Daidaita PM2.5 na bakin teku, tsara GWP20/100, shirya matrix na QUBO, kuma fitar da Python ko JSON.",
    "cardLabMeta": "Masu warwarewa",
    "cardWeatherTitle": "Lambobin GPS & Yanayin Duniya",
    "cardWeatherBody": "Nemo bayanan iska, zafi, danshi, da ingancin iska ga kowace latitude da longitude a duniya.",
    "cardCbamTitle": "CBAM & Sauya Hanyoyi",
    "cardCbamBody": "Gina bayanan asalin karafa don binciken EU/UK CBAM tare da gwada dacewa tsakanin kasashe.",
    "cardCbamMeta": "Mai gina shaidar asali",
    "homeFooterNote": "Hanyoyin bincike, ma'aunai, da littattafan Colab suna zaune daban da wannan app.",
    "homeFooterRepo": "Taskar Benchmarks",
    "homeFooterColab": "Littafin Colab",
    "homeFooterMission": "Iyaka & Manufa"
  },
  "sw": {
    "themeSwitchLight": "Badili kwenda Hali ya Mwanga",
    "themeSwitchDark": "Badili kwenda Hali ya Giza",
    "themeLight": "Mwanga",
    "themeDark": "Giza",
    "dockAria": "Urambazaji wa simu wa vichupo 7 vya CarbonIQ",
    "dockHome": "Mwanzo",
    "dockHomeTitle": "Dashibodi ya Mwanzo & Orodha ya EcoCycle",
    "dockMap": "Dunia",
    "dockMapTitle": "Ramani ya Dunia 3D & Z22",
    "dockCsv": "CSV",
    "dockCsvTitle": "Studio ya Ukaguzi wa CSV Duniani",
    "dockLab": "Maabara",
    "dockLabTitle": "Maabara ya Hali ya Hewa, QUBO & Monte Carlo",
    "dockWeather": "Hewa",
    "dockWeatherTitle": "Injini ya Hali ya Hewa ya Mifano 4",
    "dockCorridors": "CBAM",
    "dockCorridorsTitle": "Daftari la CBAM & Njia za Kimataifa",
    "dockMission": "SDGs",
    "dockMissionTitle": "UN SDGs & Dhamira ya Sera",
    "homeAria": "Eneo la Kazi la CarbonIQ",
    "homeHeroTitle": "Zana za tabianchi, usafiri, na uboreshaji.",
    "homeHeroSubtitle": "Chunguza barabara kwa 3D, endesha hesabu za uzalishaji na QUBO kwenye kifaa, chambua hitilafu za EV, au kagua mafungu ya CBAM bila mtandao.",
    "homeRegionAria": "Eneo linalozingatiwa sasa",
    "homeRegionGlobal": "Dunia",
    "homeRegionGlobalStation": "Mwonekano wa Dunia",
    "homeFocusLabel": "Lengo",
    "homePinLabel": "Alama",
    "cardMapTitle": "Kichunguzi cha Dunia 3D & Mitaa",
    "cardMapBody": "Kagua miji duniani, ramani za satelaiti na giza, weka alama za GPS, na uwashe tabaka za barabara na vumbi.",
    "cardEvTitle": "Hitilafu za EV & Daftari la Vipuri",
    "cardEvBody": "Elekeza hitilafu za EV kwa usalama kati ya karakana za ufundi na HV zilizoidhinishwa, chuja chaja za GB/T na CCS2, na rekodi vipuri.",
    "cardEvMeta": "Uchambuzi \u00b7 Chaja \u00b7 Daftari",
    "cardEvTag": "Tayari Nje ya Mtandao",
    "cardCsvTitle": "CSV Studio",
    "cardCsvBody": "Pakia faili za CSV za magari au nishati moja kwa moja kwenye kivinjari, fanya uchambuzi wa kutokuwa na uhakika, na hamisha bila uhifadhi wa wingu.",
    "cardCsvMeta": "Uchakataji kwenye kifaa",
    "cardLabTitle": "Jukwaa la Tabianchi & QUBO",
    "cardLabBody": "Rekebisha upotovu wa PM2.5 pwani, pima GWP20/100, sanidi matrix za QUBO, na hamisha hati za Python au JSON.",
    "cardLabMeta": "Vitatuzi shirikishi",
    "cardWeatherTitle": "Viwianishi & Hali ya Hewa Duniani",
    "cardWeatherBody": "Pata data ya anga, unyevunyevu, upepo, na ubora wa hewa kwa latitudo na longitudo yoyote duniani.",
    "cardCbamTitle": "CBAM & Uhamishaji wa Njia",
    "cardCbamBody": "Jenga rekodi za ufuatiliaji wa vyuma chakavu kwa ukaguzi wa EU/UK CBAM na jaribu uhamishaji wa njia.",
    "cardCbamMeta": "Kijenga mnyororo wa uthibitisho",
    "homeFooterNote": "Mbinu, vipimo vya rejea, na daftari za Colab zinazoweza kurudiwa ziko tofauti na programu hii.",
    "homeFooterRepo": "Hazina ya Benchmarks",
    "homeFooterColab": "Daftari la Colab",
    "homeFooterMission": "Wigo & Dhamira"
  },
  "hi": {
    "themeSwitchLight": "\u0932\u093e\u0907\u091f \u092e\u094b\u0921 \u092e\u0947\u0902 \u092c\u0926\u0932\u0947\u0902",
    "themeSwitchDark": "\u0921\u093e\u0930\u094d\u0915 \u092e\u094b\u0921 \u092e\u0947\u0902 \u092c\u0926\u0932\u0947\u0902",
    "themeLight": "\u0932\u093e\u0907\u091f",
    "themeDark": "\u0921\u093e\u0930\u094d\u0915",
    "dockAria": "CarbonIQ 7-\u091f\u0948\u092c \u092e\u094b\u092c\u093e\u0907\u0932 \u0928\u0947\u0935\u093f\u0917\u0947\u0936\u0928",
    "dockHome": "\u0939\u094b\u092e",
    "dockHomeTitle": "\u0939\u094b\u092e \u0921\u0948\u0936\u092c\u094b\u0930\u094d\u0921 \u0914\u0930 EcoCycle \u0928\u093f\u0930\u094d\u0926\u0947\u0936\u093f\u0915\u093e",
    "dockMap": "\u092a\u0943\u0925\u094d\u0935\u0940",
    "dockMapTitle": "3D \u092a\u0943\u0925\u094d\u0935\u0940 \u0917\u094d\u0932\u094b\u092c \u0914\u0930 Z22 \u092e\u0948\u092a",
    "dockCsv": "CSV",
    "dockCsvTitle": "\u0935\u0948\u0936\u094d\u0935\u093f\u0915 CSV \u0911\u0921\u093f\u091f \u0938\u094d\u091f\u0942\u0921\u093f\u092f\u094b",
    "dockLab": "\u0932\u0948\u092c",
    "dockLabTitle": "\u091c\u0932\u0935\u093e\u092f\u0941 \u0935\u093f\u091c\u094d\u091e\u093e\u0928, QUBO \u0914\u0930 \u092e\u0949\u0928\u094d\u091f\u0947 \u0915\u093e\u0930\u094d\u0932\u094b \u0932\u0948\u092c",
    "dockWeather": "\u092e\u094c\u0938\u092e",
    "dockWeatherTitle": "4-\u092e\u0949\u0921\u0932 \u092e\u094c\u0938\u092e \u0907\u0902\u091c\u0928",
    "dockCorridors": "CBAM",
    "dockCorridorsTitle": "\u0935\u0948\u0936\u094d\u0935\u093f\u0915 CBAM \u0914\u0930 \u0915\u0949\u0930\u093f\u0921\u094b\u0930 \u0916\u093e\u0924\u093e",
    "dockMission": "SDGs",
    "dockMissionTitle": "UN SDGs \u0914\u0930 \u0928\u0940\u0924\u093f \u092e\u093f\u0936\u0928",
    "homeAria": "CarbonIQ \u0915\u093e\u0930\u094d\u092f\u0915\u094d\u0937\u0947\u0924\u094d\u0930",
    "homeHeroTitle": "\u091c\u0932\u0935\u093e\u092f\u0941, \u0917\u0924\u093f\u0936\u0940\u0932\u0924\u093e \u0914\u0930 \u0911\u092a\u094d\u091f\u093f\u092e\u093e\u0907\u091c\u0947\u0936\u0928 \u091f\u0942\u0932\u094d\u0938\u0964",
    "homeHeroSubtitle": "3D \u092e\u0947\u0902 \u0938\u0921\u093c\u0915 \u0915\u0949\u0930\u093f\u0921\u094b\u0930 \u0926\u0947\u0916\u0947\u0902, \u092c\u094d\u0930\u093e\u0909\u091c\u093c\u0930 \u092e\u0947\u0902 \u0909\u0924\u094d\u0938\u0930\u094d\u091c\u0928 \u0914\u0930 QUBO \u091a\u0932\u093e\u090f\u0902, EV \u091f\u094d\u0930\u093e\u092f\u091c \u0915\u0930\u0947\u0902 \u092f\u093e \u0911\u092b\u0932\u093e\u0907\u0928 CBAM \u092c\u0948\u091a \u0911\u0921\u093f\u091f \u0915\u0930\u0947\u0902\u0964",
    "homeRegionAria": "\u0938\u0915\u094d\u0930\u093f\u092f \u0938\u094d\u0925\u093e\u0928 \u092b\u094b\u0915\u0938",
    "homeRegionGlobal": "\u0935\u0948\u0936\u094d\u0935\u093f\u0915",
    "homeRegionGlobalStation": "\u0935\u0948\u0936\u094d\u0935\u093f\u0915 \u0926\u0943\u0936\u094d\u092f",
    "homeFocusLabel": "\u092b\u094b\u0915\u0938",
    "homePinLabel": "\u092a\u093f\u0928",
    "cardMapTitle": "3D \u092a\u0943\u0925\u094d\u0935\u0940 \u0914\u0930 \u0938\u0921\u093c\u0915 \u090f\u0915\u094d\u0938\u092a\u094d\u0932\u094b\u0930\u0930",
    "cardMapBody": "\u0935\u0948\u0936\u094d\u0935\u093f\u0915 \u0936\u0939\u0930, \u0938\u0948\u091f\u0947\u0932\u093e\u0907\u091f \u0914\u0930 \u0921\u093e\u0930\u094d\u0915 \u092e\u0948\u092a, \u0938\u091f\u0940\u0915 GPS \u0928\u093f\u0930\u094d\u0926\u0947\u0936\u093e\u0902\u0915 \u0914\u0930 \u0915\u0949\u0930\u093f\u0921\u094b\u0930 \u0913\u0935\u0930\u0932\u0947 \u0926\u0947\u0916\u0947\u0902\u0964",
    "cardEvTitle": "EV \u0916\u0930\u093e\u092c\u0940 \u0914\u0930 \u092a\u0941\u0930\u094d\u091c\u0947 \u0916\u093e\u0924\u093e",
    "cardEvBody": "\u092e\u0948\u0915\u0947\u0928\u093f\u0915\u0932 \u0914\u0930 \u092a\u094d\u0930\u092e\u093e\u0923\u093f\u0924 HV \u0938\u0947\u0935\u093e \u0915\u0947 \u092c\u0940\u091a \u0938\u0941\u0930\u0915\u094d\u0937\u093f\u0924 \u091f\u094d\u0930\u093e\u092f\u091c, GB/T \u0914\u0930 CCS2 \u091a\u093e\u0930\u094d\u091c\u0930 \u092b\u093f\u0932\u094d\u091f\u0930 \u0914\u0930 \u092a\u0941\u0930\u094d\u091c\u0947 \u0932\u0949\u0917\u0964",
    "cardEvMeta": "\u091f\u094d\u0930\u093e\u092f\u091c \u00b7 \u091a\u093e\u0930\u094d\u091c\u0930 \u00b7 \u0916\u093e\u0924\u093e",
    "cardEvTag": "\u0911\u092b\u0932\u093e\u0907\u0928 \u0924\u0948\u092f\u093e\u0930",
    "cardCsvTitle": "CSV \u0938\u094d\u091f\u0942\u0921\u093f\u092f\u094b",
    "cardCsvBody": "\u092c\u094d\u0930\u093e\u0909\u091c\u093c\u0930 \u092e\u0947\u0902 \u092b\u094d\u0932\u0940\u091f \u092f\u093e \u090a\u0930\u094d\u091c\u093e CSV \u0905\u092a\u0932\u094b\u0921 \u0915\u0930\u0947\u0902, \u0905\u0928\u093f\u0936\u094d\u091a\u093f\u0924\u0924\u093e \u0921\u094d\u0930\u0949 \u091a\u0932\u093e\u090f\u0902 \u0914\u0930 \u092c\u093f\u0928\u093e \u0915\u094d\u0932\u093e\u0909\u0921 \u0915\u0938\u094d\u091f\u0921\u0940 \u0928\u093f\u0930\u094d\u092f\u093e\u0924 \u0915\u0930\u0947\u0902\u0964",
    "cardCsvMeta": "\u0915\u094d\u0932\u093e\u0907\u0902\u091f-\u0938\u093e\u0907\u0921 \u092a\u094d\u0930\u094b\u0938\u0947\u0938\u093f\u0902\u0917",
    "cardLabTitle": "\u091c\u0932\u0935\u093e\u092f\u0941 \u0914\u0930 QUBO \u0935\u0930\u094d\u0915\u092c\u0947\u0902\u091a",
    "cardLabBody": "\u0924\u091f\u0940\u092f PM2.5 \u0921\u094d\u0930\u093f\u092b\u094d\u091f \u0915\u0948\u0932\u093f\u092c\u094d\u0930\u0947\u091f \u0915\u0930\u0947\u0902, GWP20/100 \u092e\u0949\u0921\u0932 \u0915\u0930\u0947\u0902, QUBO \u092e\u0948\u091f\u094d\u0930\u093f\u0915\u094d\u0938 \u092c\u0928\u093e\u090f\u0902 \u0914\u0930 Python/JSON \u0928\u093f\u0930\u094d\u092f\u093e\u0924 \u0915\u0930\u0947\u0902\u0964",
    "cardLabMeta": "\u0907\u0902\u091f\u0930\u0948\u0915\u094d\u091f\u093f\u0935 \u0938\u0949\u0932\u094d\u0935\u0930",
    "cardWeatherTitle": "\u0935\u0948\u0936\u094d\u0935\u093f\u0915 \u0928\u093f\u0930\u094d\u0926\u0947\u0936\u093e\u0902\u0915 \u0914\u0930 \u092e\u094c\u0938\u092e",
    "cardWeatherBody": "\u0926\u0941\u0928\u093f\u092f\u093e \u0915\u0947 \u0915\u093f\u0938\u0940 \u092d\u0940 \u0905\u0915\u094d\u0937\u093e\u0902\u0936 \u0914\u0930 \u0926\u0947\u0936\u093e\u0902\u0924\u0930 \u0915\u0947 \u0932\u093f\u090f \u0935\u093e\u092f\u0941\u092e\u0902\u0921\u0932, \u0906\u0930\u094d\u0926\u094d\u0930\u0924\u093e, \u0939\u0935\u093e \u0914\u0930 \u0935\u093e\u092f\u0941 \u0917\u0941\u0923\u0935\u0924\u094d\u0924\u093e \u091f\u0947\u0932\u0940\u092e\u0947\u091f\u094d\u0930\u0940 \u0926\u0947\u0916\u0947\u0902\u0964",
    "cardCbamTitle": "CBAM \u0914\u0930 \u0915\u0949\u0930\u093f\u0921\u094b\u0930 \u092a\u094b\u0930\u094d\u091f\u0947\u092c\u093f\u0932\u093f\u091f\u0940",
    "cardCbamBody": "EU/UK CBAM \u0911\u0921\u093f\u091f \u0915\u0947 \u0932\u093f\u090f \u092c\u0948\u091a-\u0938\u094d\u0924\u0930 \u0915\u0947 \u0926\u094d\u0935\u093f\u0924\u0940\u092f\u0915-\u0927\u093e\u0924\u0941 \u092a\u094d\u0930\u092e\u093e\u0923 \u092c\u0928\u093e\u090f\u0902 \u0914\u0930 \u092a\u094b\u0930\u094d\u091f\u0947\u092c\u093f\u0932\u093f\u091f\u0940 \u091c\u093e\u0902\u091a\u0947\u0902\u0964",
    "cardCbamMeta": "\u091a\u0947\u0928-\u0911\u092b-\u0915\u0938\u094d\u091f\u0921\u0940 \u092c\u093f\u0932\u094d\u0921\u0930",
    "homeFooterNote": "\u0915\u093e\u0930\u094d\u092f\u092a\u094d\u0930\u0923\u093e\u0932\u0940, \u092c\u0947\u0902\u091a\u092e\u093e\u0930\u094d\u0915 \u0914\u0930 \u092a\u0941\u0928\u0930\u0941\u0924\u094d\u092a\u093e\u0926\u094d\u092f Colab \u0928\u094b\u091f\u092c\u0941\u0915 \u0910\u092a \u0938\u0947 \u0905\u0932\u0917 \u0939\u094b\u0938\u094d\u091f \u0915\u093f\u090f \u0917\u090f \u0939\u0948\u0902\u0964",
    "homeFooterRepo": "\u092c\u0947\u0902\u091a\u092e\u093e\u0930\u094d\u0915 \u0930\u0947\u092a\u094b",
    "homeFooterColab": "Colab \u0928\u094b\u091f\u092c\u0941\u0915",
    "homeFooterMission": "\u0926\u093e\u092f\u0930\u093e \u0914\u0930 \u092e\u093f\u0936\u0928"
  },
  "pt": {
    "themeSwitchLight": "Alternar para modo claro",
    "themeSwitchDark": "Alternar para modo escuro",
    "themeLight": "Claro",
    "themeDark": "Escuro",
    "dockAria": "Navegacao movel de 7 abas CarbonIQ",
    "dockHome": "Inicio",
    "dockHomeTitle": "Painel Inicial e Diretorio EcoCycle",
    "dockMap": "Terra",
    "dockMapTitle": "Globo 3D e Mapa Z22",
    "dockCsv": "CSV",
    "dockCsvTitle": "Estudio Global de Auditoria CSV",
    "dockLab": "Lab",
    "dockLabTitle": "Lab de Clima, QUBO e Monte Carlo",
    "dockWeather": "Clima",
    "dockWeatherTitle": "Motor Meteorologico de 4 Modelos",
    "dockCorridors": "CBAM",
    "dockCorridorsTitle": "Registro Global CBAM e Corredores",
    "dockMission": "ODS",
    "dockMissionTitle": "ODS ONU e Missao Politica",
    "homeAria": "Espaco de Trabalho CarbonIQ",
    "homeHeroTitle": "Ferramentas de clima, mobilidade e otimizacao.",
    "homeHeroSubtitle": "Explore corredores urbanos em 3D, execute calculos de emissoes e QUBO no navegador, faca triagem VE ou audite lotes CBAM offline.",
    "homeRegionAria": "Foco de localizacao ativo",
    "homeRegionGlobal": "Global",
    "homeRegionGlobalStation": "Visao Global",
    "homeFocusLabel": "Foco",
    "homePinLabel": "Pin",
    "cardMapTitle": "Explorador Terra 3D e Ruas",
    "cardMapBody": "Inspecione cidades globais, mapas de satelite e escuros, coordenadas GPS precisas e camadas de corredores e particulas.",
    "cardEvTitle": "Avarias VE e Registro de Pecas",
    "cardEvBody": "Direcione falhas VE entre oficinas mecanicas e baias de alta tensao certificadas, filtre carregadores GB/T e CCS2 e registre pecas.",
    "cardEvMeta": "Triagem \u00b7 Carregadores \u00b7 Registro",
    "cardEvTag": "Pronto Offline",
    "cardCsvTitle": "CSV Studio",
    "cardCsvBody": "Carregue CSVs de frota ou energia no navegador, rode simulacoes de incerteza e exporte resultados limpos sem custodia em nuvem.",
    "cardCsvMeta": "Processamento local",
    "cardLabTitle": "Bancada Clima e QUBO",
    "cardLabBody": "Calibre a deriva optica PM2.5 costeira, modele forcamento GWP20/100, configure matrizes QUBO e exporte scripts Python ou JSON.",
    "cardLabMeta": "Solvers interativos",
    "cardWeatherTitle": "Coordenadas e Clima Global",
    "cardWeatherBody": "Consulte telemetria atmosferica, umidade, vento e qualidade do ar para qualquer latitude e longitude no mundo.",
    "cardCbamTitle": "CBAM e Portabilidade de Corredores",
    "cardCbamBody": "Gere registros de rastreabilidade de metais secundarios por lote para auditorias EU/UK CBAM e teste a portabilidade.",
    "cardCbamMeta": "Cadeia de custodia",
    "homeFooterNote": "Metodologia, benchmarks e notebooks Colab reproduziveis ficam separados do aplicativo.",
    "homeFooterRepo": "Repo Benchmarks",
    "homeFooterColab": "Notebook Colab",
    "homeFooterMission": "Escopo e Missao"
  },
  "id": {
    "themeSwitchLight": "Beralih ke Mode Terang",
    "themeSwitchDark": "Beralih ke Mode Gelap",
    "themeLight": "Terang",
    "themeDark": "Gelap",
    "dockAria": "Navigasi seluler 7 tab CarbonIQ",
    "dockHome": "Beranda",
    "dockHomeTitle": "Dasbor Beranda & Direktori EcoCycle",
    "dockMap": "Bumi",
    "dockMapTitle": "Bola Dunia 3D & Peta Z22",
    "dockCsv": "CSV",
    "dockCsvTitle": "Studio Audit CSV Global",
    "dockLab": "Lab",
    "dockLabTitle": "Lab Sains Iklim, QUBO & Monte Carlo",
    "dockWeather": "Cuaca",
    "dockWeatherTitle": "Mesin Cuaca 4 Model",
    "dockCorridors": "CBAM",
    "dockCorridorsTitle": "Buku Besar CBAM & Koridor Global",
    "dockMission": "SDGs",
    "dockMissionTitle": "UN SDGs & Misi Kebijakan",
    "homeAria": "Ruang Kerja CarbonIQ",
    "homeHeroTitle": "Alat iklim, mobilitas, dan optimasi.",
    "homeHeroSubtitle": "Jelajahi koridor jalan dalam 3D, jalankan beban emisi dan QUBO di browser, lakukan triase EV, atau audit batch CBAM secara offline.",
    "homeRegionAria": "Fokus lokasi aktif",
    "homeRegionGlobal": "Global",
    "homeRegionGlobalStation": "Tampilan Global",
    "homeFocusLabel": "Fokus",
    "homePinLabel": "Pin",
    "cardMapTitle": "Penjelajah Bumi 3D & Jalan",
    "cardMapBody": "Periksa kota global, peta satelit dan gelap, titik koordinat GPS akurat, serta lapisan koridor dan partikulat.",
    "cardEvTitle": "Gangguan EV & Buku Suku Cadang",
    "cardEvBody": "Arahkan gangguan EV secara aman antara bengkel mekanis dan layanan HV bersertifikat, filter SPKLU GB/T & CCS2, lalu catat suku cadang.",
    "cardEvMeta": "Triase \u00b7 SPKLU \u00b7 Buku",
    "cardEvTag": "Siap Offline",
    "cardCsvTitle": "CSV Studio",
    "cardCsvBody": "Unggah CSV armada atau energi langsung di browser, jalankan uji ketidakpastian, dan ekspor hasil bersih tanpa kustodi cloud.",
    "cardCsvMeta": "Pemrosesan di perangkat",
    "cardLabTitle": "Meja Kerja Iklim & QUBO",
    "cardLabBody": "Kalibrasi drift optik PM2.5 pesisir, modelkan GWP20/100, atur matriks QUBO khusus, dan ekspor skrip Python atau JSON.",
    "cardLabMeta": "Solver interaktif",
    "cardWeatherTitle": "Koordinat & Cuaca Global",
    "cardWeatherBody": "Ambil telemetri atmosfer, kelembapan, angin, dan kualitas udara untuk lintang dan bujur mana pun di dunia.",
    "cardCbamTitle": "CBAM & Portabilitas Koridor",
    "cardCbamBody": "Bangun catatan asal-usul logam sekunder per batch untuk audit EU/UK CBAM serta uji portabilitas koridor global.",
    "cardCbamMeta": "Pembuat rantai lacak",
    "homeFooterNote": "Metodologi, benchmark, dan notebook Colab yang dapat direproduksi disimpan terpisah dari aplikasi.",
    "homeFooterRepo": "Repo Benchmark",
    "homeFooterColab": "Notebook Colab",
    "homeFooterMission": "Lingkup & Misi"
  },
  "zh": {
    "themeSwitchLight": "\u5207\u6362\u4e3a\u6d45\u8272\u6a21\u5f0f",
    "themeSwitchDark": "\u5207\u6362\u4e3a\u6df1\u8272\u6a21\u5f0f",
    "themeLight": "\u6d45\u8272",
    "themeDark": "\u6df1\u8272",
    "dockAria": "CarbonIQ 7 \u6807\u7b7e\u79fb\u52a8\u5bfc\u822a",
    "dockHome": "\u9996\u9875",
    "dockHomeTitle": "\u9996\u9875\u4eea\u8868\u76d8\u4e0e EcoCycle \u76ee\u5f55",
    "dockMap": "\u5730\u7403",
    "dockMapTitle": "3D \u5730\u7403\u4e0e Z22 \u5730\u56fe",
    "dockCsv": "CSV",
    "dockCsvTitle": "\u5168\u7403 CSV \u5ba1\u8ba1\u5de5\u4f5c\u5ba4",
    "dockLab": "\u5b9e\u9a8c\u5ba4",
    "dockLabTitle": "\u6c14\u5019\u79d1\u5b66\u3001QUBO \u4e0e\u8499\u7279\u5361\u6d1b\u5b9e\u9a8c\u5ba4",
    "dockWeather": "\u5929\u6c14",
    "dockWeatherTitle": "\u56db\u6a21\u578b\u6c14\u8c61\u5f15\u64ce",
    "dockCorridors": "CBAM",
    "dockCorridorsTitle": "\u5168\u7403 CBAM \u4e0e\u8d70\u5eca\u53f0\u8d26",
    "dockMission": "SDGs",
    "dockMissionTitle": "\u8054\u5408\u56fd SDGs \u4e0e\u653f\u7b56\u4f7f\u547d",
    "homeAria": "CarbonIQ \u5de5\u4f5c\u533a",
    "homeHeroTitle": "\u6c14\u5019\u3001\u51fa\u884c\u4e0e\u4f18\u5316\u5de5\u5177\u96c6\u3002",
    "homeHeroSubtitle": "\u5728\u79bb\u7ebf\u53ef\u7528\u7684\u7edf\u4e00\u5de5\u4f5c\u533a\u4e2d\u6d4f\u89c8 3D \u8857\u9053\u8d70\u5eca\u3001\u672c\u5730\u8fd0\u884c\u6392\u653e\u4e0e QUBO \u4efb\u52a1\u3001\u5206\u6d41\u7535\u52a8\u8f66\u6545\u969c\u6216\u5ba1\u8ba1 CBAM \u6279\u6b21\u3002",
    "homeRegionAria": "\u5f53\u524d\u533a\u57df\u7126\u70b9",
    "homeRegionGlobal": "\u5168\u7403",
    "homeRegionGlobalStation": "\u5168\u7403\u89c6\u56fe",
    "homeFocusLabel": "\u7126\u70b9",
    "homePinLabel": "\u5750\u6807",
    "cardMapTitle": "3D \u5730\u7403\u4e0e\u8857\u9053\u6d4f\u89c8\u5668",
    "cardMapBody": "\u67e5\u770b\u5168\u7403\u57ce\u5e02\u3001\u536b\u661f\u4e0e\u6df1\u8272\u5e95\u56fe\u3001\u7cbe\u786e GPS \u5750\u6807\u4ee5\u53ca\u8d70\u5eca\u4e0e\u9897\u7c92\u7269\u56fe\u5c42\u3002",
    "cardEvTitle": "\u7535\u52a8\u8f66\u6545\u969c\u4e0e\u914d\u4ef6\u53f0\u8d26",
    "cardEvBody": "\u5728\u673a\u68b0\u5de5\u4f4d\u4e0e\u8ba4\u8bc1\u9ad8\u538b\u670d\u52a1\u95f4\u5b89\u5168\u5206\u6d41\u6545\u969c\uff0c\u7b5b\u9009 GB/T \u4e0e CCS2 \u5145\u7535\u7ad9\u5e76\u8bb0\u5f55\u7f3a\u4ef6\u3002",
    "cardEvMeta": "\u5206\u6d41 \u00b7 \u5145\u7535 \u00b7 \u53f0\u8d26",
    "cardEvTag": "\u79bb\u7ebf\u53ef\u7528",
    "cardCsvTitle": "CSV \u5de5\u4f5c\u5ba4",
    "cardCsvBody": "\u76f4\u63a5\u5728\u6d4f\u89c8\u5668\u4e0a\u4f20\u8f66\u961f\u6216\u80fd\u6e90 CSV\uff0c\u8fd0\u884c\u4e0d\u786e\u5b9a\u6027\u62bd\u6837\u5e76\u96f6\u4e91\u6258\u7ba1\u5bfc\u51fa\u7ed3\u679c\u3002",
    "cardCsvMeta": "\u5ba2\u6237\u7aef\u672c\u5730\u5904\u7406",
    "cardLabTitle": "\u6c14\u5019\u4e0e QUBO \u5de5\u4f5c\u53f0",
    "cardLabBody": "\u6821\u51c6\u6cbf\u6d77 PM2.5 \u5149\u5b66\u6f02\u79fb\uff0c\u5efa\u6a21 GWP20/100 \u8f90\u5c04\u5f3a\u8feb\uff0c\u914d\u7f6e QUBO \u77e9\u9635\u5e76\u5bfc\u51fa Python \u6216 JSON\u3002",
    "cardLabMeta": "\u4ea4\u4e92\u5f0f\u6c42\u89e3\u5668",
    "cardWeatherTitle": "\u5168\u7403\u5750\u6807\u4e0e\u5929\u6c14",
    "cardWeatherBody": "\u67e5\u8be2\u5168\u7403\u4efb\u610f\u7ecf\u7eac\u5ea6\u7684\u5927\u6c14\u3001\u6e7f\u5ea6\u3001\u98ce\u901f\u4e0e\u7a7a\u6c14\u8d28\u91cf\u9065\u6d4b\u6570\u636e\u3002",
    "cardCbamTitle": "CBAM \u4e0e\u8d70\u5eca\u53ef\u79fb\u690d\u6027",
    "cardCbamBody": "\u4e3a EU/UK CBAM \u5ba1\u8ba1\u6784\u5efa\u6279\u6b21\u7ea7\u518d\u751f\u91d1\u5c5e\u6eaf\u6e90\u8bb0\u5f55\u5e76\u6d4b\u8bd5\u8de8\u7535\u7f51\u8d70\u5eca\u53ef\u79fb\u690d\u6027\u3002",
    "cardCbamMeta": "\u4ea7\u9500\u76d1\u7ba1\u94fe\u6784\u5efa\u5668",
    "homeFooterNote": "\u65b9\u6cd5\u8bba\u3001\u57fa\u51c6\u6d4b\u8bd5\u4e0e\u53ef\u590d\u73b0 Colab \u7b14\u8bb0\u672c\u72ec\u7acb\u4e8e\u5e94\u7528\u6258\u7ba1\u3002",
    "homeFooterRepo": "\u57fa\u51c6\u4ed3\u5e93",
    "homeFooterColab": "Colab \u7b14\u8bb0\u672c",
    "homeFooterMission": "\u8303\u56f4\u4e0e\u4f7f\u547d"
  }
};

function normalizeShellLocale(raw: string | null | undefined): ShellLocaleCode {
  if (!raw) return "en";
  const lower = raw.toLowerCase().split("-")[0];
  return (SHELL_LOCALES as readonly string[]).includes(lower)
    ? (lower as ShellLocaleCode)
    : "en";
}

function readInitialShellLocale(): ShellLocaleCode {
  if (typeof window === "undefined") return "en";
  try {
    const stored = window.localStorage.getItem("ciq_locale_v1");
    if (stored) return normalizeShellLocale(stored);
  } catch {
    // Ignore storage read restrictions
  }
  return normalizeShellLocale(document.documentElement.lang);
}

export function useShellI18n(): {
  locale: ShellLocaleCode;
  dir: "rtl" | "ltr";
  t: ShellMessages;
} {
  const [locale, setLocale] = useState<ShellLocaleCode>("en");

  useEffect(() => {
    const sync = (next?: string | null) => {
      const resolved = next ? normalizeShellLocale(next) : readInitialShellLocale();
      setLocale(resolved);
    };

    sync();

    const onLocaleEvent = (ev: Event) => {
      const custom = ev as CustomEvent<string | { locale?: string }>;
      const detail = custom.detail;
      if (typeof detail === "string") {
        sync(detail);
      } else if (detail && typeof detail.locale === "string") {
        sync(detail.locale);
      } else {
        sync();
      }
    };

    const onStorage = (ev: StorageEvent) => {
      if (ev.key === "ciq_locale_v1") {
        sync(ev.newValue);
      }
    };

    const langObserver = new MutationObserver(() => {
      sync(document.documentElement.lang);
    });
    langObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"],
    });

    window.addEventListener("ciq:locale-change", onLocaleEvent);
    window.addEventListener("storage", onStorage);
    return () => {
      langObserver.disconnect();
      window.removeEventListener("ciq:locale-change", onLocaleEvent);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return {
    locale,
    dir: locale === "ar" ? "rtl" : "ltr",
    t: SHELL_DICTIONARY[locale],
  };
}
