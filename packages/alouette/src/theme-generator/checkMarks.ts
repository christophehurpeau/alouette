/* oxlint-disable import/extensions */
import { getContrastRatio } from "../config/utils/colorContrast.ts";
import type { AlouetteTheme } from "../core/AlouetteConfig.ts";
import {
  getColorDistance,
  getRedGreenBlindDistance,
  minDistance,
  minRedGreenBlindDistance,
} from "./colorVision.ts";

const minContrast = 3;

/** The marks meant to be used together, where any two may touch. */
const markSets = [
  ["brand", "brand-opposed", "brand-near", "brand-far", "neutral"],
  ["success", "warning", "danger", "info", "neutral"],
];
const grounds = ["screen", "surface", "highlight"];

const format = (value: number): string => value.toFixed(1);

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
