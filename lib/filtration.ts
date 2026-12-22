/**
 * Classical single-fibre filtration theory for clean fibrous media (mechanical capture only; no electret charge).
 * Equations as compiled by Przekop (Chem Process Eng 2017) and, for slip and diffusion, Zhang et al. (PMC6027286).
 * SI units throughout.
 */
export const AIR = { mu: 1.81e-5, lambda: 0.066e-6, T: 293.15 };
const KB = 1.380649e-23;

export interface Layer {
  /** fibre diameter, m */
  df: number;
  /** solidity (packing density), 0..1 */
  alpha: number;
  /** thickness, m */
  L: number;
}

/** Cunningham slip correction; Kn = 2 lambda / dp. */
export function cunningham(dp: number): number {
  const kn = (2 * AIR.lambda) / dp;
  return 1 + kn * (1.207 + 0.44 * Math.exp(-0.78 / kn));
}

/** Stokes-Einstein particle diffusion coefficient, m2/s. */
export function diffusivity(dp: number): number {
  return (KB * AIR.T * cunningham(dp)) / (3 * Math.PI * AIR.mu * dp);
}

/** Kuwabara hydrodynamic factor. */
export function kuwabara(alpha: number): number {
  return -Math.log(alpha) / 2 - 0.75 + alpha - (alpha * alpha) / 4;
}

export interface Mechanisms {
  diffusion: number;
  interception: number;
  impaction: number;
  interaction: number;
  total: number;
}

/** Single-fibre efficiency by mechanism for particle diameter dp (m), face velocity U (m/s), particle density rho (kg/m3). */
export function singleFibre(layer: Layer, dp: number, U: number, rho = 1000): Mechanisms {
  const { df, alpha } = layer;
  const Ku = kuwabara(alpha);
  const Pe = (df * U) / diffusivity(dp);
  const R = dp / df;
  const diffusion = 2.9 * Math.pow(Ku, -1 / 3) * Math.pow(Pe, -2 / 3) + 0.62 / Pe;
  const interception = ((1 - alpha) / Ku) * ((R * R) / (1 + R));
  const interaction = (1.24 * Math.pow(R, 2 / 3)) / Math.sqrt(Ku * Pe);
  const Stk = (rho * dp * dp * cunningham(dp) * U) / (18 * AIR.mu * df);
  const J = R < 0.4 ? (29.6 - 28 * Math.pow(alpha, 0.62)) * R * R - 27.5 * Math.pow(R, 2.8) : 2.0;
  const impaction = Math.max(0, (Stk * J) / (2 * Ku * Ku));
  const det = Math.min(1 + R, interception + impaction); // E_R + E_I may not exceed R + 1
  const sto = diffusion + interaction;
  const total = 1 - (1 - Math.min(1, det)) * (1 - Math.min(1, sto));
  return { diffusion, interception, impaction, interaction, total };
}

/** Penetration through one layer: P = exp(-4 alpha E L / (pi df (1 - alpha))). */
export function penetration(layer: Layer, dp: number, U: number, rho = 1000): number {
  const E = singleFibre(layer, dp, U, rho).total;
  return Math.exp((-4 * layer.alpha * E * layer.L) / (Math.PI * layer.df * (1 - layer.alpha)));
}

/** Pressure drop of one layer from the Kuwabara cell model: dp = 16 mu alpha U L / (Ku df^2), Pa. */
export function pressureDrop(layer: Layer, U: number): number {
  return (16 * AIR.mu * layer.alpha * U * layer.L) / (kuwabara(layer.alpha) * layer.df * layer.df);
}

/** Layers in series: penetrations multiply, pressure drops add. */
export function mediaPenetration(layers: Layer[], dp: number, U: number, rho = 1000): number {
  return layers.reduce((p, l) => p * penetration(l, dp, U, rho), 1);
}
export function mediaPressureDrop(layers: Layer[], U: number): number {
  return layers.reduce((s, l) => s + pressureDrop(l, U), 0);
}

/** Log-spaced particle diameters from 10 nm to 10 um. */
export function sizes(n = 81): number[] {
  return Array.from({ length: n }, (_, i) => 1e-8 * Math.pow(1000, i / (n - 1)));
}

export function curve(layers: Layer[], U: number, rho = 1000) {
  const dps = sizes();
  const pts = dps.map((dp) => ({ dp, eff: 1 - mediaPenetration(layers, dp, U, rho) }));
  let mpps = pts[0];
  for (const p of pts) if (p.eff < mpps.eff) mpps = p;
  const dP = mediaPressureDrop(layers, U);
  const pM = 1 - mpps.eff;
  return { pts, mpps, pressureDrop: dP, qualityFactor: dP > 0 ? -Math.log(Math.max(pM, 1e-300)) / dP : 0 };
}

/** Mean efficiency over a size range (log-uniform weighting), e.g. 0.3-1 um. */
export function bandEfficiency(layers: Layer[], U: number, lo: number, hi: number, rho = 1000, n = 25): number {
  let s = 0;
  for (let i = 0; i < n; i++) {
    const dp = lo * Math.pow(hi / lo, (i + 0.5) / n);
    s += 1 - mediaPenetration(layers, dp, U, rho);
  }
  return s / n;
}
