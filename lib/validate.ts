import type { Layer } from "./filtration";
import type { Fan, Rig } from "./system";
import { BOX_FAN, RIGS, CFM } from "./system";

const num = (v: unknown, lo: number, hi: number, d: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);

/** Layers arrive in friendly units: df in um, L in mm. */
export function parseLayers(v: unknown): Layer[] | string {
  if (!Array.isArray(v) || v.length < 1 || v.length > 3) return "Send 1 to 3 layers.";
  return v.map((r: Record<string, unknown>) => ({
    df: num(r?.dfUm, 0.05, 100, 5) * 1e-6,
    alpha: num(r?.alpha, 0.005, 0.4, 0.06),
    L: num(r?.Lmm, 0.0005, 20, 0.6) * 1e-3,
  }));
}
export function parseFan(v: unknown): Fan {
  const r = (v ?? {}) as Record<string, unknown>;
  return { p0: num(r.p0, 5, 500, BOX_FAN.p0), qMax: num(r.qMaxCfm, 100, 5000, BOX_FAN.qMax / CFM) * CFM };
}
export function parseRig(v: unknown): Rig {
  const r = (v ?? {}) as Record<string, unknown>;
  return {
    filters: Math.round(num(r.filters, 1, 6, 1)),
    faceArea: num(r.faceAreaM2, 0.05, 2, RIGS.single.faceArea),
    pleatFactor: num(r.pleatFactor, 1, 20, RIGS.single.pleatFactor),
    housingK: num(r.housingK, 0, 1e6, 0),
  };
}
export const parseNum = num;
