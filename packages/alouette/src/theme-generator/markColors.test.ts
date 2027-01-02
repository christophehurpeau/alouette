import { describe, expect, it } from "vitest";
import { getContrastRatio } from "../config/utils/colorContrast.ts";
import type { Accent } from "../core/AlouetteConfig.ts";
import { resolvePaletteSpecs } from "./brandRelations.ts";
import { getColorDistance, getRedGreenBlindDistance } from "./colorVision.ts";
import { toHex } from "./createColorScale.ts";
import { generateTheme } from "./generateTheme.ts";
import { createMarks } from "./markColors.ts";
import type { AccentName } from "./paletteSpecs.ts";

const brandFamily = [
  "brand",
  "brand-opposed",
  "brand-near",
  "brand-far",
] as const;
const modes = ["light", "dark"] as const;
/** `screen` in light mode and `highlight` in dark: the worst neutral grounds. */
const worstGrounds = { light: "#EEEEEE", dark: "#333333" };

const marksOf = (
  hue: number,
  mode: (typeof modes)[number],
): Record<string, string> => {
  const specs = resolvePaletteSpecs({ brand: { type: "accent", hue } });
  const marks = createMarks(specs, mode);
  return Object.fromEntries(
    ([...brandFamily, "grayscale"] as AccentName[]).map((name) => [
      name,
      toHex(marks[name]),
    ]),
  );
};

describe.each(modes)("marks of the brand family in %s", (mode) => {
  const marksByHue = Array.from({ length: 360 }, (_, hue) =>
    marksOf(hue, mode),
  );

  it("are visible and apart for every hue of brand", () => {
    for (let hue = 0; hue < 360; hue++) {
      const marks = Object.entries(marksByHue[hue]!);
      for (const [index, [first, color]] of marks.entries()) {
        if (first !== "grayscale") {
          expect(
            getContrastRatio(color, worstGrounds[mode]),
            `${first} for a brand at ${hue}`,
          ).toBeGreaterThanOrEqual(3);
        }
        for (const [second, other] of marks.slice(index + 1)) {
          const pair = `${first} and ${second} for a brand at ${hue}`;
          // 15, less what rounding to hex takes.
          expect(getColorDistance(color, other), pair).toBeGreaterThan(14.9);
          expect(
            getRedGreenBlindDistance(color, other),
            pair,
          ).toBeGreaterThanOrEqual(6);
        }
      }
    }
  });

  it("move a little when brand moves a little", () => {
    for (let hue = 0; hue < 360; hue++) {
      const marks = marksByHue[hue]!;
      const nextMarks = marksByHue[(hue + 1) % 360]!;
      for (const name of brandFamily) {
        expect(
          getColorDistance(marks[name]!, nextMarks[name]!),
          `${name} from ${hue}`,
        ).toBeLessThan(2);
      }
    }
  });
});

describe("relations to brand", () => {
  it("are at a fixed angle, whatever the hue, and keep the hue of brand", () => {
    const specs = resolvePaletteSpecs({ brand: { type: "accent", hue: 300 } });
    expect(specs.brand.hue).toBe(300);
    expect(specs["brand-near"].hue).toBe(355);
    expect(specs["brand-far"].hue).toBe(200);
    expect(specs["brand-opposed"].hue).toBe(120);
  });

  it("follow an override, mark included, and leave the others", () => {
    const before = generateTheme().themeVariables;
    const after = generateTheme({
      "brand-far": { type: "accent", hue: 340 },
    }).themeVariables;

    for (const mode of modes) {
      expect(after[mode]["--color-mark-brand-far"]).not.toBe(
        before[mode]["--color-mark-brand-far"],
      );
      expect(after[`${mode}_brand-far`]).not.toStrictEqual(
        before[`${mode}_brand-far`],
      );
      for (const name of ["brand", "brand-near", "brand-opposed"] as const) {
        expect(after[mode][`--color-mark-${name}`]).toBe(
          before[mode][`--color-mark-${name}`],
        );
      }
    }
  });

  it("take the intensity of brand, down to where grounds turn gray", () => {
    const intensityOf = (intensity: number): number =>
      resolvePaletteSpecs({ brand: { type: "accent", hue: 20, intensity } })[
        "brand-opposed"
      ].intensity!;
    expect(intensityOf(0.9)).toBeCloseTo(intensityOf(1) * 0.9);
    expect(intensityOf(0.5)).toBe(intensityOf(0.85));
    expect(intensityOf(0.1)).toBe(intensityOf(0.85));
  });

  it("keep the solid grounds of a soft brand apart", () => {
    for (let hue = 0; hue < 360; hue += 30) {
      const { themeVariables } = generateTheme({
        brand: { type: "accent", hue, intensity: 0.4 },
      });
      const grounds = brandFamily.map(
        (accent) => themeVariables[`light_${accent}`]["--color-emphasis"]!,
      );
      for (const [index, first] of grounds.entries()) {
        for (const second of grounds.slice(index + 1)) {
          expect(
            getColorDistance(first, second),
            `${first} and ${second} for a brand at ${hue}`,
          ).toBeGreaterThan(5);
        }
      }
    }
  });
});

describe.each(Array.from({ length: 24 }, (_, index) => index * 15))(
  "a palette with a brand at %i",
  (hue) => {
    const { themeVariables, oklchThemeVariables, warnings } = generateTheme({
      brand: { type: "accent", hue },
    });

    it("has nothing to warn of", () => {
      expect(warnings).toStrictEqual([]);
    });

    it("keeps every text of the accents readable", () => {
      const pairs = [
        ["on-emphasis", "emphasis"],
        ["on-accent", "enabled"],
        ["accent", "highlight-accent"],
        ["accent", "surface"],
        ["accent", "screen"],
        ["accent", "highlight"],
        ["on-tonal", "interactive-tonal-pressable"],
        ["on-tonal", "interactive-tonal-hover"],
        ["on-accent", "interactive-filled-pressable"],
        ["on-accent", "interactive-filled-hover"],
      ] as const;
      for (const mode of modes) {
        for (const accent of brandFamily) {
          const theme = themeVariables[`${mode}_${accent}`];
          for (const [ink, ground] of pairs) {
            expect(
              getContrastRatio(
                theme[`--color-${ink}`]!,
                theme[`--color-${ground}`]!,
              ),
              `${ink} on ${ground}, ${mode}_${accent}`,
            ).toBeGreaterThanOrEqual(4.5);
          }
        }
      }
    });

    it("writes the same marks in a scope, without one and in OKLCH", () => {
      const accents: Accent[] = [...brandFamily, "success", "danger"];
      for (const mode of modes) {
        for (const accent of accents) {
          const mark = themeVariables[mode][`--color-mark-${accent}`]!;
          expect(themeVariables[`${mode}_${accent}`]["--color-mark"]).toBe(
            mark,
          );
          expect(
            getColorDistance(
              mark,
              oklchThemeVariables[mode][`--color-mark-${accent}`]!,
            ),
          ).toBeLessThan(0.3);
        }
        expect(themeVariables[mode]["--color-mark"]).toBe(
          themeVariables[mode]["--color-mark-neutral"],
        );
      }
    });
  },
);

describe("marks a theme re-colors", () => {
  it.each([
    ["brand-far", { type: "accent", hue: 340 }],
    ["brand-opposed", { type: "accent", hue: 75 }],
    ["success", { type: "accent", hue: 168 }],
    ["warning", { type: "brightAccent", hue: 72, hueHi: 86, hueLo: 58 }],
    ["danger", { type: "accent", hue: 12 }],
    ["info", { type: "accent", hue: 298 }],
  ] as const)("keep %s apart from the others", (accent, spec) => {
    expect(generateTheme({ [accent]: spec }).warnings).toStrictEqual([]);
  });

  // The examples of the skills.
  it.each([
    {
      brand: { type: "accent", hue: 300 },
      "brand-far": { type: "accent", hue: 60 },
    },
    { "brand-near": { type: "accent", hue: 295 } },
  ] as const)("have nothing to warn of in %o", (overrides) => {
    expect(generateTheme(overrides).warnings).toStrictEqual([]);
  });

  it("are gray with their accent", () => {
    const { themeVariables } = generateTheme({
      "brand-far": { type: "grayscale", hue: 125, intensity: 0 },
    });
    expect(themeVariables.light["--color-mark-brand-far"]).toBe("#5D5D5D");
  });

  it("warn of two accents of one hue, even when their marks differ", () => {
    const { warnings } = generateTheme({
      "brand-far": { type: "accent", hue: 295 },
    });
    expect(warnings).toStrictEqual([
      "brand-near and brand-far have nearly the same hue: 15 degrees apart, 35 wanted for their badges",
    ]);
  });

  it("note a relation that came out as a state", () => {
    const { notes, warnings } = generateTheme({
      brand: { type: "accent", hue: 200 },
    });
    expect(notes.join("\n")).toContain("brand-opposed has the color of danger");
    expect(warnings).toStrictEqual([]);
  });

  it("warn when no lightness keeps two hues apart", () => {
    const { warnings } = generateTheme({
      "brand-near": { type: "accent", hue: 230 },
    });
    expect(warnings.join("\n")).toMatch(
      /mark-brand and mark-brand-near \(light\) look alike/,
    );
  });
});

describe("a brand without a hue", () => {
  it.each([0, 0.18])("is a strong gray at an intensity of %f", (intensity) => {
    const { themeVariables } = generateTheme({
      brand: { type: "accent", hue: 250, intensity },
    });
    expect(themeVariables.light["--color-mark-brand"]).toBe("#5D5D5D");
    expect(themeVariables.dark["--color-mark-brand"]).toBe("#BCBCBC");
    // Its relations keep a hue: three gray accents would tell nothing apart.
    expect(
      getColorDistance(
        themeVariables.light["--color-mark-brand-opposed"]!,
        themeVariables.light["--color-mark-brand-near"]!,
      ),
    ).toBeGreaterThan(14.9);
  });
});
