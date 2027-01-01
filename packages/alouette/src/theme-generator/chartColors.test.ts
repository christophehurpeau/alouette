import { describe, expect, it } from "vitest";
import Color from "colorjs.io";
import { getContrastRatio } from "../config/utils/colorContrast.ts";
import type { AlouetteTheme } from "../core/AlouetteConfig.ts";
import { generateTheme } from "./generateTheme.ts";

type Rgb = [number, number, number];

// Machado, Oliveira and Fernandes (2009), severity 1, applied to linear sRGB.
const visions: Record<string, [Rgb, Rgb, Rgb]> = {
  protanopia: [
    [0.152_286, 1.052_583, -0.204_868],
    [0.114_503, 0.786_281, 0.099_216],
    [-0.003_882, -0.048_116, 1.051_998],
  ],
  deuteranopia: [
    [0.367_322, 0.860_646, -0.227_968],
    [0.280_085, 0.672_501, 0.047_413],
    [-0.011_82, 0.042_94, 0.968_881],
  ],
};

const seenWith = (hex: string, vision: string): Color => {
  const linear = new Color(hex).to("srgb-linear").coords as Rgb;
  return new Color(
    "srgb-linear",
    visions[vision]!.map((row) =>
      Math.min(
        1,
        Math.max(
          0,
          row.reduce((sum, factor, index) => sum + factor * linear[index]!, 0),
        ),
      ),
    ) as Rgb,
  );
};

/** Distance in OKLab, times 100. */
const distance = (first: Color, second: Color): number =>
  first.deltaE(second, "OK") * 100;

const { themeVariables, oklchThemeVariables } = generateTheme();

const colorOf = (theme: AlouetteTheme, token: string): string =>
  themeVariables[theme][`--color-${token}`]!;

const series = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"];
const states = ["chart-1", "chart-success", "chart-warning", "chart-danger"];
const grounds = ["screen", "surface", "highlight"];

const accents = ["brand", "info", "success", "warning", "danger"] as const;

const pairsOf = (tokens: string[]): [string, string][] =>
  tokens.flatMap((first, index) =>
    tokens.slice(index + 1).map((second): [string, string] => [first, second]),
  );

describe.each(["light", "dark"] as const)("chart colors in %s", (mode) => {
  // All pairs, not the neighbors alone: a stack drops its empty parts.
  it.each([
    ...pairsOf([...series, "chart-other"]),
    ...pairsOf(["chart-other", ...states]).filter(
      ([first, second]) => first !== "chart-other" || second !== "chart-1",
    ),
  ])(
    "tells %s from %s, with a red-green color blindness too",
    (first, second) => {
      const colors = [colorOf(mode, first), colorOf(mode, second)] as const;

      expect(
        distance(new Color(colors[0]), new Color(colors[1])),
      ).toBeGreaterThanOrEqual(15);
      for (const vision of Object.keys(visions)) {
        expect(
          distance(seenWith(colors[0], vision), seenWith(colors[1], vision)),
          vision,
        ).toBeGreaterThanOrEqual(8);
      }
    },
  );

  it.each([...new Set([...series, ...states])])(
    "draws %s at 3:1 on every ground",
    (token) => {
      const color = colorOf(mode, token);
      for (const ground of grounds) {
        expect(
          getContrastRatio(color, colorOf(mode, ground)),
          ground,
        ).toBeGreaterThanOrEqual(3);
      }
      for (const accent of accents) {
        // A dark `brightAccent` card is as light as the marks: no chart on it.
        if (mode === "dark" && accent === "warning") continue;
        for (const ground of ["surface", "highlight-accent"]) {
          expect(
            getContrastRatio(color, colorOf(`${mode}_${accent}`, ground)),
            `${accent} ${ground}`,
          ).toBeGreaterThanOrEqual(3);
        }
      }
    },
  );

  it.each([
    ["chart-success", 120, 160],
    ["chart-warning", 65, 95],
    ["chart-danger", 10, 35],
  ] as const)("keeps %s in the hue of its meaning", (token, from, to) => {
    const hue = new Color(colorOf(mode, token)).to("oklch").coords[2];
    expect(hue).toBeGreaterThan(from);
    expect(hue).toBeLessThan(to);
  });

  it("is the same color in the OKLCH overlay", () => {
    for (const token of new Set([...series, ...states, "chart-other"])) {
      const overlay = oklchThemeVariables[mode][`--color-${token}`]!;
      expect(overlay, token).toMatch(/^oklch\(/);
      expect(
        distance(new Color(colorOf(mode, token)), new Color(overlay)),
        token,
      ).toBeLessThan(0.1);
    }
  });

  it("keeps chart-other paler than every series, and visible", () => {
    for (const ground of grounds) {
      const contrastOf = (token: string): number =>
        getContrastRatio(colorOf(mode, token), colorOf(mode, ground));
      const other = contrastOf("chart-other");

      expect(other, ground).toBeGreaterThanOrEqual(1.7);
      for (const token of series) {
        expect(other, `${token} on ${ground}`).toBeLessThan(contrastOf(token));
      }
    }
  });
});
