// Palette definitions: the single place declaring each accent — its hue
// parameters (turned into OKLCH color scales by `createColorScale`) and its
// traits (consumed by `tokenScaleMap.ts` when a token's step depends on the
// accent). Apps override these via `generateTheme(overrides)` to re-color the
// same accents while staying on alouette's OKLCH ramp.

import type { Accent, BrandRelation } from "../core/AlouetteConfig.ts";

export type AccentName = Accent | "grayscale";

/** The accents with a hue of their own; the others derive from `brand`. */
export type BaseAccentName = Exclude<AccentName, BrandRelation>;

export type PaletteSpecs = Record<AccentName, PaletteSpec>;

export interface PaletteSpec {
  type: "accent" | "brightAccent" | "grayscale";
  hue: number;
  // Optional hue ramp keyed on perceptual lightness: `hueHi` applies at the
  // lightest end, `hueLo` at the darkest. Both default to `hue` (no ramp).
  hueHi?: number;
  hueLo?: number;
  // Uniform multiplier on the relative chroma curve (grayscale = 0).
  intensity?: number;
}

// Insertion order is the order palettes are emitted into the generated scales.
export const defaultPaletteSpecs: Record<BaseAccentName, PaletteSpec> = {
  grayscale: { type: "grayscale", hue: 0, intensity: 0 },
  brand: { type: "accent", hue: 225 },
  // Slightly pinker tints (hueHi 20): a pale red reads as salmon otherwise.
  danger: { type: "accent", hue: 27, hueHi: 20 },
  info: { type: "accent", hue: 233 },
  success: { type: "accent", hue: 145 },
  // Amber ramp: cream tints at the light end, bronze shadows — the classic
  // warning gold rather than lemon yellow.
  warning: { type: "brightAccent", hue: 85, hueHi: 95, hueLo: 75 },
};
