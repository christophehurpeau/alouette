/* oxlint-disable import/extensions */
import { getContrastRatio } from "../config/utils/colorContrast.ts";
import type { AlouetteTheme } from "../core/AlouetteConfig.ts";
import { isGraySpec, normalizeHue } from "./brandRelations.ts";
import {
  getColorDistance,
  getRedGreenBlindDistance,
  minDistance,
  minRedGreenBlindDistance,
} from "./colorVision.ts";
import type { PaletteSpecs } from "./paletteSpecs.ts";

const minContrast = 3;

/** The marks meant to be used together, where any two may touch. */
const markSets = [
  ["brand", "brand-opposed", "brand-near", "brand-far", "neutral"],
  ["success", "warning", "danger", "info", "neutral"],
];
const grounds = ["screen", "surface", "highlight"];

const format = (value: number): string => value.toFixed(1);

const brandFamily = [
  "brand",
  "brand-opposed",
  "brand-near",
  "brand-far",
] as const;
const states = ["success", "warning", "danger", "info"] as const;

/** Under it, the badges of two accents look alike, whatever their marks. */
const minHueAngle = 35;

/** What an override brought to the same hue, which a mark hides by its lightness. */
export const checkHues = (specs: PaletteSpecs): string[] =>
  brandFamily.flatMap((first, index) =>
    brandFamily.slice(index + 1).flatMap((second) => {
      if (isGraySpec(specs[first]) || isGraySpec(specs[second])) return [];
      const turn = normalizeHue(specs[first].hue - specs[second].hue);
      const angle = Math.min(turn, 360 - turn);
      return angle < minHueAngle
        ? `${first} and ${second} have nearly the same hue: ${Math.round(angle)} degrees apart, ${minHueAngle} wanted for their badges`
        : [];
    }),
  );

/** In OKLab, times 100: under it, two solid grounds are one color. */
const sameGroundDistance = 3;

/** The derived accents that came out as the color of a state. */
export const findStateTwins = (
  themeVariables: Record<AlouetteTheme, Record<`--color-${string}`, string>>,
): string[] =>
  brandFamily
    .slice(1)
    .flatMap((accent) =>
      states
        .filter(
          (state) =>
            getColorDistance(
              themeVariables[`light_${accent}`]["--color-emphasis"]!,
              themeVariables[`light_${state}`]["--color-emphasis"]!,
            ) < sameGroundDistance,
        )
        .map(
          (state) =>
            `${accent} has the color of ${state}: override it, or keep it for what is never beside a state`,
        ),
    );

/** What is hard to see or to tell apart in the marks of a palette, in words. */
export const checkMarks = (
  themeVariables: Record<AlouetteTheme, Record<`--color-${string}`, string>>,
): string[] =>
  (["light", "dark"] as const).flatMap((mode) => {
    const colorOf = (token: string): string =>
      themeVariables[mode][`--color-${token}`]!;

    return markSets.flatMap((names) => [
      ...names.flatMap((first, index) =>
        names.slice(index + 1).flatMap((second) => {
          const colors = [
            colorOf(`mark-${first}`),
            colorOf(`mark-${second}`),
          ] as const;
          const distance = getColorDistance(...colors);
          const blindDistance = getRedGreenBlindDistance(...colors);
          const pair = `mark-${first} and mark-${second} (${mode})`;
          if (Math.round(distance) < minDistance) {
            return `${pair} look alike: ${format(distance)} apart, ${minDistance} wanted`;
          }
          return blindDistance < minRedGreenBlindDistance
            ? `${pair} look alike to a red-green color-blind reader: ${format(blindDistance)} apart, ${minRedGreenBlindDistance} wanted`
            : [];
        }),
      ),
      // `neutral` is under it on purpose.
      ...names
        .filter((name) => name !== "neutral")
        .flatMap((name) => {
          const [lowest, ground] = grounds
            .map(
              (token) =>
                [
                  getContrastRatio(colorOf(`mark-${name}`), colorOf(token)),
                  token,
                ] as const,
            )
            .toSorted(([first], [second]) => first - second)[0]!;
          return lowest < minContrast
            ? `mark-${name} (${mode}) is pale on ${ground}: ${format(lowest)}:1, ${minContrast}:1 wanted`
            : [];
        }),
    ]);
  });
