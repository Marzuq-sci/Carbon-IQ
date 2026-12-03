"use client";

import React, { useState } from "react";

export type AdToneKey = "professional" | "catchy" | "corny";
export type PackageKey = "apprentice" | "skin_tone" | "tv_stage";

export const RAUDA_BUSINESS = "Rauda's Beauty Home";
export const RAUDA_PHONE = "055 020 5691";

export const RAUDA_TONES: Record<
  AdToneKey,
  {
    label: string;
    headline: string;
    copy: string;
    cta: string;
  }
> = {
  professional: {
    label: "Professional",
    headline: "Long-Term ROI, Pore-Safe Skin Prep & TV/Stage Artistry",
    copy: `${RAUDA_BUSINESS} delivers strong value for money and long-term product utility through pore-conscious noncomedogenic makeup that will not clog acne-prone pores, paired with salicylic acid, toners, and vitamin C for uneven skin tone. Calibrated for specific TV and stage lighting across three packages, including an Apprentice package.`,
    cta: `Book or inquire with ${RAUDA_BUSINESS}: ${RAUDA_PHONE}`,
  },
  catchy: {
    label: "Catchy",
    headline: "Acne? Uneven Tone? TV Lights? Long-Term Value Starts Here.",
    copy: `Noncomedogenic makeup that won't clog your pores, salicylic acid and toners plus vitamin C for uneven skin tone, lipsticks, beauty accessories, and full kit essentials. Makeup artistry is her bread and butter across TV and stage lighting, with three packages including an Apprentice package.`,
    cta: `Call or message ${RAUDA_BUSINESS} today: ${RAUDA_PHONE}`,
  },
  corny: {
    label: "Funny & Corny",
    headline: "Tell Your Pores 'No Drama' - Rauda's Bringing the Butter!",
    copy: `Got acne? Don't worry - she has noncomedogenic makeup that won't clog your pores. Uneven skin tone? She brings salicylic acid, toners, and vitamin C to smooth things over. Stepping onto a TV stage? Makeup artistry is literally her bread and butter - with high-ROI value, lipsticks, beauty accessories, and three packages including an Apprentice package!`,
    cta: `Ring ${RAUDA_BUSINESS} at ${RAUDA_PHONE} and get serious value for your money.`,
  },
};

export const RAUDA_PACKAGES: Record<
  PackageKey,
  {
    title: string;
    summary: string;
    spec1080p: string;
    highlights: string[];
  }
> = {
  apprentice: {
    title: "Apprentice Package",
    summary: "High-ROI training & pore-safe foundational essentials",
    spec1080p: "1920x1080 · 90s Master · 1080p",
    highlights: [
      "Strong long-term ROI by building clean habits & versatile kit choices early",
      "Noncomedogenic prep that will not clog acne-prone pores",
      "Salicylic acid, toners & vitamin C guidance for uneven skin tone",
    ],
  },
  skin_tone: {
    title: "Acne & Uneven Tone Package",
    summary: "Targeted tone care, lipsticks, accessories & full makeup",
    spec1080p: "1920x1080 · 90s Master · 1080p",
    highlights: [
      "Value for money through multi-use palettes, powders & setting spray",
      "Salicylic acid, toners & vitamin C paired with pore-friendly finish",
      "Pencils, gel liner, eyeliner, lipsticks, beauty accessories & mascara",
    ],
  },
  tv_stage: {
    title: "TV & Stage Lighting Package",
    summary: "Calibrated for specific TV & stage lighting setups",
    spec1080p: "1920x1080 · 90s Master · 1080p",
    highlights: [
      "Makeup artistry is her bread and butter under broadcast & stage lights",
      "Highlighters, pressed/setting powder & primer tuned for camera clarity",
      "Long-term reliability across high-visibility appearances",
    ],
  },
};

export const RAUDA_CATALOG: string[] = [
  "Noncomedogenic Makeup",
  "Salicylic Acid",
  "Toners",
  "Vitamin C",
  "Lipsticks",
  "Beauty Accessories",
  "Pencils",
  "Gel Liner",
  "Eyeliner",
  "Concealer & Blush Palette",
  "Highlighters",
  "Setting Spray",
  "Primer",
  "Eye Shadow Palettes",
  "Mascara",
  "Facial Wipes",
  "Pressed Powder",
  "Setting Powder",
  "Glitter Glue",
  "Eyeshadow Primer",
];

export default function BeautyAdShowcaseView({
  nightMode = true,
  onNotify,
}: {
  nightMode?: boolean;
  onNotify?: (msg: string) => void;
}) {
  const [tone, setTone] = useState<AdToneKey>("catchy");
  const [pkg, setPkg] = useState<PackageKey>("tv_stage");

  const activeTone = RAUDA_TONES[tone];
  const activePkg = RAUDA_PACKAGES[pkg];

  const cardSurface = nightMode
    ? "border-[#1B2B45] bg-[#0A1324] text-slate-100"
    : "border-slate-200 bg-white text-[#0A1628]";
  const innerSurface = nightMode
    ? "border-[#1A2942] bg-[#060D1A] text-slate-200"
    : "border-slate-200 bg-[#F7F9FC] text-[#0A1628]";
  const muted = nightMode ? "text-slate-400" : "text-slate-600";

  return (
    <section
      aria-label="Rauda's Beauty Home 1080p Ad & ROI Showcase"
      className={`rounded-3xl border p-5 space-y-4 ${cardSurface}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-black uppercase tracking-wider text-[#E8C55A]">
            {RAUDA_BUSINESS} · 90s 1080p Client Ad
          </div>
          <h2 className="text-lg font-black leading-snug sm:text-xl">
            {activeTone.headline}
          </h2>
        </div>
        <span className="rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-bold text-emerald-400">
          {activePkg.spec1080p} · {RAUDA_PHONE}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(RAUDA_TONES) as AdToneKey[]).map((key) => {
          const selected = tone === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTone(key);
                onNotify?.(`${RAUDA_BUSINESS} tone: ${RAUDA_TONES[key].label}`);
              }}
              className={`h-9 rounded-xl border px-3.5 text-xs font-black transition ${
                selected
                  ? "border-[#D4AF37] bg-[#D4AF37]/20 text-[#F5DC86]"
                  : `${innerSurface} hover:border-[#D4AF37]/50`
              }`}
            >
              {RAUDA_TONES[key].label}
            </button>
          );
        })}
      </div>

      <div className={`rounded-2xl border p-4 space-y-2 ${innerSurface}`}>
        <p className="text-xs leading-relaxed sm:text-sm">{activeTone.copy}</p>
        <div className="text-xs font-black text-[#E8C55A]">{activeTone.cta}</div>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-3">
        {(Object.keys(RAUDA_PACKAGES) as PackageKey[]).map((key) => {
          const selected = pkg === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setPkg(key);
                onNotify?.(`Package selected: ${RAUDA_PACKAGES[key].title}`);
              }}
              className={`rounded-2xl border p-3.5 text-left transition ${
                selected
                  ? "border-[#D4AF37] bg-[#D4AF37]/15 text-[#F5DC86]"
                  : `${innerSurface} hover:border-[#D4AF37]/50`
              }`}
            >
              <div className="text-xs font-black">{RAUDA_PACKAGES[key].title}</div>
              <div className={`mt-1 text-[11px] leading-snug ${muted}`}>
                {RAUDA_PACKAGES[key].summary}
              </div>
            </button>
          );
        })}
      </div>

      <div className={`rounded-2xl border p-4 space-y-2 ${innerSurface}`}>
        <div className="text-xs font-black text-[#E8C55A]">
          {activePkg.title} — ROI &amp; Value Highlights
        </div>
        <ul className="space-y-1 text-xs">
          {activePkg.highlights.map((line) => (
            <li key={line}>• {line}</li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {RAUDA_CATALOG.map((item) => (
          <span
            key={item}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${innerSurface}`}
          >
            {item}
          </span>
        ))}
      </div>
    </section>
  );
}