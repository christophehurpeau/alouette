/* oxlint-disable import/extensions */
// The marks: one fill per accent and per mode, for a small shape without text
// (a dot, a bar, a part of a total). No step of a scale is one: a mark has to
// clear 3:1 on the grounds and to stay apart from the marks beside it, for a
// color-blind reader too. `markColors.test.ts` checks both for every brand hue.

import { getContrastRatio } from "../config/utils/colorContrast.ts";
import { isDerivedSpec, isGraySpec, normalizeHue } from "./brandRelations.ts";
import { areApart } from "./colorVision.ts";
import type { OklchColor } from "./createColorScale.ts";
import { maxChroma, toHex } from "./createColorScale.ts";
import type { AccentName, PaletteSpec, PaletteSpecs } from "./paletteSpecs.ts";
import type { Mode } from "./tokenScaleMap.ts";

// The angles between `brand` and its relations are exact, so the lightness is
// what keeps their marks apart. It depends on the hue of `brand`: a row every
// 15 degrees from 0, in between a linear mix of two rows, so that a brand moved
// a little moves its marks a little. Found by a search for the smoothest path
// among the valid sets (scripts/search-mark-lightness.ts), not derived by hand:
// a value changed alone breaks a pair.
type LightnessRow = readonly [
  brand: number,
  near: number,
  far: number,
  opposed: number,
];
const hueStep = 15;
const lightnessByBrandHue: Record<Mode, readonly LightnessRow[]> = {
  light: [
    [0.48, 0.54, 0.58, 0.58],
    [0.48, 0.56, 0.58, 0.56],
    [0.48, 0.58, 0.6, 0.54],
    [0.48, 0.58, 0.62, 0.52],
    [0.46, 0.58, 0.64, 0.48],
    [0.46, 0.56, 0.64, 0.48],
    [0.46, 0.56, 0.64, 0.5],
    [0.44, 0.56, 0.64, 0.5],
    [0.44, 0.6, 0.62, 0.5],
    [0.44, 0.6, 0.64, 0.5],
    [0.44, 0.6, 0.62, 0.5],
    [0.44, 0.6, 0.56, 0.52],
    [0.44, 0.6, 0.58, 0.5],
    [0.52, 0.6, 0.6, 0.54],
    [0.52, 0.6, 0.6, 0.5],
    [0.5, 0.6, 0.6, 0.5],
    [0.48, 0.6, 0.6, 0.5],
    [0.46, 0.6, 0.6, 0.52],
    [0.44, 0.6, 0.6, 0.54],
    [0.44, 0.52, 0.6, 0.54],
    [0.46, 0.48, 0.6, 0.54],
    [0.48, 0.48, 0.58, 0.56],
    [0.48, 0.48, 0.58, 0.58],
    [0.48, 0.52, 0.58, 0.58],
  ],
  dark: [
    [0.63, 0.67, 0.69, 0.73],
    [0.63, 0.69, 0.67, 0.73],
    [0.63, 0.71, 0.67, 0.73],
    [0.63, 0.73, 0.65, 0.73],
    [0.63, 0.73, 0.63, 0.73],
    [0.63, 0.73, 0.63, 0.71],
    [0.65, 0.73, 0.63, 0.69],
    [0.65, 0.75, 0.63, 0.67],
    [0.69, 0.75, 0.63, 0.67],
    [0.69, 0.75, 0.61, 0.65],
    [0.69, 0.75, 0.61, 0.63],
    [0.63, 0.75, 0.63, 0.69],
    [0.65, 0.75, 0.67, 0.71],
    [0.63, 0.75, 0.71, 0.65],
    [0.63, 0.75, 0.73, 0.65],
    [0.63, 0.75, 0.75, 0.65],
    [0.61, 0.75, 0.75, 0.65],
    [0.61, 0.75, 0.75, 0.65],
    [0.61, 0.73, 0.75, 0.65],
    [0.61, 0.67, 0.75, 0.67],
    [0.63, 0.63, 0.75, 0.69],
    [0.63, 0.63, 0.73, 0.71],
    [0.63, 0.63, 0.73, 0.73],
    [0.63, 0.65, 0.71, 0.73],
  ],
};

const brandFamily = [
  "brand",
  "brand-near",
  "brand-far",
  "brand-opposed",
] as const satisfies readonly AccentName[];
type BrandFamily = (typeof brandFamily)[number];

const getFamilyLightness = (
  name: BrandFamily,
  brandHue: number,
  mode: Mode,
): number => {
  const rows = lightnessByBrandHue[mode];
  const column = brandFamily.indexOf(name);
  const position = normalizeHue(brandHue) / hueStep;
  const index = Math.floor(position);
  const from = rows[index % rows.length]![column]!;
  const to = rows[(index + 1) % rows.length]![column]!;
  return from + (to - from) * (position - index);
};

// Under 3:1 on purpose: a stronger gray outweighs the marks it stands behind,
// and one between the two is taken for a green or a teal.
const neutralLightness: Record<Mode, number> = { light: 0.7412, dark: 0.4604 };
/** The strong gray of an accent without a hue, apart from the pale `neutral`. */
const grayLightness: Record<Mode, number> = { light: 0.4784, dark: 0.7952 };

const stateFamily = ["danger", "success", "warning", "info"] as const;
type StateFamily = (typeof stateFamily)[number];

const stateLightness: Record<StateFamily, Record<Mode, number>> = {
  danger: { light: 0.54, dark: 0.685 },
  success: { light: 0.475, dark: 0.615 },
  warning: { light: 0.63, dark: 0.78 },
  info: { light: 0.55, dark: 0.68 },
};

const grayOf = (lightness: number): OklchColor => ({
  lightness,
  chroma: 0,
  hue: 0,
});

const markChroma = 0.17;

/**
 * The same chroma whatever the intensity of the accent: a soft one would bring
 * the marks together. And the same in both gamuts: what is checked is shown.
 */
const markAt = (hue: number, lightness: number): OklchColor => ({
  lightness,
  chroma: Math.min(
    markChroma,
    maxChroma({ lightness, hue, gamut: "srgb" }) * 0.97,
  ),
  hue,
});

/** At the hue the accent has at this lightness, when it has a hue ramp. */
const markOfSpec = (
  { hue, hueHi = hue, hueLo = hue }: PaletteSpec,
  lightness: number,
): OklchColor =>
  markAt(normalizeHue(hueLo + (hueHi - hueLo) * lightness), lightness);

// The neutral grounds the marks are the closest to: `screen` in light mode and
// `highlight` in dark, whose lightness is the same in every palette.
const worstGround: Record<Mode, string> = { light: "#EEEEEE", dark: "#333333" };
const lightnessRange: Record<Mode, readonly [number, number]> = {
  light: [0.44, 0.65],
  dark: [0.57, 0.8],
};

interface SettleMarkParams {
  spec: PaletteSpec;
  preferredLightness: number;
  /** The marks it has to stay apart from. */
  others: OklchColor[];
  mode: Mode;
}

/**
 * The closest lightness to the preferred one that keeps a hue chosen by the
 * theme apart from the marks already there. The preferred one when there is
 * none: `checkMarks` says so.
 */
const settleMark = ({
  spec,
  preferredLightness,
  others,
  mode,
}: SettleMarkParams): OklchColor => {
  if (isGraySpec(spec)) return grayOf(grayLightness[mode]);
  const [lowest, highest] = lightnessRange[mode];
  const otherColors = others.map((other) => toHex(other));
  for (let offset = 0; offset <= highest - lowest; offset += 0.01) {
    for (const lightness of [
      preferredLightness + offset,
      preferredLightness - offset,
    ]) {
      if (lightness < lowest || lightness > highest) continue;
      const mark = markOfSpec(spec, lightness);
      const color = toHex(mark);
      if (
        getContrastRatio(color, worstGround[mode]) >= 3 &&
        otherColors.every((other) => areApart(color, other))
      ) {
        return mark;
      }
    }
  }
  return markOfSpec(spec, preferredLightness);
};

/** The mark of every accent, `grayscale` being the one of `neutral`. */
export const createMarks = (
  specs: PaletteSpecs,
  mode: Mode,
): Record<AccentName, OklchColor> => {
  const marks: Partial<Record<AccentName, OklchColor>> = {
    grayscale: grayOf(neutralLightness[mode]),
  };
  const isBrandGray = isGraySpec(specs.brand);
  // The table holds for the exact angles around a brand that has a hue.
  const isSettledByTable = (name: BrandFamily): boolean =>
    !isBrandGray && (name === "brand" || isDerivedSpec(specs, name));
  for (const name of brandFamily.filter((item) => isSettledByTable(item))) {
    marks[name] = markAt(
      normalizeHue(specs[name].hue),
      getFamilyLightness(name, specs.brand.hue, mode),
    );
  }
  for (const name of brandFamily.filter((item) => !isSettledByTable(item))) {
    marks[name] = settleMark({
      spec: specs[name],
      preferredLightness: getFamilyLightness(name, specs.brand.hue, mode),
      others: Object.values(marks),
      mode,
    });
  }

  const stateMarks = [marks.grayscale!];
  for (const name of stateFamily) {
    const mark = settleMark({
      spec: specs[name],
      preferredLightness: stateLightness[name][mode],
      others: stateMarks,
      mode,
    });
    marks[name] = mark;
    stateMarks.push(mark);
  }

  return marks as Record<AccentName, OklchColor>;
};
