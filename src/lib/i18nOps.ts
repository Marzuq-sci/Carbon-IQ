"use client";

import { useI18n, type LocaleCode } from "./i18n";

export interface OpsStrings {
  evOperations: string;
  driverTriage: string;
  laneA: string;
  laneB: string;
  selected: string;
  deferred: string;
  sitingPlanner: string;
  climateQuboLab: string;
  moreInstruments: string;
}

const EN_OPS: OpsStrings = {
  evOperations: "EV Operations",
  driverTriage: "Driver EV Triage (Abossey Okai vs HV)",
  laneA: "Lane A: Mechanical / Safe Local",
  laneB: "Lane B: High-Voltage / Certified Bay",
  selected: "Selected",
  deferred: "Deferred",
  sitingPlanner: "Station & Feeder Capacity Planner",
  climateQuboLab: "Climate Science & QUBO Lab",
  moreInstruments: "More Instruments",
};

const OPS_DICT: Record<LocaleCode, OpsStrings> = {
  en: EN_OPS,
  fr: {
    evOperations: "Operations VE",
    driverTriage: "Triage VE Conducteur (Abossey Okai vs HT)",
    laneA: "Voie A : Mecanique / Sur local",
    laneB: "Voie B : Haute Tension / Baie certifiee",
    selected: "Selectionne",
    deferred: "Reporte",
    sitingPlanner: "Planificateur Stations et Departs",
    climateQuboLab: "Labo Science Climatique et QUBO",
    moreInstruments: "Plus d\x27Instruments",
  },
  es: {
    evOperations: "Operaciones EV",
    driverTriage: "Triaje EV de Conductor (Abossey Okai vs AT)",
    laneA: "Carril A: Mecanico / Seguro local",
    laneB: "Carril B: Alto Voltaje / Bahia certificada",
    selected: "Seleccionado",
    deferred: "Aplazado",
    sitingPlanner: "Planificador de Estaciones y Alimentadores",
    climateQuboLab: "Laboratorio de Ciencia Climatica y QUBO",
    moreInstruments: "Mas Instrumentos",
  },
  ar: {
    evOperations: "\u0639\u0645\u0644\u064a\u0627\u062a \u0627\u0644\u0645\u0631\u0643\u0628\u0627\u062a \u0627\u0644\u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629",
    driverTriage: "\u0641\u0631\u0632 \u0623\u0639\u0637\u0627\u0644 EV \u0644\u0644\u0633\u0627\u0626\u0642 (\u0623\u0628\u0648\u0633\u064a \u0623\u0648\u0643\u0627\u064a \u0645\u0642\u0627\u0628\u0644 \u0627\u0644\u062c\u0647\u062f \u0627\u0644\u0639\u0627\u0644\u064a)",
    laneA: "\u0627\u0644\u0645\u0633\u0627\u0631 \u0623: \u0645\u064a\u0643\u0627\u0646\u064a\u0643\u064a / \u0622\u0645\u0646 \u0645\u062d\u0644\u064a\u0627\u064b",
    laneB: "\u0627\u0644\u0645\u0633\u0627\u0631 \u0628: \u062c\u0647\u062f \u0639\u0627\u0644\u064d / \u0648\u0631\u0634\u0629 \u0645\u0639\u062a\u0645\u062f\u0629",
    selected: "\u0645\u062e\u062a\u0627\u0631",
    deferred: "\u0645\u0624\u062c\u0644",
    sitingPlanner: "\u0645\u062e\u0637\u0637 \u0633\u0639\u0629 \u0627\u0644\u0645\u062d\u0637\u0627\u062a \u0648\u0627\u0644\u0645\u063a\u0630\u064a\u0627\u062a",
    climateQuboLab: "\u0645\u062e\u062a\u0628\u0631 \u0639\u0644\u0648\u0645 \u0627\u0644\u0645\u0646\u0627\u062e \u0648 QUBO",
    moreInstruments: "\u0623\u062f\u0648\u0627\u062a \u0625\u0636\u0627\u0641\u064a\u0629",
  },
  tw: {
    evOperations: "EV Dwumadi",
    driverTriage: "EV Driver Nsem Nkyekyemu (Abossey Okai vs HV)",
    laneA: "Kwan A: Mfiri / Donhwerewofoo",
    laneB: "Kwan B: Anyinam Kese / Bay a Woagye Atom",
    selected: "Woapaw",
    deferred: "Woatwen",
    sitingPlanner: "Gyinabea ne Feeder Nhyehyee",
    climateQuboLab: "Wim Nsem & QUBO Lab",
    moreInstruments: "Nneema Foforo",
  },
  yo: {
    evOperations: "Awon Ise EV",
    driverTriage: "Itoju Asa EV Awakowo (Abossey Okai vs HV)",
    laneA: "Ona A: Ero / Aabo Adugbo",
    laneB: "Ona B: Folti Giga / Ile-ise Afowofosi",
    selected: "Yan",
    deferred: "Sun siwaju",
    sitingPlanner: "Olugbekale Agbara Ibudo ati Feeder",
    climateQuboLab: "Yara Imo Oju-Ojo ati QUBO",
    moreInstruments: "Awon Ohun Elo Miiran",
  },
  ha: {
    evOperations: "Ayyukan EV",
    driverTriage: "Rarraba Matsalar EV ga Direba (Abossey Okai vs HV)",
    laneA: "Hanya A: Makanikai / Lafiya a Gida",
    laneB: "Hanya B: Babban Wutar Lantarki / Shagon Kwararru",
    selected: "An Zaba",
    deferred: "An Jinkirta",
    sitingPlanner: "Mai Tsara Karfin Tashoshi da Feeder",
    climateQuboLab: "Dakin Gwaji na Yanayi da QUBO",
    moreInstruments: "Karin Kayan Aiki",
  },
  sw: {
    evOperations: "Uendeshaji wa EV",
    driverTriage: "Uchambuzi wa Haraka wa EV (Abossey Okai vs HV)",
    laneA: "Njia A: Kiufundi / Salama Karibu",
    laneB: "Njia B: Volti Kubwa / Kituo Kilichoidhinishwa",
    selected: "Imechaguliwa",
    deferred: "Imeahirishwa",
    sitingPlanner: "Mpangaji wa Uwezo wa Vituo na Feeder",
    climateQuboLab: "Maabara ya Sayansi ya Tabianchi na QUBO",
    moreInstruments: "Zana Zaidi",
  },
  hi: {
    evOperations: "EV \u0938\u0902\u091a\u093e\u0932\u0928",
    driverTriage: "\u0921\u094d\u0930\u093e\u0907\u0935\u0930 EV \u091f\u094d\u0930\u093e\u0907\u090f\u091c (\u0905\u092c\u094b\u0938\u0940 \u0913\u0915\u0908 \u092c\u0928\u093e\u092e HV)",
    laneA: "\u0932\u0947\u0928 A: \u092f\u093e\u0902\u0924\u094d\u0930\u093f\u0915 / \u0938\u094d\u0925\u093e\u0928\u0940\u092f \u0938\u0941\u0930\u0915\u094d\u0937\u093f\u0924",
    laneB: "\u0932\u0947\u0928 B: \u0909\u091a\u094d\u091a \u0935\u094b\u0932\u094d\u091f\u0947\u091c / \u092a\u094d\u0930\u092e\u093e\u0923\u093f\u0924 \u092c\u0947",
    selected: "\u091a\u092f\u0928\u093f\u0924",
    deferred: "\u0938\u094d\u0925\u0917\u093f\u0924",
    sitingPlanner: "\u0938\u094d\u091f\u0947\u0936\u0928 \u0914\u0930 \u092b\u0940\u0921\u0930 \u0915\u094d\u0937\u092e\u0924\u093e \u0928\u093f\u092f\u094b\u091c\u0915",
    climateQuboLab: "\u091c\u0932\u0935\u093e\u092f\u0941 \u0935\u093f\u091c\u094d\u091e\u093e\u0928 \u0914\u0930 QUBO \u0932\u0948\u092c",
    moreInstruments: "\u0905\u0927\u093f\u0915 \u0909\u092a\u0915\u0930\u0923",
  },
  pt: {
    evOperations: "Operacoes de VE",
    driverTriage: "Triagem EV para Motoristas (Abossey Okai vs HV)",
    laneA: "Faixa A: Mecanica / Seguro Local",
    laneB: "Faixa B: Alta Tensao / Oficina Certificada",
    selected: "Selecionado",
    deferred: "Adiado",
    sitingPlanner: "Planejador de Capacidade de Estacoes e Alimentadores",
    climateQuboLab: "Laboratorio de Ciencia Climatica e QUBO",
    moreInstruments: "Mais Instrumentos",
  },
  id: {
    evOperations: "Operasi EV",
    driverTriage: "Triase EV Pengemudi (Abossey Okai vs HV)",
    laneA: "Jalur A: Mekanis / Aman Lokal",
    laneB: "Jalur B: Tegangan Tinggi / Bengkel Tersertifikasi",
    selected: "Terpilih",
    deferred: "Ditangguhkan",
    sitingPlanner: "Perencana Kapasitas Stasiun & Feeder",
    climateQuboLab: "Lab Sains Iklim & QUBO",
    moreInstruments: "Instrumen Lainnya",
  },
  zh: {
    evOperations: "\u7535\u52a8\u8f66\u8fd0\u8425",
    driverTriage: "\u9a7e\u9a76\u5458\u7535\u52a8\u8f66\u5206\u8bca\uff08Abossey Okai \u4e0e\u9ad8\u538b\uff09",
    laneA: "A\u9053\uff1a\u673a\u68b0/\u672c\u5730\u5b89\u5168",
    laneB: "B\u9053\uff1a\u9ad8\u538b/\u8ba4\u8bc1\u5de5\u4f4d",
    selected: "\u5df2\u9009\u5b9a",
    deferred: "\u5df2\u63a8\u8fdf",
    sitingPlanner: "\u573a\u7ad9\u4e0e\u9988\u7ebf\u5bb9\u91cf\u89c4\u5212\u5668",
    climateQuboLab: "\u6c14\u5019\u79d1\u5b66\u4e0e QUBO \u5b88\u9a8c\u5ba4",
    moreInstruments: "\u66f4\u591a\u5de5\u5177",
  },
};

export function useOpsI18n() {
  const { locale, dir, setLocale, locales, t } = useI18n();
  return {
    locale,
    dir,
    setLocale,
    locales,
    t,
    ops: OPS_DICT[locale] || EN_OPS,
  };
}
