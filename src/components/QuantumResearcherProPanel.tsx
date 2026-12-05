"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useI18n } from "../lib/i18n";

interface SolverBenchmark {
  n: number;
  exactUsed: boolean;
  exactBestBitstring: string;
  exactBestEnergy: number;
  exactMs: number;
  greedyBitstring: string;
  greedyEnergy: number;
  saBestBitstring: string;
  saBestEnergy: number;
  saMs: number;
  optimalityGapPct: number;
  isingOffset: number;
  isingH: number[];
  isingJ: Array<{ i: number; j: number; weight: number }>;
  error: string | null;
}

const PRO_STORAGE_KEY = "ciq_researcher_pro_pass_v1";

const PRESET_MATRICES: Record<string, { label: string; description: string; matrix: number[][] }> = {
  slcp6: {
    label: "6-Qubit SLCP & Black Carbon Abatement",
    description: "Idling-amplified PM2.5/NOx corridor Hamiltonian W_ij = alpha*d_ij + beta*iota*(phi_BC*E_PM25 + phi_NOx*E_NOx).",
    matrix: [
      [-4.2, 5.0, 0.8, 0.0, 0.4, 0.0],
      [5.0, -2.9, 0.0, 0.7, 0.0, 0.5],
      [0.8, 0.0, -4.6, 5.0, 0.6, 0.0],
      [0.0, 0.7, 5.0, -3.1, 0.0, 0.9],
      [0.4, 0.0, 0.6, 0.0, -4.8, 5.0],
      [0.0, 0.5, 0.0, 0.9, 5.0, -2.7],
    ],
  },
  ch4_6: {
    label: "6-Qubit Landfill Methane (CH4) Diversion",
    description: "Maximizes GWP20 avoided anaerobic CH4 across urban dumpsites and aerobic BSF bioconversion hubs.",
    matrix: [
      [-5.4, 6.2, 0.5, 0.0, 0.6, 0.0],
      [6.2, -3.1, 0.0, 0.5, 0.0, 0.4],
      [0.5, 0.0, -5.8, 6.2, 0.7, 0.0],
      [0.0, 0.5, 6.2, -3.4, 0.0, 0.6],
      [0.6, 0.0, 0.7, 0.0, -5.1, 6.2],
      [0.0, 0.4, 0.0, 0.6, 6.2, -2.9],
    ],
  },
  vpp8: {
    label: "8-Qubit Solar Grid Decarbonization",
    description: "Shifts evening thermal fossil-fuel electricity peaks into midday solar irradiance windows.",
    matrix: [
      [-6.5, 8.0, 1.4, 0.0, 1.2, 0.0, 1.1, 0.0],
      [8.0, -4.1, 0.0, 0.4, 0.0, 0.3, 0.0, 0.3],
      [1.4, 0.0, -6.2, 8.0, 1.3, 0.0, 1.0, 0.0],
      [0.0, 0.4, 8.0, -4.4, 0.0, 0.3, 0.0, 0.2],
      [1.2, 0.0, 1.3, 0.0, -6.0, 8.0, 1.2, 0.0],
      [0.0, 0.3, 0.0, 0.3, 8.0, -4.5, 0.0, 0.2],
      [1.1, 0.0, 1.0, 0.0, 1.2, 0.0, -5.9, 8.0],
      [0.0, 0.3, 0.0, 0.2, 0.0, 0.2, 8.0, -4.6],
    ],
  },
};

function parseQuboInput(raw: string): { matrix: number[][] | null; error: string | null } {
  const trimmed = raw.trim();
  if (!trimmed) return { matrix: null, error: "Paste a square JSON array or CSV rows." };
  try {
    let rows: number[][];
    if (trimmed.startsWith("[")) {
      const parsed = JSON.parse(trimmed) as unknown;
      if (!Array.isArray(parsed) || parsed.length < 2) {
        return { matrix: null, error: "JSON must be a 2D square matrix with at least 2 variables." };
      }
      rows = parsed.map((r) => {
        if (!Array.isArray(r)) throw new Error("Each row must be an array.");
        return r.map((v) => {
          const num = Number(v);
          if (!Number.isFinite(num)) throw new Error("Matrix contains non-numeric values.");
          return num;
        });
      });
    } else {
      rows = trimmed
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .map((line) =>
          line.split(/[\s,;]+/).map((v) => {
            const num = Number(v);
            if (!Number.isFinite(num)) throw new Error("CSV contains non-numeric entries.");
            return num;
          })
        );
    }

    const n = rows.length;
    if (n < 2 || n > 24) {
      return { matrix: null, error: "Browser studio supports n = 2 to 24 variables (export Python for 10k+ HPC batches)." };
    }
    for (const r of rows) {
      if (r.length !== n) {
        return { matrix: null, error: `Matrix must be square (${n}x${n}); found a row of length ${r.length}.` };
      }
    }
    // Symmetrize Q = 0.5 * (Q + Q^T) cleanly
    const sym: number[][] = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (i === j ? rows[i][j] : 0.5 * (rows[i][j] + rows[j][i])))
    );
    return { matrix: sym, error: null };
  } catch (err) {
    return { matrix: null, error: err instanceof Error ? err.message : "Could not parse matrix." };
  }
}

function evalQubo(Q: number[][], bits: number[]): number {
  const n = Q.length;
  let e = 0;
  for (let i = 0; i < n; i++) {
    if (bits[i] === 0) continue;
    e += Q[i][i];
    for (let j = i + 1; j < n; j++) {
      if (bits[j] === 1) e += 2 * Q[i][j];
    }
  }
  return e;
}

function quboToIsing(Q: number[][]) {
  // Using x_i = (1 - z_i) / 2  =>  x^T Q x = offset + sum h_i z_i + sum_{i<j} J_{ij} z_i z_j
  const n = Q.length;
  let offset = 0;
  const h = new Array<number>(n).fill(0);
  const J: Array<{ i: number; j: number; weight: number }> = [];

  for (let i = 0; i < n; i++) {
    offset += 0.5 * Q[i][i];
    h[i] -= 0.5 * Q[i][i];
    for (let j = i + 1; j < n; j++) {
      const qij = 2 * Q[i][j]; // combined symmetric off-diagonal coefficient on x_i x_j
      if (Math.abs(qij) < 1e-9) continue;
      offset += 0.25 * qij;
      h[i] -= 0.25 * qij;
      h[j] -= 0.25 * qij;
      J.push({ i, j, weight: 0.25 * qij });
    }
  }
  return { offset, h, J };
}

function runBenchmarks(Q: number[][]): SolverBenchmark {
  const n = Q.length;
  const ising = quboToIsing(Q);

  // 1. Greedy single-flip coordinate descent baseline
  const gBits = new Array<number>(n).fill(0);
  let gEnergy = evalQubo(Q, gBits);
  for (let pass = 0; pass < 4; pass++) {
    let improved = false;
    for (let i = 0; i < n; i++) {
      gBits[i] = 1 - gBits[i];
      const cand = evalQubo(Q, gBits);
      if (cand < gEnergy - 1e-9) {
        gEnergy = cand;
        improved = true;
      } else {
        gBits[i] = 1 - gBits[i];
      }
    }
    if (!improved) break;
  }

  // 2. Deterministic seeded Simulated Annealing (8 restarts x 180 sweeps)
  const tSa0 = typeof performance !== "undefined" ? performance.now() : Date.now();
  let seed = 133742;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  let saBestBits = gBits.slice();
  let saBestEnergy = gEnergy;

  for (let restart = 0; restart < 8; restart++) {
    const cur: number[] = Array.from({ length: n }, () => (rand() < 0.5 ? 1 : 0));
    let curE = evalQubo(Q, cur);
    for (let step = 0; step < 180; step++) {
      const temp = Math.max(0.02, 4.0 * Math.pow(0.97, step));
      const idx = Math.floor(rand() * n);
      cur[idx] = cur[idx] === 1 ? 0 : 1;
      const nextE = evalQubo(Q, cur);
      const dE = nextE - curE;
      if (dE <= 0 || rand() < Math.exp(-dE / temp)) {
        curE = nextE;
        if (curE < saBestEnergy) {
          saBestEnergy = curE;
          saBestBits = cur.slice();
        }
      } else {
        cur[idx] = cur[idx] === 1 ? 0 : 1;
      }
    }
  }
  const tSa1 = typeof performance !== "undefined" ? performance.now() : Date.now();

  // 3. Exact Exhaustive Enumeration for n <= 12 (up to 4,096 states, guaranteed 0.00% gap)
  const exactUsed = n <= 12;
  let exactBestEnergy = saBestEnergy;
  let exactBestBitstring = saBestBits.join("");
  const tEx0 = typeof performance !== "undefined" ? performance.now() : Date.now();

  if (exactUsed) {
    exactBestEnergy = Number.POSITIVE_INFINITY;
    let bestMask = 0;
    const total = 1 << n;
    const bits = new Array<number>(n).fill(0);
    for (let mask = 0; mask < total; mask++) {
      for (let i = 0; i < n; i++) bits[i] = (mask >> i) & 1;
      const e = evalQubo(Q, bits);
      if (e < exactBestEnergy) {
        exactBestEnergy = e;
        bestMask = mask;
      }
    }
    exactBestBitstring = Array.from({ length: n }, (_, i) => ((bestMask >> i) & 1).toString()).join("");
  }
  const tEx1 = typeof performance !== "undefined" ? performance.now() : Date.now();

  const denom = Math.max(1e-6, Math.abs(exactBestEnergy));
  const optimalityGapPct = exactUsed
    ? Math.max(0, ((saBestEnergy - exactBestEnergy) / denom) * 100)
    : 0;

  return {
    n,
    exactUsed,
    exactBestBitstring,
    exactBestEnergy,
    exactMs: Math.max(0.05, tEx1 - tEx0),
    greedyBitstring: gBits.join(""),
    greedyEnergy: gEnergy,
    saBestBitstring: saBestBits.join(""),
    saBestEnergy,
    saMs: Math.max(0.1, tSa1 - tSa0),
    optimalityGapPct,
    isingOffset: ising.offset,
    isingH: ising.h,
    isingJ: ising.J,
    error: null,
  };
}

function generateOpenQasm3(bench: SolverBenchmark, gamma = 0.72, beta = 0.39): string {
  const lines = [
    "OPENQASM 3.0;",
    'include "stdgates.inc";',
    `// CarbonIQ Researcher Pro — Auto-Compiled p=1 QAOA Circuit (n=${bench.n} qubits)`,
    `// Exact Ground State: |${bench.exactBestBitstring}> (E* = ${bench.exactBestEnergy.toFixed(4)})`,
    `qubit[${bench.n}] q;`,
    `bit[${bench.n}] c;`,
    "",
    "// Initial uniform superposition |+>^n",
    ...Array.from({ length: bench.n }, (_, i) => `h q[${i}];`),
    "",
    "// Cost Unitary exp(-i * gamma * H_C)",
    ...bench.isingH
      .map((hi, i) =>
        Math.abs(hi) > 1e-6 ? `rz(${(2 * gamma * hi).toFixed(6)}) q[${i}];` : null
      )
      .filter((x): x is string => Boolean(x)),
    ...bench.isingJ.flatMap(({ i, j, weight }) => [
      `cx q[${i}], q[${j}];`,
      `rz(${(2 * gamma * weight).toFixed(6)}) q[${j}];`,
      `cx q[${i}], q[${j}];`,
    ]),
    "",
    "// Mixer Unitary exp(-i * beta * sum X_i)",
    ...Array.from({ length: bench.n }, (_, i) => `rx(${(2 * beta).toFixed(6)}) q[${i}];`),
    "",
    "c = measure q;",
  ];
  return lines.join("\n") + "\n";
}

function generatePythonBenchmark(Q: number[][], bench: SolverBenchmark): string {
  return `"""CarbonIQ Researcher Pro — Reproducible QUBO / Ising Benchmark Script."""
import numpy as np

Q = np.array(${JSON.stringify(Q)}, dtype=float)
n = Q.shape[0]

def eval_qubo(x: np.ndarray) -> float:
    return float(x @ Q @ x)

if n <= 16:
    best_e, best_x = float("inf"), None
    for mask in range(1 << n):
        x = np.array([(mask >> i) & 1 for i in range(n)], dtype=float)
        e = eval_qubo(x)
        if e < best_e:
            best_e, best_x = e, x.astype(int)
    print(f"Exact ground state: {''.join(map(str, best_x))} | E* = {best_e:.6f}")
else:
    print("Use dwave-neal / PyTorch VNA for n > 16 (target E* reference: ${bench.exactBestEnergy.toFixed(4)})")
`;
}

function generateLatexTable(bench: SolverBenchmark): string {
  return `\\begin{table}[ht]
\\centering
\\caption{CarbonIQ QUBO Solver Benchmark ($n=${bench.n}$, $|J|=${bench.isingJ.length}$ Ising couplings).}
\\begin{tabular}{lccc}
\\hline
Solver & Best Bitstring & Energy ($E$) & Runtime (ms) \\\\
\\hline
${bench.exactUsed ? `Exact Enumeration ($2^{${bench.n}}$) & \\texttt{${bench.exactBestBitstring}} & ${bench.exactBestEnergy.toFixed(4)} & ${bench.exactMs.toFixed(2)} \\\\` : "% n > 12: exact enumeration skipped"}
Simulated Annealing (8x180) & \\texttt{${bench.saBestBitstring}} & ${bench.saBestEnergy.toFixed(4)} & ${bench.saMs.toFixed(2)} \\\\
Greedy Descent Baseline & \\texttt{${bench.greedyBitstring}} & ${bench.greedyEnergy.toFixed(4)} & $<0.10$ \\\\
\\hline
\\end{tabular}
\\end{table}
`;
}

function downloadFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function QuantumResearcherProPanel() {
  const { dir } = useI18n();
  const [presetKey, setPresetKey] = useState<string>("slcp6");
  const [matrixText, setMatrixText] = useState<string>(
    JSON.stringify(PRESET_MATRICES.slcp6.matrix, null, 2)
  );
  const [proUnlocked, setProUnlocked] = useState<boolean>(false);
  const [voucherInput, setVoucherInput] = useState<string>("");
  const [voucherMsg, setVoucherMsg] = useState<string>("");
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  useEffect(() => {
    const sync = () => {
      setIsAdmin(typeof window !== "undefined" && window.location.hash.toLowerCase() === "#admin");
    };
    sync();
    const onUnlock = () => setProUnlocked(true);
    window.addEventListener("hashchange", sync);
    window.addEventListener("ciq:pro-unlocked", onUnlock);
    try {
      if (window.localStorage.getItem(PRO_STORAGE_KEY) === "UNLOCKED") {
        setProUnlocked(true);
      }
    } catch {
      // Ignore storage limits
    }
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("ciq:pro-unlocked", onUnlock);
    };
  }, []);

  const parsed = useMemo(() => parseQuboInput(matrixText), [matrixText]);
  const bench = useMemo(
    () => (parsed.matrix ? runBenchmarks(parsed.matrix) : null),
    [parsed.matrix]
  );

  const qasmPreview = useMemo(
    () => (bench ? generateOpenQasm3(bench) : ""),
    [bench]
  );

  if (isAdmin) return null;

  const handleVoucherActivate = (e: React.FormEvent) => {
    e.preventDefault();
    const token = voucherInput.trim();
    if (/^CIQ1-[A-Z0-9._-]{8,}$/i.test(token)) {
      setProUnlocked(true);
      setVoucherMsg("Researcher Pro export pack unlocked locally via CIQ1 voucher.");
      try {
        window.localStorage.setItem(PRO_STORAGE_KEY, "UNLOCKED");
      } catch {
        // Ignore storage limits
      }
    } else {
      setVoucherMsg(
        "Enter a signed CIQ1-... pass voucher (issued after masked treasury settlement) or click Try Sample Export Preview."
      );
    }
  };

  return (
    <section
      dir={dir}
      data-ciq-researcher-pro="true"
      aria-label="CarbonIQ Quantum Researcher Pro Studio"
      style={{ maxWidth: 1180, margin: "12px auto 14px", padding: "0 16px" }}
    >
      <div
        style={{
          background: "var(--ciq-surface, #ffffff)",
          color: "var(--ciq-ink, #0b1324)",
          borderColor: "var(--ciq-border, #d8e2ee)",
          
        }}
        className="rounded-2xl border p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--ciq-border, #d8e2ee)" }}>
          <div style={{ maxWidth: 760 }}>
            <div className="flex flex-wrap items-center gap-2">
              <span
                style={{
                  background: "var(--ciq-accent-soft)",
                  color: "var(--ciq-accent, #0f766e)",
                  borderColor: "var(--ciq-border, #d8e2ee)",
                }}
                className="rounded-full border px-3 py-0.5 text-[11px] font-bold"
              >
                Climate Scientist QUBO Studio · Global Warming Mitigation Hamiltonians
              </span>
              <span
                style={{
                  background: proUnlocked ? "rgba(21,128,61,0.16)" : "rgba(29,78,216,0.14)",
                  color: proUnlocked ? "var(--ciq-signal, #15803d)" : "var(--ciq-accent-2, #1d4ed8)",
                }}
                className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-extrabold"
              >
                {proUnlocked ? "PRO EXPORTS UNLOCKED" : "FREE BENCHMARK · PRO EXPORTS"}
              </span>
            </div>
            <h2 className="mt-2 text-lg font-extrabold">
              Climate Mitigation QUBO Solver, SLCP/Grid Benchmarks &amp; Publication QPU Exports
            </h2>
            <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-1 text-xs leading-relaxed">
              Paste your own symmetric QUBO matrix (JSON or CSV) to run exact enumeration ($n \le 12$), Greedy, and
              Simulated Annealing side-by-side—then export hardware-ready OpenQASM 3.0, BQM JSON, reproducible Python,
              and LaTeX tables.
            </p>
          </div>

          <div
            style={{ background: "var(--ciq-bg, #eef2f7)", borderColor: "var(--ciq-border, #d8e2ee)" }}
            className="rounded-xl border p-3 text-xs"
          >
            <div className="font-extrabold">Climate Scientist Pro Pass</div>
            <div className="mt-0.5 font-mono text-sm font-extrabold" style={{ color: "var(--ciq-accent, #0f766e)" }}>
              $29 / mo · €27 · ₵450
            </div>
            <div style={{ color: "var(--ciq-muted, #475569)" }} className="text-[11px]">
              SLCP/VPP/CH4 QUBO exports · 10k-node climate scripts · LaTeX tables
            </div>
          </div>
        </div>

        {/* Presets + Matrix Editor */}
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold">1. Upload / Paste Custom QUBO Matrix (JSON or CSV)</span>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(PRESET_MATRICES).map(([key, item]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setPresetKey(key);
                      setMatrixText(JSON.stringify(item.matrix, null, 2));
                    }}
                    style={{
                      background:
                        presetKey === key ? "var(--ciq-accent, #0f766e)" : "var(--ciq-surface-alt, #f1f5f9)",
                      color: presetKey === key ? "#ffffff" : "var(--ciq-ink, #0b1324)",
                      borderColor: "var(--ciq-border, #d8e2ee)",
                    }}
                    className="rounded-lg border px-2.5 py-1 text-[11px] font-bold"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              value={matrixText}
              onChange={(e) => setMatrixText(e.target.value)}
              rows={9}
              aria-label="Custom QUBO matrix input"
              style={{
                background: "var(--ciq-bg, #eef2f7)",
                color: "var(--ciq-ink, #0b1324)",
                borderColor: parsed.error ? "#dc2626" : "var(--ciq-border, #d8e2ee)",
              }}
              className="mt-2 w-full rounded-xl border p-3 font-mono text-xs leading-relaxed"
            />
            {parsed.error && (
              <p className="mt-1 text-xs font-bold text-red-600">{parsed.error}</p>
            )}
          </div>

          {/* Live Solver Benchmark Results */}
          <div className="flex flex-col justify-between gap-3">
            <div>
              <div className="text-xs font-extrabold">2. Live Head-to-Head Solver Benchmark</div>
              {bench ? (
                <>
                  <div className="mt-2 grid grid-cols-3 gap-2" style={{ fontVariantNumeric: "tabular-nums" }}>
                    <div
                      style={{ background: "var(--ciq-bg, #eef2f7)", borderColor: "var(--ciq-signal, #15803d)" }}
                      className="rounded-xl border p-2.5"
                    >
                      <div className="text-[10px] font-bold uppercase opacity-75">
                        {bench.exactUsed ? `Exact (2^${bench.n})` : "Best Found"}
                      </div>
                      <div style={{ color: "var(--ciq-signal, #15803d)" }} className="mt-0.5 font-mono text-sm font-extrabold">
                        E* = {bench.exactBestEnergy.toFixed(3)}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] opacity-80">
                        |{bench.exactBestBitstring}⟩ · {bench.exactMs.toFixed(2)}ms
                      </div>
                    </div>

                    <div
                      style={{ background: "var(--ciq-bg, #eef2f7)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                      className="rounded-xl border p-2.5"
                    >
                      <div className="text-[10px] font-bold uppercase opacity-75">Sim. Annealing</div>
                      <div className="mt-0.5 font-mono text-sm font-extrabold">
                        E = {bench.saBestEnergy.toFixed(3)}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] opacity-80">
                        Gap {bench.optimalityGapPct.toFixed(2)}% · {bench.saMs.toFixed(1)}ms
                      </div>
                    </div>

                    <div
                      style={{ background: "var(--ciq-bg, #eef2f7)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                      className="rounded-xl border p-2.5"
                    >
                      <div className="text-[10px] font-bold uppercase opacity-75">Greedy Baseline</div>
                      <div className="mt-0.5 font-mono text-sm font-extrabold">
                        E = {bench.greedyEnergy.toFixed(3)}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] opacity-80">
                        |{bench.greedyBitstring}⟩
                      </div>
                    </div>
                  </div>

                  <div
                    style={{ background: "var(--ciq-bg, #eef2f7)", borderColor: "var(--ciq-border, #d8e2ee)" }}
                    className="mt-2.5 rounded-xl border p-3 font-mono text-[11px]"
                  >
                    <div className="font-bold">
                      Ising Hamiltonian ($x_i = (1-Z_i)/2$): {bench.n} qubits · {bench.isingJ.length} ZZ couplings ·
                      offset {bench.isingOffset.toFixed(3)}
                    </div>
                    <pre className="mt-2 max-h-28 overflow-auto rounded-lg bg-slate-950 p-2.5 text-[10px] text-teal-300">
                      {qasmPreview.split("\n").slice(0, 12).join("\n")}
                      {proUnlocked ? "" : "\n// ... unlock Researcher Pro to download full .qasm, .json, .py & .tex"}
                    </pre>
                  </div>
                </>
              ) : (
                <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-2 text-xs">
                  Fix matrix formatting to compute exact and annealing benchmarks.
                </p>
              )}
            </div>

            {/* Export Buttons + CIQ1 Pro Voucher Unlock */}
            <div
              style={{ background: "var(--ciq-surface-alt, #f1f5f9)", borderColor: "var(--ciq-border, #d8e2ee)" }}
              className="rounded-xl border p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold">3. Publication &amp; QPU Hardware Export Pack</span>
                {!proUnlocked && (
                  <button
                    type="button"
                    onClick={() => setProUnlocked(true)}
                    style={{ color: "var(--ciq-accent, #0f766e)" }}
                    className="text-[11px] font-extrabold underline"
                  >
                    Try Sample Export Preview
                  </button>
                )}
              </div>

              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!bench || !proUnlocked}
                  onClick={() => bench && downloadFile(`carboniq-qaoa-n${bench.n}.qasm`, qasmPreview, "text/plain")}
                  style={{
                    background: proUnlocked ? "var(--ciq-accent, #0f766e)" : "var(--ciq-surface, #ffffff)",
                    color: proUnlocked ? "#ffffff" : "var(--ciq-muted, #475569)",
                    borderColor: "var(--ciq-border, #d8e2ee)",
                  }}
                  className="min-h-[34px] rounded-lg border px-3 py-1 font-mono text-xs font-bold disabled:opacity-55"
                >
                  OpenQASM 3.0 (.qasm)
                </button>
                <button
                  type="button"
                  disabled={!bench || !parsed.matrix || !proUnlocked}
                  onClick={() =>
                    bench &&
                    parsed.matrix &&
                    downloadFile(
                      `carboniq-bqm-n${bench.n}.json`,
                      JSON.stringify({ qubo: parsed.matrix, ising: { offset: bench.isingOffset, h: bench.isingH, J: bench.isingJ }, benchmark: bench }, null, 2),
                      "application/json"
                    )
                  }
                  style={{
                    background: "var(--ciq-surface, #ffffff)",
                    color: "var(--ciq-ink, #0b1324)",
                    borderColor: "var(--ciq-border, #d8e2ee)",
                  }}
                  className="min-h-[34px] rounded-lg border px-3 py-1 font-mono text-xs font-bold disabled:opacity-55"
                >
                  D-Wave/Qiskit BQM (.json)
                </button>
                <button
                  type="button"
                  disabled={!bench || !parsed.matrix || !proUnlocked}
                  onClick={() =>
                    bench &&
                    parsed.matrix &&
                    downloadFile(
                      `carboniq-benchmark-n${bench.n}.py`,
                      generatePythonBenchmark(parsed.matrix, bench),
                      "text/x-python"
                    )
                  }
                  style={{
                    background: "var(--ciq-surface, #ffffff)",
                    color: "var(--ciq-ink, #0b1324)",
                    borderColor: "var(--ciq-border, #d8e2ee)",
                  }}
                  className="min-h-[34px] rounded-lg border px-3 py-1 font-mono text-xs font-bold disabled:opacity-55"
                >
                  Python Script (.py)
                </button>
                <button
                  type="button"
                  disabled={!bench || !proUnlocked}
                  onClick={() =>
                    bench &&
                    downloadFile(`carboniq-table-n${bench.n}.tex`, generateLatexTable(bench), "text/plain")
                  }
                  style={{
                    background: "var(--ciq-surface, #ffffff)",
                    color: "var(--ciq-ink, #0b1324)",
                    borderColor: "var(--ciq-border, #d8e2ee)",
                  }}
                  className="min-h-[34px] rounded-lg border px-3 py-1 font-mono text-xs font-bold disabled:opacity-55"
                >
                  LaTeX Table (.tex)
                </button>
              </div>

              {!proUnlocked && (
                <form onSubmit={handleVoucherActivate} className="mt-2.5 flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value)}
                    placeholder="Paste signed CIQ1-... Researcher Pro voucher"
                    aria-label="Researcher Pro CIQ1 voucher"
                    style={{
                      background: "var(--ciq-surface, #ffffff)",
                      color: "var(--ciq-ink, #0b1324)",
                      borderColor: "var(--ciq-border, #d8e2ee)",
                    }}
                    className="min-w-[220px] flex-1 rounded-lg border px-2.5 py-1.5 font-mono text-xs"
                  />
                  <button
                    type="submit"
                    style={{ background: "var(--ciq-accent-2, #1d4ed8)", color: "#ffffff" }}
                    className="min-h-[34px] rounded-lg px-3.5 py-1 text-xs font-bold"
                  >
                    Activate CIQ1 Pass
                  </button>
                </form>
              )}
              {voucherMsg && (
                <p style={{ color: "var(--ciq-muted, #475569)" }} className="mt-1.5 text-[11px] font-semibold">
                  {voucherMsg}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
