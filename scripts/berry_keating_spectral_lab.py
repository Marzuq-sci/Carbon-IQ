#!/usr/bin/env python3
"""
CarbonIQ / Riemann Hypothesis Spectral Physics Lab
Investigates the Berry-Keating dilation operator H_BK = -i(x d/dx + 1/2),
the finite-interval Gauss-Ostrogradsky boundary defect D_[a,b](beta) = -i(b^(2*beta-1) - a^(2*beta-1)),
boundary-condition sensitivity on discretized grids, and GUE pair correlation statistics.
"""

import argparse
import math
import numpy as np


def boundary_defect(a: float, b: float, beta: float) -> complex:
    if not (0.0 < a < b):
        raise ValueError("Require 0 < a < b for compact interval [a, b] in (0, infinity).")
    return -1j * ((b ** (2.0 * beta - 1.0)) - (a ** (2.0 * beta - 1.0)))


def discretized_dilation_spectrum(grid_points: int = 256, x_min: float = 0.25, x_max: float = 6.25, phase_theta: float = 0.0):
    """
    Constructs a log-uniform grid y = ln(x) so x d/dx = d/dy, making the symmetric dilation
    operator -i(d/dy + 0) hermitian up to boundary phase coupling exp(i * phase_theta).
    Note: This is a controlled numerical discretization diagnostic (not a Hilbert-Polya proof).
    """
    y_grid = np.linspace(math.log(x_min), math.log(x_max), grid_points)
    dy = y_grid[1] - y_grid[0]

    # Central first-derivative matrix on interior points with periodic/phase boundary condition
    deriv = np.zeros((grid_points, grid_points), dtype=np.complex128)
    for i in range(grid_points):
        ip = (i + 1) % grid_points
        im = (i - 1) % grid_points
        w_p = cmath_phase(phase_theta) if (i == grid_points - 1) else 1.0
        w_m = np.conj(cmath_phase(phase_theta)) if (i == 0) else 1.0
        deriv[i, ip] += w_p / (2.0 * dy)
        deriv[i, im] -= w_m / (2.0 * dy)

    h_dil = -1j * deriv
    evals = np.linalg.eigvalsh(h_dil)
    return np.sort(evals)


def cmath_phase(theta: float) -> complex:
    return complex(math.cos(theta), math.sin(theta))


def gue_pair_correlation(r: np.ndarray) -> np.ndarray:
    safe_r = np.where(np.abs(r) < 1e-9, 1e-9, np.pi * r)
    return 1.0 - (np.sin(safe_r) / safe_r) ** 2


def main():
    parser = argparse.ArgumentParser(description="Berry-Keating & Rindler Spectral Physics Diagnostic")
    parser.add_argument("--grid", type=int, default=256, help="Number of log-grid discretization points")
    parser.add_argument("--beta", type=float, default=0.5, help="Real part beta = Re(rho)")
    parser.add_argument("--theta", type=float, default=0.0, help="Boundary phase angle theta in radians")
    args = parser.parse_args()

    print("=== 1. Finite-Interval Berry-Keating Boundary Defect D_[a,b](beta) ===")
    for interval in [(1.0, 2.0), (1.0, 4.0), (0.5, 3.0)]:
        defect = boundary_defect(interval[0], interval[1], args.beta)
        print(f"  Interval [{interval[0]}, {interval[1]}], beta={args.beta:.3f} -> |D| = {abs(defect):.6f} (vanishes iff beta=0.5)")

    print("\n=== 2. Discretized Dilation Eigenvalues & Boundary Phase Sensitivity ===")
    evals = discretized_dilation_spectrum(grid_points=args.grid, phase_theta=args.theta)
    spacings = np.diff(evals)
    mean_sp = float(np.mean(spacings)) if len(spacings) > 0 else 1.0
    unfolded_s = spacings / max(1e-12, mean_sp)
    sample_r = np.array([0.25, 0.5, 1.0, 1.5, 2.0])
    gue_vals = gue_pair_correlation(sample_r)

    print(f"  Grid points: {args.grid}, theta={args.theta:.3f} rad, eigenvalue range: [{evals[0]:.3f}, {evals[-1]:.3f}]")
    print(f"  Mean spacing: {mean_sp:.4f}, unfolded spacing std: {float(np.std(unfolded_s)):.4f}")
    print("  GUE R2(r) reference at r =", sample_r.tolist(), "->", [round(float(x), 4) for x in gue_vals])


if __name__ == "__main__":
    main()