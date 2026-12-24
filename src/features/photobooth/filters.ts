import { FilterPresetId } from "./types";

export interface FilterPreset {
  id: FilterPresetId;
  label: string;
  tag: string;
  cssFilter: string;
  swatchHex: string;
}

export const FILTER_PRESETS: FilterPreset[] = [
  {
    id: "original",
    label: "Gốc",
    tag: "<original>",
    cssFilter: "contrast(1.04) brightness(1.02) saturate(1.04)",
    swatchHex: "#FAF8F5",
  },
  {
    id: "film-warm",
    label: "Film Warm",
    tag: "<film>",
    cssFilter: "contrast(1.06) brightness(1.05) saturate(1.12) sepia(0.16)",
    swatchHex: "#E8D5BC",
  },
  {
    id: "bw-classic",
    label: "B&W Classic",
    tag: "<mono>",
    cssFilter: "grayscale(1) contrast(1.16) brightness(1.03)",
    swatchHex: "#525252",
  },
  {
    id: "cool-winter",
    label: "Cool Winter",
    tag: "<frost>",
    cssFilter: "contrast(1.05) brightness(1.06) saturate(0.88) hue-rotate(-8deg)",
    swatchHex: "#CBDCE8",
  },
  {
    id: "vintage-red",
    label: "Vintage Red",
    tag: "<retro>",
    cssFilter: "contrast(1.12) brightness(1.01) saturate(1.18) sepia(0.22)",
    swatchHex: "#8B1E28",
  },
];

export function getFilterPreset(id: FilterPresetId): FilterPreset {
  return FILTER_PRESETS.find((f) => f.id === id) || FILTER_PRESETS[0];
}
