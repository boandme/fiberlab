import type { Layer } from "./filtration";

export interface Media {
  key: string;
  name: string;
  description: string;
  layers: Layer[];
}

const um = 1e-6;
const mm = 1e-3;

/** Illustrative media. Values are typical magnitudes for teaching, not data sheets for specific products. */
export const MEDIA: Media[] = [
  { key: "furnace-coarse", name: "Coarse furnace media", description: "Thick, open synthetic fibres (~25 µm).", layers: [{ df: 25 * um, alpha: 0.05, L: 1.2 * mm }] },
  { key: "furnace-fine", name: "Fine furnace media", description: "Finer synthetic fibres (~5 µm), as in higher-rated pleated filters (uncharged).", layers: [{ df: 5 * um, alpha: 0.06, L: 0.6 * mm }] },
  { key: "glass-hepa", name: "Glass microfibre (HEPA-type)", description: "Sub-micron to micron glass fibres, dense, thin paper.", layers: [{ df: 1.2 * um, alpha: 0.06, L: 0.3 * mm }] },
  {
    key: "nano-on-spunbond",
    name: "Nanofibre on a spunbond scrim",
    description: "A thin electrospun layer (300 nm) on a coarse 20 µm support.",
    layers: [
      { df: 20 * um, alpha: 0.1, L: 0.3 * mm },
      { df: 0.3 * um, alpha: 0.05, L: 2 * um },
    ],
  },
];
