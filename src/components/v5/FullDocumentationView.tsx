"use client";

import React, { useMemo, useState } from "react";
import { DOC_CHAPTERS, FULL_DOCUMENTATION_MD } from "@/lib/carboniqFullDocs";

export default function FullDocumentationView({
  nightMode,
  onNotify,
}: {
  nightMode: boolean;
  onNotify: (msg: string) => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(DOC_CHAPTERS[0].id);
  const [query, setQuery] = useState<string>("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DOC_CHAPTERS;
    return DOC_CHAPTERS.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.body.toLowerCase().includes(q)
    );
  }, [query]);

  const activeChapter = useMemo(
    () => filtered.find((c) => c.id === selectedId) ?? filtered[0] ?? DOC_CHAPTERS[0],
    [filtered, selectedId]
  );

  const handleDownload = () => {
    const blob = new Blob([FULL_DOCUMENTATION_MD], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "CARBONIQ_FULL_DOCUMENTATION.md";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify("Downloaded CARBONIQ_FULL_DOCUMENTATION.md (9 chapters)");
  };

  const card = nightMode
    ? "border-slate-800/90 bg-[#0B1220] text-slate-100"
    : "border-slate-200 bg-white text-[#0B1B36]";
  const inner = nightMode
    ? "border-slate-800 bg-[#060B14] text-slate-200"
    : "border-slate-200/80 bg-[#F7F9FD] text-slate-700";
  const muted = nightMode ? "text-slate-400" : "text-slate-600";

  return (
    <div className={`rounded-3xl border p-5 space-y-4 ${card}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFCC00]">
            Complete Institutional &amp; Traveler Manual (9 Chapters)
          </div>
          <h2 className="mt-0.5 text-lg font-black">CarbonIQ v5 Full Documentation</h2>
          <p className={`mt-1 text-xs ${muted}`}>
            Stranded SOS &amp; Global Corridor guide, Accra ground truth, Cedi vs. GBP anatomy, Equation
            (1) &amp; QUBO, Dual-PQC, Act 987, EU CBAM, and pre-flight audit gates.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownload}
          className="h-10 shrink-0 rounded-xl bg-[#FFCC00] px-4 text-xs font-black text-slate-950 shadow-xs hover:bg-[#f2c200]"
        >
          Download Manual (.md)
        </button>
      </div>

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search docs (e.g. SOS, Global Corridor, eSIM, Cedi, GBP, QUBO, Act 987, ****1742 (Verified Treasury Ref))..."
        className={`h-11 w-full rounded-2xl border px-4 text-xs font-semibold outline-none focus:border-[#FFCC00] ${inner}`}
      />

      <div className="flex flex-wrap gap-1.5">
        {filtered.map((ch) => {
          const active = ch.id === activeChapter.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => setSelectedId(ch.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                active
                  ? "bg-[#003399] text-[#FFCC00] ring-1 ring-[#FFCC00]/60"
                  : nightMode
                  ? "border border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
                  : "border border-slate-300 bg-slate-50 text-slate-700 hover:border-slate-400"
              }`}
            >
              {ch.number}. {ch.title}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className={`rounded-2xl border p-5 text-xs ${inner}`}>
          No chapters matched &quot;{query}&quot;.
        </div>
      ) : (
        <article className={`rounded-2xl border p-5 space-y-3 ${inner}`}>
          <div>
            <div className="text-[11px] font-black uppercase tracking-wider text-[#FFCC00]">
              Chapter {activeChapter.number} of 09
            </div>
            <h3 className="mt-0.5 text-base font-black">{activeChapter.title}</h3>
            <p className={`mt-0.5 text-xs ${muted}`}>{activeChapter.subtitle}</p>
          </div>
          <pre className="overflow-x-auto whitespace-pre-wrap font-sans text-xs leading-relaxed sm:text-[13px]">
            {activeChapter.body}
          </pre>
        </article>
      )}
    </div>
  );
}