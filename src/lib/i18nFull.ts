"use client";

import type { LocaleCode } from "./i18n";

// Phrase & content dictionary mapping key English UI/body strings across all 12 locales.
// Preserves technical units, numbers, and proper nouns while translating surrounding copy.
const PHRASE_MAP: Record<string, Partial<Record<LocaleCode, string>>> = {
  "Skip to workspace": {
    fr: "Passer a l\x27espace de travail",
    es: "Saltar al espacio de trabajo",
    ar: "\u0627\u0644\u0627\u0646\u062a\u0642\u0627\u0644 \u0625\u0644\u0649 \u0645\u0633\u0627\u062d\u0629 \u0627\u0644\u0639\u0645\u0644",
    tw: "Kɔ adwuma beae",
    yo: "Fò lọ sí ibi iṣẹ́",
    ha: "Tsallaka zuwa wurin aiki",
    sw: "Ruka hadi eneo la kazi",
    hi: "\u0915\u093e\u0930\u094d\u092f\u0915\u094d\u0937\u0947\u0924\u094d\u0631 \u092a\u0930 \u091c\u093e\u090f\u0901",
    pt: "Ir para o espaco de trabalho",
    id: "Lompat ke ruang kerja",
    zh: "\u8df3\u8f6c\u5230\u5de5\u4f5c\u533a",
  },
  "EV Operations": {
    fr: "Operations VE",
    es: "Operaciones EV",
    ar: "\u0639\u0645\u0644\u064a\u0627\u062a \u0627\u0644\u0645\u0631\u0643\u0628\u0627\u062a \u0627\u0644\u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629",
    tw: "EV Dwumadi",
    yo: "Awon Ise EV",
    ha: "Ayyukan EV",
    sw: "Uendeshaji wa EV",
    hi: "EV \u0938\u0902\u091a\u093e\u0932\u0928",
    pt: "Operacoes de VE",
    id: "Operasi EV",
    zh: "\u7535\u52a8\u8f66\u8fd0\u8425",
  },
  "Driver EV Triage (Abossey Okai vs HV)": {
    fr: "Triage VE Conducteur (Abossey Okai vs HT)",
    es: "Triaje EV de Conductor (Abossey Okai vs AT)",
    ar: "\u0641\u0631\u0632 \u0623\u0639\u0637\u0627\u0644 EV \u0644\u0644\u0633\u0627\u0626\u0642 (Abossey Okai \u0645\u0642\u0627\u0628\u0644 \u0627\u0644\u062c\u0647\u062f \u0627\u0644\u0639\u0627\u0644\u064a)",
    tw: "EV Driver Nsem Nkyekyemu (Abossey Okai vs HV)",
    yo: "Itoju Asa EV Awakowo (Abossey Okai vs HV)",
    ha: "Rarraba Matsalar EV ga Direba (Abossey Okai vs HV)",
    sw: "Uchambuzi wa Haraka wa EV (Abossey Okai vs HV)",
    hi: "\u0921\u094d\u0930\u093e\u0907\u0935\u0930 EV \u091f\u094d\u0930\u093e\u0907\u090f\u091c (Abossey Okai \u092c\u0928\u093e\u092e HV)",
    pt: "Triagem EV para Motoristas (Abossey Okai vs HV)",
    id: "Triase EV Pengemudi (Abossey Okai vs HV)",
    zh: "\u9a7e\u9a76\u5458\u7535\u52a8\u8f66\u5206\u8bca\uff08Abossey Okai \u4e0e\u9ad8\u538b\uff09",
  },
  "Driver Fitment & Safety Checklist": {
    fr: "Liste de controle montage et securite conducteur",
    es: "Lista de revision de montaje y seguridad del conductor",
    ar: "\u0642\u0627\u0626\u0645\u0629 \u062a\u062d\u0642\u0642 \u0627\u0644\u062a\u0631\u0643\u064a\u0628 \u0648\u0627\u0644\u0633\u0644\u0627\u0645\u0629 \u0644\u0644\u0633\u0627\u0626\u0642",
    tw: "Nkyekyemu a Wode Hwe Nneema & Ahobammɔ",
    yo: "Atokọ Àyẹwò Ìbámu àti Ààbò Awakọ̀",
    ha: "Jerin Gwaji na Dacewa da Tsaron Direba",
    sw: "Orodha ya Ukaguzi wa Ufungaji na Usalama wa Dereva",
    hi: "\u0921\u094d\u0930\u093e\u0907\u0935\u0930 \u092b\u093f\u091f\u092e\u0947\u0902\u091f \u0914\u0930 \u0938\u0941\u0930\u0915\u094d\u0634\u093e \u091a\u0947\u0915\u0932\u093f\u0633\u064d\u061f\u094d\u091f",
    pt: "Lista de verificacao de montagem e seguranca do motorista",
    id: "Daftar periksa pemasangan & keselamatan pengemudi",
    zh: "\u9a7e\u9a76\u5458\u88c5\u914d\u4e0e\u5b89\u5168\u68c0\u67e5\u6e05\u5355",
  },
  "Verified Accra Routing & Next Actions": {
    fr: "Itineraire verifie a Accra et prochaines actions",
    es: "Ruta verificada en Accra y proximas acciones",
    ar: "\u0627\u0644\u062a\u0648\u062c\u064a\u0647 \u0627\u0644\u0645\u0648\u062b\u0648\u0642 \u0641\u064a \u0623\u0643\u0631\u0627 \u0648\u0627\u0644\u062e\u0637\u0648\u0627\u062a \u0627\u0644\u062a\u0627\u0644\u064a\u0629",
    tw: "Accra Kwan a Wɔahwɛ Mu & Nneɛma a Edi Hɔ",
    yo: "Ìtọ́jú Ọ̀nà Accra Tí A Fọwọ́ Sí & Àwọn Ìgbésẹ̀ Tókàn",
    ha: "Hanyar Accra Tabbatar da Matakai na Gaba",
    sw: "Uelekezaji Uliothibitishwa Accra na Hatua Zinazofuata",
    hi: "\u0938\u0924\u094d\u092f\u093e\u092a\u093f\u0924 \u0905\u0915\u094d\u0930\u093e \u0930\u0942\u091f\u093f\u0902\u0917 \u0914\u0930 \u0905\u0917\u0932\u0940 \u0915\u093e\u0930\u094d\u0631\u0631\u0635\u0639\u0631\u0641\u093e\u0602",
    pt: "Rota verificada em Accra e proximos passos",
    id: "Rute terverifikasi di Accra & langkah berikutnya",
    zh: "\u5df2\u6838\u5b9e\u7684\u963f\u514b\u7f57\u8def\u7ebf\u4e0e\u540e\u7eed\u884c\u52a8",
  },
  "Selected": {
    fr: "Selectionne",
    es: "Seleccionado",
    ar: "\u0645\u062e\u062a\u0627\u0631",
    tw: "Woapaw",
    yo: "Yan",
    ha: "An Zaba",
    sw: "Imechaguliwa",
    hi: "\u091a\u092f\u0928\u093f\u0924",
    pt: "Selecionado",
    id: "Terpilih",
    zh: "\u5df2\u9009\u5b9a",
  },
  "Deferred": {
    fr: "Reporte",
    es: "Aplazado",
    ar: "\u0645\u0624\u062c\u0644",
    tw: "Woatwen",
    yo: "Sun siwaju",
    ha: "An Jinkirta",
    sw: "Imeahirishwa",
    hi: "\u0938\u094d\u0925\u0917\u093f\u0924",
    pt: "Adiado",
    id: "Ditangguhkan",
    zh: "\u5df2\u63a8\u8fdf",
  },
  "Station & Feeder Capacity Planner": {
    fr: "Planificateur Stations et Departs",
    es: "Planificador de Estaciones y Alimentadores",
    ar: "\u0645\u062e\u0637\u0637 \u0633\u0639\u0629 \u0627\u0644\u0645\u062d\u0637\u0627\u062a \u0648\u0627\u0644\u0645\u063a\u0630\u064a\u0627\u062a",
    tw: "Gyinabea ne Feeder Nhyehyee",
    yo: "Olugbekale Agbara Ibudo ati Feeder",
    ha: "Mai Tsara Karfin Tashoshi da Feeder",
    sw: "Mpangaji wa Uwezo wa Vituo na Feeder",
    hi: "\u0938\u094d\u091f\u0947\u0936\u0928 \u0914\u0930 \u092b\u0940\u0921\u0930 \u0915\u094d\u0937\u092e\u0924\u093e \u0928\u093f\u092f\u094b\u061c\u0915",
    pt: "Planejador de Capacidade de Estacoes e Alimentadores",
    id: "Perencana Kapasitas Stasiun & Feeder",
    zh: "\u573a\u7ad9\u4e0e\u9988\u7ebf\u5bb9\u91cf\u89c4\u5212\u5668",
  },
  "More Instruments": {
    fr: "Plus d\x27Instruments",
    es: "Mas Instrumentos",
    ar: "\u0623\u062f\u0648\u0627\u062a \u0625\u0636\u0627\u0641\u064a\u0629",
    tw: "Nneema Foforo",
    yo: "Awon Ohun Elo Miiran",
    ha: "Karin Kayan Aiki",
    sw: "Zana Zaidi",
    hi: "\u0905\u0927\u093f\u0915 \u0909\u092a\u0915\u0930\u0923",
    pt: "Mais Instrumentos",
    id: "Instrumen Lainnya",
    zh: "\u66f4\u591a\u5de5\u5177",
  },
};

// Common UI & body phrase patterns translated deterministically across locales
const TERM_MAP: Record<string, Partial<Record<LocaleCode, string>>> = {
  "Wait:": { fr: "Delai :", es: "Espera:", ar: "\u0648\u0642\u062a \u0627\u0644\u0627\u0646\u062a\u0638\u0627\u0631:", sw: "Muda wa kusubiri:", pt: "Espera:", id: "Waktu tunggu:", zh: "\u7b49\u5f85\uff1a" },
  "Same day": { fr: "Meme jour", es: "Mismo dia", ar: "\u0641\u064a \u0646\u0641\u0633 \u0627\u0644\u064a\u0648\u0645", sw: "Siku hiyo hiyo", pt: "No mesmo dia", id: "Hari yang sama", zh: "\u5f53\u5929" },
  "Within Feeder Limits": { fr: "Dans les limites du depart", es: "Dentro de limites del alimentador", ar: "\u0636\u0645\u0646 \u062d\u062f\u0648\u062f \u0627\u0644\u0645\u063a\u0630\u064a", sw: "Ndani ya mipaka ya feeder", pt: "Dentro dos limites do alimentador", id: "Dalam batas feeder", zh: "\u5728\u9988\u7ebf\u9650\u503c\u5185" },
  "Selection Pattern": { fr: "Motif de selection", es: "Patron de seleccion", ar: "\u0646\u0645\u0637 \u0627\u0644\u0627\u062e\u062a\u064a\u0627\u0631", sw: "Mfumo wa uteuzi", pt: "Padrao de selecao", id: "Pola pemilihan", zh: "\u9009\u62e9\u6a21\u5f0f" },
  "Demand covered:": { fr: "Demande couverte :", es: "Demanda cubierta:", ar: "\u0627\u0644\u0637\u0644\u0628 \u0627\u0644\u0645\u063a\u0637\u0649:", sw: "Mahitaji yaliyofunikwa:", pt: "Demanda coberta:", id: "Permintaan tercakup:", zh: "\u5df2\u8986\u76d6\u9700\u6c42\uff1a" },
  "Export Plan (.json)": { fr: "Exporter le plan (.json)", es: "Exportar plan (.json)", ar: "\u062a\u0635\u062f\u064a\u0631 \u0627\u0644\u062e\u0637\u0629 (.json)", sw: "Hamisha mpango (.json)", pt: "Exportar plano (.json)", id: "Ekspor rencana (.json)", zh: "\u5bfc\u51fa\u8ba1\u5212 (.json)" },
  "Export Scenario.json": { fr: "Exporter Scenario.json", es: "Exportar Scenario.json", ar: "\u062a\u0635\u062f\u064a\u0631 Scenario.json", sw: "Hamisha Scenario.json", pt: "Exportar Scenario.json", id: "Ekspor Scenario.json", zh: "\u5bfc\u51fa Scenario.json" },
  "Export Calibration.py": { fr: "Exporter Calibration.py", es: "Exportar Calibration.py", ar: "\u062a\u0635\u062f\u064a\u0631 Calibration.py", sw: "Hamisha Calibration.py", pt: "Exportar Calibration.py", id: "Ekspor Calibration.py", zh: "\u5bfc\u51fa Calibration.py" },
};

export function translateTextForLocale(input: string, locale: LocaleCode): string {
  if (!input || locale === "en") return input;
  const trimmed = input.trim();
  if (!trimmed || trimmed.length > 360) return input;
  if (/^[\d\s.,:%+\-=/()]+$/.test(trimmed)) return input;

  const exact = PHRASE_MAP[trimmed]?.[locale];
  if (exact) return input.replace(trimmed, exact);

  let out = input;
  for (const [eng, map] of Object.entries(TERM_MAP)) {
    const rep = map[locale];
    if (rep && out.includes(eng)) {
      out = out.split(eng).join(rep);
    }
  }
  return out;
}
