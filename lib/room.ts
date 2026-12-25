/** Room size in the units people know: floor area and ceiling height, in feet or metres. The model works in m³. */
export type Unit = "ft" | "m";
export const FT3_PER_M3 = 35.3147;
export const FT_PER_M = 3.28084;

export function toVolumeM3(area: number, ceiling: number, unit: Unit) {
  const v = area * ceiling;
  return unit === "ft" ? v / FT3_PER_M3 : v;
}

export function toArea(volumeM3: number, ceiling: number, unit: Unit) {
  if (!(ceiling > 0)) return 0;
  return unit === "ft" ? (volumeM3 * FT3_PER_M3) / ceiling : volumeM3 / ceiling;
}

/** Convert a ceiling height between units. */
export const convertCeiling = (h: number, from: Unit, to: Unit) => (from === to ? h : to === "m" ? h / FT_PER_M : h * FT_PER_M);

/** Example rooms (illustrative sizes, not survey data), in feet. */
export const ROOM_PRESETS = [
  { key: "bed", label: "Bedroom, 12 × 12 ft", areaFt2: 144, ceilingFt: 8 },
  { key: "living", label: "Living room, 16 × 20 ft", areaFt2: 320, ceilingFt: 8 },
  { key: "class", label: "Classroom, 30 × 30 ft", areaFt2: 900, ceilingFt: 9 },
] as const;

/** Parts for the build sheet. Filters are 20 × 20 inch, as in the model. */
export function buildParts(filters: number) {
  const parts = [
    `${filters} × pleated furnace filter, 20 × 20 × 1 inch (MERV 13 is the rating tested by Holder et al.)`,
    "1 × 20-inch box fan, run on its highest setting",
    "Duct tape or packing tape",
  ];
  if (filters > 1) parts.push("1 × piece of cardboard about 20 × 20 inch for the base");
  return parts;
}

/** A preset's label in the chosen units, e.g. "Bedroom, 12 × 12 ft" or "Bedroom, 3.7 × 3.7 m". */
export function presetLabel(p: { label: string }, unit: Unit) {
  if (unit === "ft") return p.label;
  return p.label.replace(/(\d+) × (\d+) ft/, (_, a, b) => `${(+a / FT_PER_M).toFixed(1)} × ${(+b / FT_PER_M).toFixed(1)} m`);
}
