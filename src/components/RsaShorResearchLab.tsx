"use client";

import React, { useMemo, useState } from "react";

type LabMode = "SHOR" | "CLASSICAL" | "DEFENSE";
type ClassicalAttack = "FERMAT" | "POLLARD_RHO" | "WIENER";

interface ShorPreset {
  n: number;
  defaultA: number;
  label: string;
}

interface ConvergentStep {
  quotient: number;
  num: number;
  den: number;
}

const SHOR_PRESETS: ShorPreset[] = [
  { n: 15, defaultA: 7, label: "N = 15 (3 x 5)" },
  { n: 21, defaultA: 2, label: "N = 21 (3 x 7)" },
  { n: 33, defaultA: 5, label: "N = 33 (3 x 11)" },
  { n: 35, defaultA: 2, label: "N = 35 (5 x 7)" },
  { n: 55, defaultA: 2, label: "N = 55 (5 x 11)" },
  { n: 77, defaultA: 2, label: "N = 77 (7 x 11)" },
];

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.floor(a));
  let y = Math.abs(Math.floor(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

function mulMod(a: number, b: number, mod: number): number {
  let res = 0;
  let x = ((a % mod) + mod) % mod;
  let y = Math.floor(Math.abs(b));
  while (y > 0) {
    if (y % 2 === 1) res = (res + x) % mod;
    x = (x * 2) % mod;
    y = Math.floor(y / 2);
  }
  return res;
}

function powMod(base: number, exp: number, mod: number): number {
  let res = 1 % mod;
  let b = ((base % mod) + mod) % mod;
  let e = Math.floor(exp);
  while (e > 0) {
    if (e % 2 === 1) res = mulMod(res, b, mod);
    b = mulMod(b, b, mod);
    e = Math.floor(e / 2);
  }
  return res;
}

function modInverse(e: number, phi: number): number | null {
  let t = 0;
  let newT = 1;
  let r = phi;
  let newR = ((e % phi) + phi) % phi;
  while (newR !== 0) {
    const q = Math.floor(r / newR);
    [t, newT] = [newT, t - q * newT];
    [r, newR] = [newR, r - q * newR];
  }
  if (r !== 1) return null;
  return t < 0 ? t + phi : t;
}

function continuedFractionConvergents(numerator: number, denominator: number): ConvergentStep[] {
  const steps: ConvergentStep[] = [];
  let num = numerator;
  let den = denominator;
  let hPrev2 = 0;
  let hPrev1 = 1;
  let kPrev2 = 1;
  let kPrev1 = 0;

  let guard = 0;
  while (den !== 0 && guard < 40) {
    const q = Math.floor(num / den);
    const rem = num - q * den;
    const h = q * hPrev1 + hPrev2;
    const k = q * kPrev1 + kPrev2;
    steps.push({ quotient: q, num: h, den: k });
    hPrev2 = hPrev1;
    hPrev1 = h;
    kPrev2 = kPrev1;
    kPrev1 = k;
    num = den;
    den = rem;
    guard += 1;
  }
  return steps;
}

function simulateShorOrderFinding(n: number, aInput: number, ePublic: number) {
  const Q = 256; // 8-qubit counting register (2^8 = 256 states)
  const a = Math.max(2, Math.min(n - 1, Math.floor(aInput)));
  const luckyGcd = gcd(a, n);

  // Build exact modular sequence f(x) = a^x mod N
  const seqPreview: number[] = [];
  for (let x = 0; x < 16; x++) {
    seqPreview.push(powMod(a, x, n));
  }

  if (luckyGcd > 1 && luckyGcd < n) {
    const p = luckyGcd;
    const q = Math.floor(n / luckyGcd);
    const phi = (p - 1) * (q - 1);
    const dRecovered = modInverse(ePublic, phi);
    return {
      n,
      a,
      Q,
      luckyHit: true,
      periodR: null as number | null,
      spectrum: Array.from({ length: Q }, (_, y) => ({ y, prob: y === 0 ? 1 : 0 })),
      topPeakY: 0,
      convergents: [] as ConvergentStep[],
      recoveredR: null as number | null,
      factors: [Math.min(p, q), Math.max(p, q)] as [number, number] | null,
      phi,
      dRecovered,
      seqPreview,
      statusMessage: `Lucky classical hit! gcd(${a}, ${n}) = ${luckyGcd} directly splits N without needing the QFT.`,
    };
  }

  // Exact period r of f(x) = a^x mod N
  let r = 1;
  let cur = a % n;
  while (cur !== 1 && r <= n) {
    cur = (cur * a) % n;
    r += 1;
  }

  // Exact QFT measurement probabilities P(y) after measuring register-2 at x0 = 0
  const mCount = Math.floor((Q - 1) / r) + 1;
  const spectrum: Array<{ y: number; prob: number }> = [];
  for (let y = 0; y < Q; y++) {
    let re = 0;
    let im = 0;
    for (let k = 0; k < mCount; k++) {
      const angle = (2 * Math.PI * y * (k * r)) / Q;
      re += Math.cos(angle);
      im += Math.sin(angle);
    }
    const prob = (re * re + im * im) / (Q * mCount);
    spectrum.push({ y, prob });
  }

  // Pick strongest non-zero frequency peak y*
  let topPeakY = 1;
  let topProb = -1;
  for (let y = 1; y < Q; y++) {
    if (spectrum[y].prob > topProb) {
      topProb = spectrum[y].prob;
      topPeakY = y;
    }
  }

  const convergents = continuedFractionConvergents(topPeakY, Q);
  let recoveredR: number | null = null;
  for (const c of convergents) {
    if (c.den > 0 && c.den <= n && powMod(a, c.den, n) === 1) {
      recoveredR = c.den;
      break;
    }
    if (c.den > 0 && 2 * c.den <= n && powMod(a, 2 * c.den, n) === 1) {
      recoveredR = 2 * c.den;
      break;
    }
  }
  const activeR = recoveredR ?? r;

  let factors: [number, number] | null = null;
  let statusMessage = "";
  if (activeR % 2 !== 0) {
    statusMessage = `Period r = ${activeR} is odd — in Shor's algorithm, pick a different coprime base a to obtain an even period.`;
  } else {
    const halfPow = powMod(a, activeR / 2, n);
    if (halfPow === n - 1 || halfPow === 1) {
      statusMessage = `Period r = ${activeR} gave trivial square root a^(r/2) = ${halfPow} (mod ${n}) — try another base a.`;
    } else {
      const f1 = gcd(halfPow - 1, n);
      const f2 = gcd(halfPow + 1, n);
      if (f1 > 1 && f1 < n) {
        factors = [Math.min(f1, n / f1), Math.max(f1, n / f1)];
      } else if (f2 > 1 && f2 < n) {
        factors = [Math.min(f2, n / f2), Math.max(f2, n / f2)];
      }
      statusMessage = factors
        ? `QFT peak y = ${topPeakY}/${Q} -> period r = ${activeR} -> gcd(${halfPow} +/- 1, ${n}) factored N = ${factors[0]} x ${factors[1]}.`
        : `Period r = ${activeR} found, but factors were trivial; choose another base a.`;
    }
  }

  const phi = factors ? (factors[0] - 1) * (factors[1] - 1) : null;
  const dRecovered = phi ? modInverse(ePublic, phi) : null;

  return {
    n,
    a,
    Q,
    luckyHit: false,
    periodR: r,
    spectrum,
    topPeakY,
    convergents,
    recoveredR: activeR,
    factors,
    phi,
    dRecovered,
    seqPreview,
    statusMessage,
  };
}

function runFermatAttack(nInput: number) {
  const n = Math.floor(Math.abs(nInput));
  if (n < 9 || n % 2 === 0) {
    return {
      ok: false,
      steps: 0,
      p: 0,
      q: 0,
      note: "Enter an odd composite integer >= 9 (for example 100440259 = 10007 x 10037).",
    };
  }
  let a = Math.ceil(Math.sqrt(n));
  const maxSteps = 200000;
  for (let step = 1; step <= maxSteps; step++) {
    const b2 = a * a - n;
    const b = Math.round(Math.sqrt(b2));
    if (b * b === b2) {
      const p = a - b;
      const q = a + b;
      if (p > 1 && p * q === n) {
        return {
          ok: true,
          steps: step,
          p,
          q,
          note: `Factored N = ${n.toLocaleString()} into ${p.toLocaleString()} x ${q.toLocaleString()} in ${step} Fermat step(s) because |p - q| = ${Math.abs(q - p)} is small.`,
        };
      }
    }
    a += 1;
  }
  return {
    ok: false,
    steps: maxSteps,
    p: 0,
    q: 0,
    note: `Did not converge within ${maxSteps.toLocaleString()} steps (primes are well separated, or N is prime).`,
  };
}

function runPollardRho(nInput: number) {
  const n = Math.floor(Math.abs(nInput));
  if (n < 4) {
    return { ok: false, steps: 0, p: 0, q: 0, note: "Enter a composite integer >= 4." };
  }
  if (n % 2 === 0) {
    return { ok: true, steps: 1, p: 2, q: n / 2, note: `Even composite: 2 x ${n / 2}.` };
  }

  let totalSteps = 0;
  for (let c = 1; c <= 12; c++) {
    let x = 2;
    let y = 2;
    let d = 1;
    let iter = 0;
    while (d === 1 && iter < 40000) {
      x = (mulMod(x, x, n) + c) % n;
      y = (mulMod(y, y, n) + c) % n;
      y = (mulMod(y, y, n) + c) % n;
      d = gcd(Math.abs(x - y), n);
      iter += 1;
      totalSteps += 1;
    }
    if (d > 1 && d < n) {
      const p = Math.min(d, Math.floor(n / d));
      const q = Math.max(d, Math.floor(n / d));
      return {
        ok: true,
        steps: totalSteps,
        p,
        q,
        note: `Pollard's rho cycle-finding split N = ${n.toLocaleString()} into ${p.toLocaleString()} x ${q.toLocaleString()} in ${totalSteps.toLocaleString()} iterations (c = ${c}).`,
      };
    }
  }
  return {
    ok: false,
    steps: totalSteps,
    p: 0,
    q: 0,
    note: "No non-trivial factor found within iteration cap (N may be prime).",
  };
}

function runWienerAttack(pInput: number, qInput: number, dSmall: number) {
  const p = Math.floor(Math.abs(pInput));
  const q = Math.floor(Math.abs(qInput));
  const n = p * q;
  const phi = (p - 1) * (q - 1);
  const e = modInverse(dSmall, phi);
  if (!e) {
    return {
      ok: false,
      n,
      e: 0,
      wienerBound: Math.pow(n, 0.25) / 3,
      recoveredD: 0,
      recoveredP: 0,
      recoveredQ: 0,
      convergentIdx: 0,
      note: `d = ${dSmall} is not coprime to phi(N) = ${phi}. Choose another small odd d.`,
    };
  }

  const convergents = continuedFractionConvergents(e, n);
  for (let idx = 0; idx < convergents.length; idx++) {
    const { num: k, den: dCand } = convergents[idx];
    if (k === 0 || dCand === 0) continue;
    const edMinus1 = e * dCand - 1;
    if (edMinus1 % k !== 0) continue;
    const phiCand = Math.floor(edMinus1 / k);
    const s = n - phiCand + 1;
    const disc = s * s - 4 * n;
    if (disc >= 0) {
      const root = Math.round(Math.sqrt(disc));
      if (root * root === disc) {
        const r1 = Math.floor((s - root) / 2);
        const r2 = Math.floor((s + root) / 2);
        if (r1 > 1 && r2 > 1 && r1 * r2 === n) {
          return {
            ok: true,
            n,
            e,
            wienerBound: Math.pow(n, 0.25) / 3,
            recoveredD: dCand,
            recoveredP: r1,
            recoveredQ: r2,
            convergentIdx: idx + 1,
            note: `Wiener's attack broke public key (N = ${n.toLocaleString()}, e = ${e.toLocaleString()}) at convergent #${idx + 1}, recovering private exponent d = ${dCand} and primes ${r1} x ${r2}.`,
          };
        }
      }
    }
  }

  return {
    ok: false,
    n,
    e,
    wienerBound: Math.pow(n, 0.25) / 3,
    recoveredD: 0,
    recoveredP: 0,
    recoveredQ: 0,
    convergentIdx: convergents.length,
    note: `d = ${dSmall} exceeds Wiener's vulnerability threshold (~${(Math.pow(n, 0.25) / 3).toFixed(2)}), so continued fractions did not break this key.`,
  };
}

function generateRsaShorPythonScript(shorN: number, shorA: number, fermatN: number, rhoN: number): string {
  const NL = "\n";
  return [
    "#!/usr/bin/env python3",
    "# =============================================================================",
    "# CarbonIQ RSA Cryptanalysis & Shor's Period-Finding Research Lab",
    "# Pure Python 3 standard library (arbitrary-precision integers, zero pip deps).",
    "# Educational cryptanalysis on synthetic/toy keys + motivation for ML-KEM-768.",
    "# =============================================================================",
    "",
    "import cmath",
    "import math",
    "",
    "",
    "def continued_fraction_convergents(num: int, den: int):",
    "    h_m2, h_m1 = 0, 1",
    "    k_m2, k_m1 = 1, 0",
    "    out = []",
    "    while den != 0:",
    "        q = num // den",
    "        num, den = den, num - q * den",
    "        h = q * h_m1 + h_m2",
    "        k = q * k_m1 + k_m2",
    "        out.append((h, k))",
    "        h_m2, h_m1 = h_m1, h",
    "        k_m2, k_m1 = k_m1, k",
    "    return out",
    "",
    "",
    "def shor_qft_simulation(n: int, a: int, q_reg: int = 256):",
    "    g = math.gcd(a, n)",
    "    if 1 < g < n:",
    '        return {"lucky_gcd": (g, n // g)}',
    "    r = 1",
    "    cur = a % n",
    "    while cur != 1:",
    "        cur = (cur * a) % n",
    "        r += 1",
    "    m_count = (q_reg - 1) // r + 1",
    "    probs = []",
    "    for y in range(q_reg):",
    "        amp = sum(cmath.exp(2j * math.pi * y * (k * r) / q_reg) for k in range(m_count))",
    "        probs.append((abs(amp) ** 2) / (q_reg * m_count))",
    "    top_y = max(range(1, q_reg), key=lambda idx: probs[idx])",
    "    factors = None",
    "    if r % 2 == 0:",
    "        half = pow(a, r // 2, n)",
    "        if half not in (1, n - 1):",
    "            f1, f2 = math.gcd(half - 1, n), math.gcd(half + 1, n)",
    "            if 1 < f1 < n:",
    "                factors = (min(f1, n // f1), max(f1, n // f1))",
    "            elif 1 < f2 < n:",
    "                factors = (min(f2, n // f2), max(f2, n // f2))",
    '    return {"n": n, "a": a, "period_r": r, "top_qft_peak": f"{top_y}/{q_reg}", "factors": factors}',
    "",
    "",
    "def fermat_factor(n: int, max_steps: int = 500000):",
    "    a = math.isqrt(n)",
    "    if a * a < n:",
    "        a += 1",
    "    for step in range(1, max_steps + 1):",
    "        b2 = a * a - n",
    "        b = math.isqrt(b2)",
    "        if b * b == b2:",
    "            return a - b, a + b, step",
    "        a += 1",
    "    return None",
    "",
    "",
    "def pollard_rho(n: int):",
    "    if n % 2 == 0:",
    "        return 2, n // 2, 1",
    "    steps = 0",
    "    for c in range(1, 20):",
    "        x, y, d = 2, 2, 1",
    "        while d == 1:",
    "            x = (x * x + c) % n",
    "            y = (y * y + c) % n",
    "            y = (y * y + c) % n",
    "            d = math.gcd(abs(x - y), n)",
    "            steps += 1",
    "        if 1 < d < n:",
    "            return min(d, n // d), max(d, n // d), steps",
    "    return None",
    "",
    "",
    "def wiener_attack(e: int, n: int):",
    "    for k, d in continued_fraction_convergents(e, n):",
    "        if k == 0 or (e * d - 1) % k != 0:",
    "            continue",
    "        phi = (e * d - 1) // k",
    "        s = n - phi + 1",
    "        disc = s * s - 4 * n",
    "        if disc >= 0:",
    "            root = math.isqrt(disc)",
    "            if root * root == disc:",
    "                p, q = (s - root) // 2, (s + root) // 2",
    "                if p * q == n:",
    "                    return d, p, q",
    "    return None",
    "",
    "",
    'if __name__ == "__main__":',
    `    print("1) Shor QFT Simulation:", shor_qft_simulation(${shorN}, ${shorA}))`,
    `    print("2) Fermat Attack:", fermat_factor(${fermatN}))`,
    `    print("3) Pollard Rho:", pollard_rho(${rhoN}))`,
    '    print("4) Wiener Attack (N=90581, e=17993):", wiener_attack(17993, 90581))',
  ].join(NL) + NL;
}

export default function RsaShorResearchLab() {
  const [mode, setMode] = useState<LabMode>("SHOR");
  const [shorN, setShorN] = useState<number>(15);
  const [shorA, setShorA] = useState<number>(7);
  const [shorE, setShorE] = useState<number>(3);

  const [classicalMode, setClassicalMode] = useState<ClassicalAttack>("FERMAT");
  const [fermatN, setFermatN] = useState<number>(100440259);
  const [rhoN, setRhoN] = useState<number>(104031017);
  const [wienerP, setWienerP] = useState<number>(239);
  const [wienerQ, setWienerQ] = useState<number>(379);
  const [wienerD, setWienerD] = useState<number>(5);
  const [copiedPy, setCopiedPy] = useState<boolean>(false);

  const shorResult = useMemo(
    () => simulateShorOrderFinding(shorN, shorA, shorE),
    [shorN, shorA, shorE]
  );

  const fermatResult = useMemo(() => runFermatAttack(fermatN), [fermatN]);
  const rhoResult = useMemo(() => runPollardRho(rhoN), [rhoN]);
  const wienerResult = useMemo(
    () => runWienerAttack(wienerP, wienerQ, wienerD),
    [wienerP, wienerQ, wienerD]
  );

  const pythonScript = useMemo(
    () => generateRsaShorPythonScript(shorN, shorA, fermatN, rhoN),
    [shorN, shorA, fermatN, rhoN]
  );

  const downloadPython = () => {
    if (typeof window === "undefined") return;
    const blob = new Blob([pythonScript], { type: "text/x-python;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `carboniq_rsa_shor_lab_N${shorN}.py`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyPython = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(pythonScript).catch(() => {});
    }
    setCopiedPy(true);
    window.setTimeout(() => setCopiedPy(false), 2200);
  };

  const maxProb = Math.max(
    0.05,
    ...shorResult.spectrum.map((pt) => pt.prob)
  );

  return (
    <section
      id="ciq-rsa-shor-lab"
      className="ciq-surface-shell overflow-hidden rounded-2xl border border-[#C5D5EC] bg-white text-[#0B1B36] shadow-sm dark:border-[#1E3A6E] dark:bg-[#091326] dark:text-[#EAF1FB]"
    >
      <div className="ciq-eu-banner px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="ciq-eu-pill">
              ★ Cryptography &amp; Quantum Lab · Shor&apos;s Algorithm + Classical Attacks
            </span>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-white">
              RSA Factoring &amp; Shor&apos;s Period-Finding Sandbox
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#DCE7FA]">
              Explore how Shor&apos;s quantum period-finding and classical cryptanalysis break weak
              or toy RSA moduli—and why CarbonIQ pairs RSA-2048 OAEP with NIST FIPS 203 ML-KEM-768
              lattices against Harvest-Now-Decrypt-Later threats.
            </p>
          </div>
          <div className="rounded-xl border border-[#FFCC00]/55 bg-[#001A4D]/90 px-4 py-2 text-right ciq-tabular">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#FFCC00]">
              Quantum Register
            </div>
            <div className="text-sm font-extrabold text-white">2^8 = 256 QFT States</div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Top Mode Switcher */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "SHOR"}
            className={mode === "SHOR" ? "ciq-btn-primary" : "ciq-btn-outline"}
            onClick={() => setMode("SHOR")}
          >
            <span>1. Shor&apos;s Quantum Period-Finding (QFT)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "CLASSICAL"}
            className={mode === "CLASSICAL" ? "ciq-btn-primary" : "ciq-btn-outline"}
            onClick={() => setMode("CLASSICAL")}
          >
            <span>2. Classical Attacks (Fermat · Pollard Rho · Wiener)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "DEFENSE"}
            className={mode === "DEFENSE" ? "ciq-btn-primary" : "ciq-btn-outline"}
            onClick={() => setMode("DEFENSE")}
          >
            <span>3. Complexity &amp; CarbonIQ ML-KEM-768 Defense</span>
          </button>
        </div>

        {/* MODE 1: SHOR'S ALGORITHM */}
        {mode === "SHOR" && (
          <div className="ciq-reg-subbox" style={{ marginTop: 14 }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
              {SHOR_PRESETS.map((p) => (
                <button
                  key={p.n}
                  type="button"
                  className={shorN === p.n ? "ciq-btn-primary" : "ciq-btn-outline"}
                  style={{ minHeight: 34, padding: "4px 10px", fontSize: 12 }}
                  onClick={() => {
                    setShorN(p.n);
                    setShorA(p.defaultA);
                    setShorE(p.n === 15 ? 3 : 7);
                  }}
                >
                  <span>{p.label}</span>
                </button>
              ))}
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                gap: 12,
              }}
            >
              <div>
                <label htmlFor="ciq-shor-a" className="ciq-label block text-xs font-bold">
                  Base a (coprime to {shorN}): <span className="ciq-tabular">{shorA}</span>
                </label>
                <input
                  id="ciq-shor-a"
                  type="range"
                  min={2}
                  max={shorN - 1}
                  step={1}
                  value={shorA}
                  onChange={(e) => setShorA(Number(e.target.value))}
                  className="mt-2 w-full accent-[#003399]"
                />
              </div>
              <div>
                <label htmlFor="ciq-shor-e" className="ciq-label block text-xs font-bold">
                  Public Exponent e (to recover private d)
                </label>
                <input
                  id="ciq-shor-e"
                  type="number"
                  min={3}
                  step={2}
                  className="ciq-input mt-1 w-full ciq-tabular"
                  value={shorE}
                  onChange={(e) => setShorE(Math.max(3, Number(e.target.value) || 3))}
                />
              </div>
            </div>

            {/* Inline SVG QFT Probability Spectrum */}
            <div className="ciq-tile" style={{ marginTop: 14, padding: "0.95rem" }}>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8 }}>
                <span className="ciq-kicker" style={{ color: "#003399" }}>
                  Exact QFT Interference Spectrum P(y) for f(x) = {shorResult.a}^x mod {shorResult.n}
                </span>
                <span className="ciq-badge-locked">
                  Top Peak y* = {shorResult.topPeakY} / {shorResult.Q}
                </span>
              </div>

              <svg
                viewBox="0 0 640 160"
                className="mt-3 w-full"
                role="img"
                aria-label="Quantum Fourier Transform probability spectrum showing periodic interference peaks"
              >
                <rect x="0" y="0" width="640" height="160" rx="8" fill="#091326" />
                <line x1="36" y1="132" x2="624" y2="132" stroke="#2A4D8F" strokeWidth="1" />
                <line x1="36" y1="18" x2="36" y2="132" stroke="#2A4D8F" strokeWidth="1" />
                {shorResult.spectrum.map((pt) => {
                  const x = 38 + (pt.y / 255) * 584;
                  const h = (pt.prob / maxProb) * 108;
                  const isMajor = pt.prob > maxProb * 0.25;
                  return (
                    <line
                      key={pt.y}
                      x1={x}
                      y1={132}
                      x2={x}
                      y2={132 - h}
                      stroke={isMajor ? "#FFCC00" : "#4E83E3"}
                      strokeWidth={isMajor ? 2.4 : 1}
                    />
                  );
                })}
                <text x="40" y="148" fill="#DCE7FA" fontSize="10" fontFamily="monospace">
                  y = 0
                </text>
                <text x="305" y="148" fill="#DCE7FA" fontSize="10" fontFamily="monospace">
                  y = 128
                </text>
                <text x="580" y="148" fill="#DCE7FA" fontSize="10" fontFamily="monospace">
                  y = 255
                </text>
              </svg>

              <p className="ciq-note ciq-tabular" style={{ marginTop: 8, fontSize: "0.74rem" }}>
                <strong>Modular sequence a^x mod N (x = 0..15):</strong>{" "}
                {shorResult.seqPreview.join(", ")}
              </p>
            </div>

            {/* Factoring + Private Key Recovery Strip */}
            <div
              className="ciq-tabular"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(155px, 1fr))",
                gap: 10,
                marginTop: 12,
              }}
            >
              <div className="ciq-tile" style={{ padding: "0.75rem" }}>
                <div className="ciq-note" style={{ fontSize: "0.72rem" }}>Recovered Period r</div>
                <div style={{ fontWeight: 800, fontSize: "1rem", marginTop: 4 }}>
                  {shorResult.recoveredR ?? "Direct GCD"}
                </div>
              </div>
              <div className="ciq-tile" style={{ padding: "0.75rem" }}>
                <div className="ciq-note" style={{ fontSize: "0.72rem" }}>Prime Factors (p x q)</div>
                <div style={{ fontWeight: 800, fontSize: "1rem", marginTop: 4 }}>
                  {shorResult.factors ? `${shorResult.factors[0]} x ${shorResult.factors[1]}` : "Retry base a"}
                </div>
              </div>
              <div className="ciq-tile" style={{ padding: "0.75rem" }}>
                <div className="ciq-note" style={{ fontSize: "0.72rem" }}>Euler Totient phi(N)</div>
                <div style={{ fontWeight: 800, fontSize: "1rem", marginTop: 4 }}>
                  {shorResult.phi ?? "—"}
                </div>
              </div>
              <div className="ciq-tile" style={{ padding: "0.75rem" }}>
                <div className="ciq-note" style={{ fontSize: "0.72rem" }}>Recovered Private Key d</div>
                <div style={{ fontWeight: 800, fontSize: "1rem", marginTop: 4 }}>
                  {shorResult.dRecovered ?? "Choose e coprime to phi(N)"}
                </div>
              </div>
            </div>

            <div className="ciq-dual-notice" style={{ marginTop: 12 }}>
              <strong>Shor Outcome:</strong> {shorResult.statusMessage}
            </div>
          </div>
        )}

        {/* MODE 2: CLASSICAL CRYPTANALYSIS */}
        {mode === "CLASSICAL" && (
          <div className="ciq-reg-subbox" style={{ marginTop: 14 }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
              {(
                [
                  { id: "FERMAT", label: "A. Fermat Attack (Close Primes p ~ q)" },
                  { id: "POLLARD_RHO", label: "B. Pollard's Rho (Cycle-Finding)" },
                  { id: "WIENER", label: "C. Wiener Attack (Small Private d)" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={classicalMode === item.id ? "ciq-btn-primary" : "ciq-btn-outline"}
                  style={{ fontSize: "0.76rem" }}
                  onClick={() => setClassicalMode(item.id)}
                >
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            {classicalMode === "FERMAT" && (
              <div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "flex-end" }}>
                  <div>
                    <label htmlFor="ciq-fermat-n" className="ciq-label block text-xs font-bold">
                      Odd Composite N (try 100440259 or 1211809)
                    </label>
                    <input
                      id="ciq-fermat-n"
                      type="number"
                      className="ciq-input mt-1 ciq-tabular"
                      value={fermatN}
                      onChange={(e) => setFermatN(Number(e.target.value) || 100440259)}
                    />
                  </div>
                  <button
                    type="button"
                    className="ciq-btn-outline"
                    onClick={() => setFermatN(100440259)}
                  >
                    <span>Preset: 10007 x 10037</span>
                  </button>
                  <button
                    type="button"
                    className="ciq-btn-outline"
                    onClick={() => setFermatN(1211809)}
                  >
                    <span>Preset: 1009 x 1201</span>
                  </button>
                </div>
                <div className="ciq-dual-notice" style={{ marginTop: 12 }}>
                  <strong>Fermat Result:</strong> {fermatResult.note}
                </div>
              </div>
            )}

            {classicalMode === "POLLARD_RHO" && (
              <div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "flex-end" }}>
                  <div>
                    <label htmlFor="ciq-rho-n" className="ciq-label block text-xs font-bold">
                      Composite Integer N (up to 10^12 in browser)
                    </label>
                    <input
                      id="ciq-rho-n"
                      type="number"
                      className="ciq-input mt-1 ciq-tabular"
                      value={rhoN}
                      onChange={(e) => setRhoN(Number(e.target.value) || 104031017)}
                    />
                  </div>
                  <button
                    type="button"
                    className="ciq-btn-outline"
                    onClick={() => setRhoN(104031017)}
                  >
                    <span>Preset: 104,031,017</span>
                  </button>
                  <button
                    type="button"
                    className="ciq-btn-outline"
                    onClick={() => setRhoN(1615409)}
                  >
                    <span>Preset: 1,615,409</span>
                  </button>
                </div>
                <div className="ciq-dual-notice" style={{ marginTop: 12 }}>
                  <strong>Pollard&apos;s Rho Result:</strong> {rhoResult.note}
                </div>
              </div>
            )}

            {classicalMode === "WIENER" && (
              <div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                    gap: 10,
                  }}
                >
                  <div>
                    <label htmlFor="ciq-w-p" className="ciq-label block text-xs font-bold">Prime p</label>
                    <input
                      id="ciq-w-p"
                      type="number"
                      className="ciq-input mt-1 w-full ciq-tabular"
                      value={wienerP}
                      onChange={(e) => setWienerP(Number(e.target.value) || 239)}
                    />
                  </div>
                  <div>
                    <label htmlFor="ciq-w-q" className="ciq-label block text-xs font-bold">Prime q</label>
                    <input
                      id="ciq-w-q"
                      type="number"
                      className="ciq-input mt-1 w-full ciq-tabular"
                      value={wienerQ}
                      onChange={(e) => setWienerQ(Number(e.target.value) || 379)}
                    />
                  </div>
                  <div>
                    <label htmlFor="ciq-w-d" className="ciq-label block text-xs font-bold">Small Private d</label>
                    <input
                      id="ciq-w-d"
                      type="number"
                      className="ciq-input mt-1 w-full ciq-tabular"
                      value={wienerD}
                      onChange={(e) => setWienerD(Number(e.target.value) || 5)}
                    />
                  </div>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
                  <button
                    type="button"
                    className="ciq-btn-outline"
                    onClick={() => {
                      setWienerP(239);
                      setWienerQ(379);
                      setWienerD(5);
                    }}
                  >
                    <span>Weak Key: p=239, q=379, d=5</span>
                  </button>
                  <button
                    type="button"
                    className="ciq-btn-outline"
                    onClick={() => {
                      setWienerP(1009);
                      setWienerQ(1601);
                      setWienerD(11);
                    }}
                  >
                    <span>Weak Key: p=1009, q=1601, d=11</span>
                  </button>
                </div>
                <div className="ciq-dual-notice" style={{ marginTop: 12 }}>
                  <strong>Wiener Attack Result:</strong> {wienerResult.note}
                </div>
              </div>
            )}
          </div>
        )}

        {/* MODE 3: COMPLEXITY & CARBONIQ POST-QUANTUM DEFENSE */}
        {mode === "DEFENSE" && (
          <div className="ciq-reg-subbox" style={{ marginTop: 14 }}>
            <div className="ciq-kicker" style={{ color: "#003399" }}>
              Why CarbonIQ Upgrades Past Standalone RSA-2048
            </div>
            <div
              className="ciq-tabular"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 12,
                marginTop: 10,
              }}
            >
              <div className="ciq-tile" style={{ padding: "0.9rem" }}>
                <div className="ciq-kicker" style={{ color: "#991B1B" }}>Weak / Toy RSA</div>
                <p className="ciq-note" style={{ marginTop: 6 }}>
                  Broken classically in milliseconds by Fermat (close primes), Pollard&apos;s rho
                  (small factors), or Wiener (small private exponent d).
                </p>
              </div>
              <div className="ciq-tile" style={{ padding: "0.9rem" }}>
                <div className="ciq-kicker" style={{ color: "#003399" }}>Standard RSA-2048</div>
                <p className="ciq-note" style={{ marginTop: 6 }}>
                  Safe against classical GNFS today (largest public factor record is RSA-250 /
                  829-bit), but vulnerable to polynomial-time Shor&apos;s period-finding on future
                  fault-tolerant quantum computers.
                </p>
              </div>
              <div
                className="ciq-tile"
                style={{ padding: "0.9rem", borderWidth: 2, borderColor: "#003399" }}
              >
                <div className="ciq-kicker" style={{ color: "#003399" }}>
                  CarbonIQ Hybrid KEM-DEM
                </div>
                <p className="ciq-note" style={{ marginTop: 6 }}>
                  Combines Web Crypto <strong>RSA-2048 OAEP</strong> +{" "}
                  <strong>NIST FIPS 203 ML-KEM-768</strong> via ciphertext-bound HKDF-SHA-256 and
                  AES-256-GCM. Breaking RSA alone cannot open CarbonIQ envelopes because Module-LWE
                  lattices have no known period-finding shortcut.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Standalone Python Export Actions */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
          <button type="button" className="ciq-btn-primary" onClick={downloadPython}>
            <span>Download Standalone Python RSA/Shor Lab (.py)</span>
          </button>
          <button type="button" className="ciq-btn-outline" onClick={copyPython}>
            <span>{copiedPy ? "Copied Python Lab Script ✓" : "Copy Python Lab Script"}</span>
          </button>
        </div>
      
        {/* Bank of Ghana & Commercial Banks Pitching Brief */}
        <div
          id="ciq-bank-pitch-brief"
          className="ciq-reg-subbox"
          style={{ marginTop: 14 }}
        >
          <div className="ciq-kicker" style={{ color: "#003399" }}>
            Bank of Ghana &amp; Commercial Banks Pitching Points
          </div>
          <ul className="ciq-note" style={{ marginTop: 6, paddingLeft: 18, listStyleType: "disc" }}>
            <li>
              <strong>Zero-Custody &amp; Act 987 Boundary:</strong> CarbonIQ does not hold customer
              deposits or replace central clearing rails; it operates as a telemetry, MRV, and
              optimization layer alongside licensed banks and PSPs.
            </li>
            <li>
              <strong>Zero-PIN Hygiene &amp; Offline Vault:</strong> Never collects PINs, passwords, or
              OTPs; private keys stay offline in an encrypted vault outside client bundles and Git.
            </li>
            <li>
              <strong>Rail Disruptions vs. Crypto Integrity:</strong> App slowdowns, maintenance, or
              temporary limits are channel/operational events—not cryptographic breaks—while
              idempotent event keys and Dual-PQC (ML-KEM-768 + QCSD-3328 + HKDF-SHA-512 +
              AES-256-GCM) protect payloads.
            </li>
          </ul>
        </div>

      </div>
    </section>
  );
}