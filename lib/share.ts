/** A design in the address bar, so a builder can send the exact room and build to someone else. */
export interface SharedDesign {
  room: number;
  unit: "ft" | "m";
  ceiling: number;
  filters: number;
  pleat: number;
  p0: number;
  qMax: number;
  inf: number;
  media: string;
}

export const DEFAULT_DESIGN: SharedDesign = { room: 40, unit: "ft", ceiling: 8, filters: 4, pleat: 5, p0: 40, qMax: 2000, inf: 0.5, media: "furnace-fine" };

const RANGES: Record<Exclude<keyof SharedDesign, "unit" | "media">, [number, number]> = {
  room: [5, 2000], ceiling: [1, 40], filters: [1, 4], pleat: [1, 12], p0: [10, 150], qMax: [500, 3000], inf: [0.1, 2],
};

export function toQuery(d: SharedDesign): string {
  const q = new URLSearchParams();
  (Object.keys(d) as (keyof SharedDesign)[]).forEach((k) => q.set(k, String(d[k])));
  return q.toString();
}

/** Reads a design from a query string; anything missing, malformed or out of range falls back to the default. */
export function fromQuery(search: URLSearchParams, mediaKeys: string[]): SharedDesign {
  const d = { ...DEFAULT_DESIGN };
  for (const k of Object.keys(RANGES) as (keyof typeof RANGES)[]) {
    const v = Number(search.get(k));
    const [lo, hi] = RANGES[k];
    if (search.has(k) && Number.isFinite(v) && v >= lo && v <= hi) d[k] = v;
  }
  d.filters = d.filters >= 3 ? 4 : 1;
  const u = search.get("unit");
  if (u === "m" || u === "ft") d.unit = u;
  const m = search.get("media");
  if (m && mediaKeys.includes(m)) d.media = m;
  return d;
}
