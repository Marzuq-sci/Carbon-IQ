"use client";

import React, { useMemo, useState } from "react";

type ResearchCategory =
  | "all"
  | "carboniq"
  | "montecarlo"
  | "quantum"
  | "atmosphere"
  | "policy";

interface ResearchResource {
  id: string;
  name: string;
  tagline: string;
  category: Exclude<ResearchCategory, "all">;
  badge: "CarbonIQ Open Science" | "Monte Carlo & MCMC" | "Quantum & QUBO" | "Atmospheric API" | "Primary Legal Text";
  stackMeta: string;
  useCase: string;
  url: string;
  accent: string;
  ctaLabel: string;
}

const RESEARCH_RESOURCES: ResearchResource[] = [
  {
    id: "carboniq-benchmarks",
    name: "CarbonIQ-EcoCycle Benchmarks",
    tagline:
      "Public GitHub benchmark repository containing synthetic dataset generators, starter_small/medium/large CSV suites, 25-seed exact ground-state reference files (GS_energies_*.txt), and solver code.",
    category: "carboniq",
    badge: "CarbonIQ Open Science",
    stackMeta: "GitHub - Python / CSV / Exact GS",
    useCase: "Reproducible QUBO, VNA & Monte Carlo peer-review benchmarking",
    url: "https://github.com/Marzuq-sci/carboniq-ecocycle-benchmarks",
    accent: "#a855f7",
    ctaLabel: "Open GitHub Repo",
  },
  {
    id: "carboniq-colab",
    name: "CarbonIQ Explorer (Google Colab)",
    tagline:
      "1-click cloud notebook (CarbonIQ_Explorer.ipynb) running directly on free T4 GPUs for large-scale Monte Carlo ensembles, PyTorch Variational Neural Annealing, and QUBO scaling sweeps.",
    category: "carboniq",
    badge: "CarbonIQ Open Science",
    stackMeta: "Google Colab - T4 GPU / Python",
    useCase: "Heavy stochastic runs beyond browser memory limits",
    url: "https://colab.research.google.com/github/Marzuq-sci/carboniq-ecocycle-benchmarks/blob/main/notebooks/CarbonIQ_Explorer.ipynb",
    accent: "#38bdf8",
    ctaLabel: "Launch in Colab",
  },
  {
    id: "zenodo-archive",
    name: "Zenodo Author Preprint Record",
    tagline:
      "Publicly minted DOI archive (10.5281/zenodo.24608640) for independent mathematical physics and spectral analysis manuscripts - kept strictly separate from operational CBAM compliance.",
    category: "carboniq",
    badge: "CarbonIQ Open Science",
    stackMeta: "Zenodo - DOI 10.5281/zenodo.24608640",
    useCase: "Independent theoretical archive & citation metadata",
    url: "https://zenodo.org/records/24608640",
    accent: "#ec4899",
    ctaLabel: "View Zenodo Record",
  },
  {
    id: "pymc",
    name: "PyMC",
    tagline:
      "Probabilistic programming library in Python for building Bayesian hierarchical models and running gradient-based NUTS / Hamiltonian Monte Carlo with full posterior convergence diagnostics.",
    category: "montecarlo",
    badge: "Monte Carlo & MCMC",
    stackMeta: "Python - NUTS / HMC / Bayesian",
    useCase: "Coastal PM2.5 humidity calibration & MRV uncertainty propagation",
    url: "https://www.pymc.io/",
    accent: "#22d3ee",
    ctaLabel: "Visit PyMC",
  },
  {
    id: "numpyro",
    name: "NumPyro (JAX)",
    tagline:
      "Lightweight probabilistic programming library powered by JAX for automatic differentiation and JIT compilation to CPU, GPU, and TPU - built for high-throughput parallel MCMC chains.",
    category: "montecarlo",
    badge: "Monte Carlo & MCMC",
    stackMeta: "Python / JAX - GPU & TPU MCMC",
    useCase: "Million-draw stochastic fleet & carbon-price risk simulations",
    url: "https://num.pyro.ai/",
    accent: "#6366f1",
    ctaLabel: "Visit NumPyro Docs",
  },
  {
    id: "scipy",
    name: "SciPy",
    tagline:
      "Foundational scientific computing toolkit providing Quasi-Monte Carlo Sobol/Halton sequences (scipy.stats.qmc), sparse eigensolvers, ODE integration, and numerical optimization.",
    category: "montecarlo",
    badge: "Monte Carlo & MCMC",
    stackMeta: "Python - QMC / Sparse / Optimize",
    useCase: "Variance-reduced Quasi-Monte Carlo & exact Krylov baselines",
    url: "https://scipy.org/",
    accent: "#0ea5e9",
    ctaLabel: "Visit SciPy",
  },
  {
    id: "fqkit",
    name: "FQkit",
    tagline:
      "Minimal pure-Python quantum circuit and statevector simulator built on NumPy with zero vendor lock-in by default and optional hardware extras for IBM Quantum and Amazon Braket.",
    category: "quantum",
    badge: "Quantum & QUBO",
    stackMeta: "PyPI - pip install fqkit",
    useCase: "Lightweight local verification of exported 8-qubit Accra QAOA circuits",
    url: "https://pypi.org/project/fqkit/",
    accent: "#c084fc",
    ctaLabel: "View on PyPI",
  },
  {
    id: "qiskit",
    name: "IBM Quantum / Qiskit",
    tagline:
      "Open-source quantum software development kit for circuit transpilation, noise-aware simulation, and executing exported OpenQASM 3.0 QAOA workloads on real superconducting QPUs.",
    category: "quantum",
    badge: "Quantum & QUBO",
    stackMeta: "Python - OpenQASM 3.0 / QPU",
    useCase: "Running CarbonIQ .qasm exports on Aer simulators or IBM QPUs",
    url: "https://www.ibm.com/quantum/qiskit",
    accent: "#8b5cf6",
    ctaLabel: "Visit Qiskit",
  },
  {
    id: "dwave-ocean",
    name: "D-Wave Ocean SDK",
    tagline:
      "Open-source Python SDK for Binary Quadratic Models (BQM), Ising formulations, tabu/simulated annealing samplers, and hybrid quantum-classical decomposition for large QUBO matrices.",
    category: "quantum",
    badge: "Quantum & QUBO",
    stackMeta: "Python - BQM / QUBO / Hybrid",
    useCase: "Importing CarbonIQ 30-qubit VPP & district-scale BQM JSON exports",
    url: "https://docs.dwavequantum.com/en/latest/ocean/packages.html",
    accent: "#f43f5e",
    ctaLabel: "Ocean SDK Docs",
  },
  {
    id: "open-meteo",
    name: "Open-Meteo",
    tagline:
      "Open-source weather forecast and ERA5 historical reanalysis API (1940 to present) aggregating 30+ global models (ECMWF IFS, NOAA GFS, DWD ICON) under CC BY 4.0 with no API key required.",
    category: "atmosphere",
    badge: "Atmospheric API",
    stackMeta: "JSON / CSV API - CC BY 4.0",
    useCase: "Multi-model meteorological boundary conditions & RH drift backtesting",
    url: "https://open-meteo.com/",
    accent: "#38bdf8",
    ctaLabel: "Open-Meteo API",
  },
  {
    id: "copernicus-cams",
    name: "Copernicus CAMS",
    tagline:
      "European Union Earth Observation service providing global CO2 and CH4 flux monitoring, wildfire and dust aerosol forecasts, solar radiation, and ECMWF AIFS-COMPO atmospheric datasets.",
    category: "atmosphere",
    badge: "Atmospheric API",
    stackMeta: "ECMWF / EU Space - Global Fluxes",
    useCase: "Validating urban PM2.5 plumes & greenhouse gas forcing baselines",
    url: "https://atmosphere.copernicus.eu/",
    accent: "#2563eb",
    ctaLabel: "Visit CAMS",
  },
  {
    id: "openaq",
    name: "OpenAQ",
    tagline:
      "Nonprofit open-access platform aggregating and harmonizing ground-level air-quality measurements from reference and community monitors worldwide via a unified REST API.",
    category: "atmosphere",
    badge: "Atmospheric API",
    stackMeta: "Global Ground Stations - REST API",
    useCase: "Cross-checking Accra & global PM2.5 / NO2 sensor baselines",
    url: "https://openaq.org/",
    accent: "#14b8a6",
    ctaLabel: "Visit OpenAQ",
  },
  {
    id: "climate-us",
    name: "Climate.us",
    tagline:
      "Macro climate indicators portal tracking surface temperature anomalies, atmospheric CO2, ocean heat, ENSO dynamics, and reusable climate snapshots for research framing.",
    category: "atmosphere",
    badge: "Atmospheric API",
    stackMeta: "Global Indicators - Macro Trends",
    useCase: "Macro radiative-forcing & temperature-anomaly context",
    url: "https://www.climate.us/",
    accent: "#06b6d4",
    ctaLabel: "Visit Climate.us",
  },
  {
    id: "eu-cbam-law",
    name: "EU CBAM Regulation (2023/956)",
    tagline:
      "Official EUR-Lex legal text establishing the European Union Carbon Border Adjustment Mechanism - governing embedded-emissions reporting and verifier boundaries for iron, steel, and aluminium.",
    category: "policy",
    badge: "Primary Legal Text",
    stackMeta: "EUR-Lex - OJ L 130 (2023)",
    useCase: "Primary statutory citation for CBAM scope & verifier methodology",
    url: "https://eur-lex.europa.eu/eli/reg/2023/956/oj",
    accent: "#f59e0b",
    ctaLabel: "Read EUR-Lex Text",
  },
  {
    id: "eu-espr-law",
    name: "EU ESPR & DPP (2024/1781)",
    tagline:
      "Official EUR-Lex Ecodesign for Sustainable Products Regulation laying out the legal framework for Digital Product Passports (DPP) and circular material traceability.",
    category: "policy",
    badge: "Primary Legal Text",
    stackMeta: "EUR-Lex - Regulation 2024/1781",
    useCase: "Digital Product Passport schema alignment for secondary materials",
    url: "https://eur-lex.europa.eu/eli/reg/2024/1781/oj",
    accent: "#fb923c",
    ctaLabel: "Read EUR-Lex Text",
  },
];

const RESEARCH_TABS: { id: ResearchCategory; label: string }[] = [
  { id: "all", label: `All Research Tools (${RESEARCH_RESOURCES.length})` },
  { id: "carboniq", label: "CarbonIQ Benchmarks" },
  { id: "montecarlo", label: "Monte Carlo & MCMC" },
  { id: "quantum", label: "Quantum & QUBO" },
  { id: "atmosphere", label: "Atmospheric APIs" },
  { id: "policy", label: "EU Regulatory Texts" },
];

export default function ResearchEcosystemHub() {
  const [filter, setFilter] = useState<ResearchCategory>("all");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RESEARCH_RESOURCES.filter((item) => {
      const catOk = filter === "all" || item.category === filter;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.stackMeta.toLowerCase().includes(q) ||
        item.useCase.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  return (
    <section
      id="ciq-research-ecosystem-hub"
      className="ciq-res-hub"
      aria-labelledby="ciq-res-hub-heading"
    >
      {/* Dedicated Researcher Spotlight Banner */}
      <div className="ciq-res-spotlight">
        <div className="ciq-eco-spotlight-copy">
          <div className="ciq-eco-pill-row">
            <span className="ciq-res-pill ciq-res-pill-live">
              Separate Researcher Ecosystem - Compute &amp; Open Data
            </span>
            <span className="ciq-eco-pill">
              Monte Carlo - QUBO - Atmospheric APIs
            </span>
          </div>
          <h2 id="ciq-res-hub-heading" className="ciq-eco-title">
            Research, Monte Carlo &amp; Scientific Compute Ecosystem
          </h2>
          <p className="ciq-eco-subtitle">
            Dedicated exclusively to climate modelers, physicists, and operations
            researchers - kept cleanly separate from the civic EcoCycle directory on
            Home. Launch our reproducible <strong>GitHub Benchmarks</strong> or{" "}
            <strong>Google Colab T4 Notebook</strong>, or bridge exported datasets
            and circuits into <strong>PyMC</strong>, <strong>NumPyro</strong>,{" "}
            <strong>SciPy</strong>, <strong>FQkit</strong>, <strong>Qiskit</strong>,{" "}
            <strong>D-Wave Ocean</strong>, <strong>Open-Meteo</strong>, and{" "}
            <strong>Copernicus CAMS</strong>.
          </p>
        </div>

        <div className="ciq-eco-spotlight-actions">
          <a
            href="https://colab.research.google.com/github/Marzuq-sci/carboniq-ecocycle-benchmarks/blob/main/notebooks/CarbonIQ_Explorer.ipynb"
            target="_blank"
            rel="noopener noreferrer"
            className="ciq-res-cta-primary"
          >
            <span>Open Colab GPU Notebook</span>
            <span aria-hidden="true">{"->"}</span>
          </a>
          <div className="ciq-eco-quick-links">
            <a
              href="https://github.com/Marzuq-sci/carboniq-ecocycle-benchmarks"
              target="_blank"
              rel="noopener noreferrer"
              className="ciq-eco-cta-secondary"
            >
              Benchmarks Repo {"->"}
            </a>
            <a
              href="#view=home"
              className="ciq-eco-cta-secondary"
              title="Switch to the Civic & EcoCycle Ecosystem on Home"
            >
              Civic / EcoCycle Hub {"->"}
            </a>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 14, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}><span style={{ fontSize: 12.5, color: "var(--apple-ink-2)" }}>15 external compute libraries, atmospheric APIs &amp; legal texts</span><button type="button" onClick={() => setExpanded((v) => !v)} className="ciq-eco-cta-secondary">{expanded ? "Hide External Tools" : "Browse External Tools (15)"}</button></div>
{expanded && (<>
{/* Filter Pills + Live Search */}
      <div className="ciq-eco-toolbar">
        <div
          className="ciq-eco-filter-row"
          role="tablist"
          aria-label="Filter scientific research ecosystem"
        >
          {RESEARCH_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              data-active={filter === tab.id ? "true" : "false"}
              onClick={() => setFilter(tab.id)}
              className="ciq-res-filter-btn"
            >
              {tab.label}
            </button>
          ))}
        </div>

        <label className="ciq-eco-search-wrap">
          <span className="sr-only">Filter research ecosystem</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tools (e.g. Monte Carlo, JAX, QASM, ERA5)..."
            className="ciq-eco-search-input"
          />
        </label>
      </div>

      {/* Cards Grid */}
      {visible.length === 0 ? (
        <div className="ciq-eco-empty">
          No research resources match &ldquo;{query}&rdquo;.{" "}
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFilter("all");
            }}
            className="ciq-eco-reset-btn"
          >
            Show all {RESEARCH_RESOURCES.length} tools
          </button>
        </div>
      ) : (
        <div className="ciq-eco-grid">
          {visible.map((item) => (
            <article
              key={item.id}
              className="ciq-eco-card ciq-res-card"
              style={{ borderTopColor: item.accent }}
            >
              <div className="ciq-eco-card-head">
                <h3 className="ciq-eco-card-title">{item.name}</h3>
                <span
                  className={
                    item.category === "carboniq"
                      ? "ciq-eco-badge ciq-res-badge-own"
                      : "ciq-eco-badge"
                  }
                >
                  {item.badge}
                </span>
              </div>

              <div className="ciq-eco-card-meta">{item.stackMeta}</div>
              <p className="ciq-eco-card-desc">{item.tagline}</p>

              <div className="ciq-eco-card-foot">
                <span className="ciq-eco-impact">{item.useCase}</span>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ciq-eco-link-btn"
                >
                  {item.ctaLabel} {"&rarr;"}
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      </>)}
      <p className="ciq-eco-footnote">
        <strong>Separation of concerns:</strong> Browser solvers in CarbonIQ run
        100% offline in TypeScript (exact 8-qubit statevectors, simulated annealing,
        VNA, and Monte Carlo). External libraries above (PyMC, NumPyro, SciPy,
        FQkit, Qiskit, D-Wave Ocean) and open data APIs extend exported CSV, BQM
        JSON, and OpenQASM 3.0 artifacts into full Python/GPU/QPU workflows.
      </p>
    </section>
  );
}
