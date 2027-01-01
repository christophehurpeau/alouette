/* oxlint-disable import/extensions */
import type { AlouetteTheme } from "../core/AlouetteConfig.ts";
import { resolvePaletteSpecs } from "./brandRelations.ts";
import type { ThemeScales } from "./buildTheme.ts";
import {
  buildOklchPaletteCss,
  buildPaletteCss,
  buildThemeVariables,
} from "./buildTheme.ts";
import { checkHues, checkMarks, findStateTwins } from "./checkMarks.ts";
import type { Gamut } from "./createColorScale.ts";
import { createOklchScale } from "./createColorScale.ts";
import { createMarks } from "./markColors.ts";
import type { AccentName, PaletteSpec, PaletteSpecs } from "./paletteSpecs.ts";

type ThemeVariables = Record<
  AlouetteTheme,
  Record<`--color-${string}`, string>
>;

export interface GenerateThemeResult {
  /**
   * Base palette CSS to import after `alouette/core.css`: the `@theme` color
   * defaults (which generate the color utilities — bg-, text-, border-) and the
   * `.<theme>` selector blocks (the explicit ones and the
   * `.system*` ones resolved by `prefers-color-scheme`), in sRGB hex. Complete
   * on its own, on every platform.
   */
  css: string;
  /**
   * Optional wide-gamut overlay, re-declaring the same tokens as `oklch()`
   * behind `@supports` with display-p3 chroma headroom. Import it after
   * {@link GenerateThemeResult.css} to opt web into the more vivid ramp; skip it
   * to stay on sRGB everywhere.
   */
  oklchCss: string;
  /**
   * Resolved CSS-variable map for every theme in sRGB hex, to pass to
   * `<AlouetteProvider themeVariables={...}>` so JS token reads (gradients,
   * native Switch, placeholder/SVG tint) match the CSS. The only format native
   * can parse — write it to `themeVariables.ts`.
   */
  themeVariables: ThemeVariables;
  /**
   * The same map with display-p3 chroma headroom, serialized as `oklch()`.
   * Web-only material: the web build resolves every token from the palette CSS
   * and ignores this map, so it exists for tooling that needs the oklch values,
   * not for `<AlouetteProvider>`.
   */
  oklchThemeVariables: ThemeVariables;
  /**
   * What an override made hard to see: two accents of the same hue, two marks
   * that look alike, a mark too pale for the grounds. Each is a sentence naming the tokens; empty for an
   * ordinary `brand`. Not an error: the palette is complete, and a mark is used
   * with its name written beside it.
   */
  warnings: string[];
  /**
   * What is right but worth knowing: an accent derived from `brand` that came
   * out as the color of a state.
   */
  notes: string[];
}

/** The scales of every accent in a gamut, each with its mark. */
export const createThemeScales = (
  specs: PaletteSpecs,
  gamut: Gamut,
): ThemeScales => {
  const marks = {
    light: createMarks(specs, "light"),
    dark: createMarks(specs, "dark"),
  };
  return Object.fromEntries(
    (Object.keys(specs) as AccentName[]).flatMap((name) =>
      (["light", "dark"] as const).map((mode) => [
        `${name}.${mode}`,
        {
          ...createOklchScale(specs[name], mode, gamut),
          mark: marks[mode][name],
        },
      ]),
    ),
  ) as ThemeScales;
};

/**
 * Generate a coherent theme for the alouette accents from hue params. Overrides
 * are merged over the defaults, so an app can re-color only the accents it cares
 * about (e.g. `brand`) and inherit the rest. `brand-near`, `brand-far` and
 * `brand-opposed` follow `brand`, unless they are overridden too.
 */
export const generateTheme = (
  overrides?: Partial<Record<AccentName, PaletteSpec>>,
): GenerateThemeResult => {
  const specs = resolvePaletteSpecs(overrides);
  const srgbScales = createThemeScales(specs, "srgb");
  const p3Scales = createThemeScales(specs, "p3");
  const themeVariables = buildThemeVariables(srgbScales, "srgb");

  return {
    css: buildPaletteCss(srgbScales),
    oklchCss: buildOklchPaletteCss(p3Scales),
    themeVariables,
    oklchThemeVariables: buildThemeVariables(p3Scales, "oklch"),
    warnings: [...checkHues(specs), ...checkMarks(themeVariables)],
    notes: findStateTwins(themeVariables),
  };
};
