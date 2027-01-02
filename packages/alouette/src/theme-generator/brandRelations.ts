/* oxlint-disable import/extensions */
import type { BrandRelation } from "../core/AlouetteConfig.ts";
import { maxChroma } from "./createColorScale.ts";
import type { AccentName, PaletteSpec, PaletteSpecs } from "./paletteSpecs.ts";
import { defaultPaletteSpecs } from "./paletteSpecs.ts";

/** Degrees from `brand` on the OKLCH color wheel. */
const relationAngles: Record<BrandRelation, number> = {
  "brand-near": 55,
  "brand-far": -100,
  "brand-opposed": 180,
};

export const normalizeHue = (hue: number): number => ((hue % 360) + 360) % 360;

/** Under it, an accent reads as a gray: it has no hue to be told by. */
const grayIntensity = 0.3;

export const isGraySpec = ({ type, intensity = 1 }: PaletteSpec): boolean =>
  type === "grayscale" || intensity < grayIntensity;

// The ramp takes a share of what sRGB can render, which is far more around the
// violet blues (at the lightness of a solid ground) and the limes (at the one of
// a pale ground) than elsewhere: there, an accent would shout beside `brand`.
const balancedChroma = [
  { lightness: 0.48, chroma: 0.18 },
  { lightness: 0.9, chroma: 0.15 },
];

const balanceIntensity = (hue: number): number =>
  Math.min(
    1,
    ...balancedChroma.map(
      ({ lightness, chroma }) =>
        chroma / maxChroma({ lightness, hue, gamut: "srgb" }),
    ),
  );

/**
 * A softer `brand` does not soften its relations further: their solid grounds
 * would all be the same gray, and tell nothing apart.
 */
const minIntensity = 0.85;

const getRelationIntensity = (brand: PaletteSpec): number =>
  isGraySpec(brand)
    ? minIntensity
    : Math.max(minIntensity, brand.intensity ?? 1);

// From `hue` alone: neither the hue ramp of `brand` (`hueHi`, `hueLo`) nor its
// type is carried over.
const deriveSpec = (brand: PaletteSpec, angle: number): PaletteSpec => {
  const hue = normalizeHue(brand.hue + angle);
  return {
    // Never `brightAccent`, whose grounds are too light for a white text.
    type: "accent",
    hue,
    intensity: getRelationIntensity(brand) * balanceIntensity(hue),
  };
};

/** Whether a relation follows `brand`, rather than an override. */
export const isDerivedSpec = (
  specs: PaletteSpecs,
  relation: BrandRelation,
): boolean =>
  !isGraySpec(specs[relation]) &&
  specs[relation].hue ===
    normalizeHue(specs.brand.hue + relationAngles[relation]);

/**
 * The params of every accent: the overrides over the defaults, and the
 * relations derived from the resulting `brand`, unless they are overridden.
 */
export const resolvePaletteSpecs = (
  overrides: Partial<Record<AccentName, PaletteSpec>> = {},
): PaletteSpecs => {
  const specs = { ...defaultPaletteSpecs, ...overrides };
  const derive = (relation: BrandRelation): PaletteSpec =>
    overrides[relation] ?? deriveSpec(specs.brand, relationAngles[relation]);

  return {
    ...specs,
    "brand-near": derive("brand-near"),
    "brand-far": derive("brand-far"),
    "brand-opposed": derive("brand-opposed"),
  };
};
