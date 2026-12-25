import { bandEfficiency, mediaPressureDrop, type Layer } from "./filtration";

export interface Fan {
  /** shut-off pressure, Pa */
  p0: number;
  /** free-air flow, m3/s */
  qMax: number;
}

export interface Rig {
  /** number of filters in parallel (1 = filter taped to a box fan; 4 = Corsi-Rosenthal cube) */
  filters: number;
  /** face area of one filter, m2 */
  faceArea: number;
  /** pleated media area / face area */
  pleatFactor: number;
  /** extra flow resistance of the housing, Pa per (m3/s)^2 */
  housingK: number;
}

export const CFM = 0.000471947; // m3/s per ft3/min
export const INCH = 0.0254;

/**
 * Illustrative box-fan curve on its highest setting (quadratic): 40 Pa shut-off pressure, 2000 CFM free air.
 * An assumption for teaching, not a measured fan curve; editable in the app.
 */
export const BOX_FAN: Fan = { p0: 40, qMax: 2000 * CFM };

export const RIGS: Record<string, Rig & { name: string }> = {
  single: { name: "One filter on a box fan", filters: 1, faceArea: 20 * INCH * 20 * INCH, pleatFactor: 5, housingK: 0 },
  cr: { name: "Corsi–Rosenthal box (4 filters)", filters: 4, faceArea: 20 * INCH * 20 * INCH, pleatFactor: 5, housingK: 0 },
};

/** Fan pressure at flow q. */
export const fanPressure = (fan: Fan, q: number) => fan.p0 * (1 - (q / fan.qMax) ** 2);

/** Media resistance is linear in velocity: dp = k q with k from the media model. */
export function rigResistance(layers: Layer[], rig: Rig) {
  const area = rig.filters * rig.faceArea * rig.pleatFactor;
  const k = mediaPressureDrop(layers, 1) / area; // Pa per (m3/s)
  return { area, k };
}

/** Operating point: fan pressure = k q + housingK q^2. */
export function operatingPoint(layers: Layer[], rig: Rig, fan: Fan) {
  const { area, k } = rigResistance(layers, rig);
  const a = fan.p0 / fan.qMax ** 2 + rig.housingK;
  const q = (-k + Math.sqrt(k * k + 4 * a * fan.p0)) / (2 * a);
  return { q, dp: k * q + rig.housingK * q * q, faceVelocity: q / area, mediaArea: area };
}

export const BANDS = [
  { key: "pm03", label: "0.1–0.3 µm", lo: 0.1e-6, hi: 0.3e-6 },
  { key: "pm1", label: "0.3–1 µm", lo: 0.3e-6, hi: 1e-6 },
  { key: "pm3", label: "1–3 µm", lo: 1e-6, hi: 3e-6 },
] as const;

export function cadr(layers: Layer[], rig: Rig, fan: Fan) {
  const op = operatingPoint(layers, rig, fan);
  const bands = BANDS.map((b) => {
    const eff = bandEfficiency(layers, op.faceVelocity, b.lo, b.hi);
    return { ...b, efficiency: eff, cadr: op.q * eff };
  });
  return { ...op, bands };
}

/**
 * Steady-state indoor/outdoor ratio for outdoor smoke entering by infiltration (rate a, 1/h, penetration 1),
 * removed by deposition (k, 1/h) and the cleaner (CADR/V): C_in/C_out = a / (a + k + CADR/V).
 */
export function indoorRatio(cadrM3s: number, volumeM3: number, ach = 0.5, deposition = 0.2) {
  const clean = (cadrM3s * 3600) / volumeM3;
  return { ratio: ach / (ach + deposition + clean), cleanAch: clean };
}

/**
 * Minutes for indoor smoke to fall `frac` of the way from its no-cleaner level to its new steady level once the
 * cleaner is switched on in a closed room: the same mass balance, C(t) = C_ss + (C_0 - C_ss) e^(-t/tau),
 * tau = 1 / (a + k + CADR/V) hours.
 */
export function settleMinutes(cleanAch: number, ach = 0.5, deposition = 0.2, frac = 0.9) {
  const tauH = 1 / (ach + deposition + cleanAch);
  return -Math.log(1 - frac) * tauH * 60;
}
