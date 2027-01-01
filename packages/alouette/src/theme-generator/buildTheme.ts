/* oxlint-disable import/extensions */
// The CSS blocks and the `themeVariables` maps feed the two halves of
// `ScopedTheme`: web applies a `className={theme}` element, resolved by
// custom-property inheritance, native applies the maps through NativeWind's
// `VariableContextProvider`.
//
// Two serializations of the same ramp: sRGB hex is the only format native can
// consume (`@react-native/normalize-colors` has no oklch parser, and the JS map
// bypasses the CSS compiler entirely), so it stays the baseline everywhere;
// `oklch()` carries the display-p3 chroma headroom, is web-only, and ships as a
// separate file so a project opts into it.

import Color from "colorjs.io";
import type { AlouetteTheme } from "../core/AlouetteConfig.ts";
import type { OklchColor, OklchScale } from "./createColorScale.ts";
import { toHex } from "./createColorScale.ts";
import type { AccentName } from "./paletteSpecs.ts";
import type { Mode, ScaleNum } from "./tokenScaleMap.ts";
import { tokenScaleMap } from "./tokenScaleMap.ts";

/** The steps of an accent, and the fill of its marks (step 8 when left out). */
export type ThemeScale = OklchScale & { mark?: OklchColor };

export type ThemeScales = Record<`${AccentName}.${Mode}`, ThemeScale>;

export type ColorFormatName = "oklch" | "srgb";

// Explicit so the generated output does not depend on the insertion order of
// the palette specs.
const accentEmitOrder: AccentName[] = [
  "grayscale",
  "brand",
  "brand-near",
  "brand-far",
  "brand-opposed",
  "info",
  "success",
  "warning",
  "danger",
];

interface ColorFormat {
  serialize: (color: OklchColor) => string;
  /** `alpha` is the hex suffix the token map is written in, e.g. `"40"`. */
  withAlpha: (serialized: string, alpha: string) => string;
  /** Re-express a hex literal from the token map in this format. */
  literal: (hex: string) => string;
}

const round = (value: number, digits: number): number =>
  Number(value.toFixed(digits));

const formatOklch = ({ lightness, chroma, hue }: OklchColor): string =>
  `oklch(${round(lightness, 4)} ${round(chroma, 4)} ${round(hue, 2)})`;

const hexAlphaToFraction = (alpha: string): number =>
  round(Number.parseInt(alpha, 16) / 255, 3);

const withOklchAlpha = (serialized: string, alpha: number): string =>
  alpha === 1 ? serialized : `${serialized.slice(0, -1)} / ${alpha})`;

const colorFormats: Record<ColorFormatName, ColorFormat> = {
  srgb: {
    serialize: toHex,
    withAlpha: (serialized, alpha) => serialized + alpha,
    literal: (hex) => hex,
  },
  oklch: {
    serialize: formatOklch,
    withAlpha: (serialized, alpha) =>
      withOklchAlpha(serialized, hexAlphaToFraction(alpha)),
    literal: (hex) => {
      const { coords, alpha } = new Color(hex).to("oklch");
      const [lightness, chroma, hue] = coords;
      // colorjs leaves missing components null (hue on achromatic colors); 0 is
      // the CSS spelling.
      return withOklchAlpha(
        formatOklch({
          lightness: lightness ?? 0,
          chroma: chroma ?? 0,
          hue: hue || 0,
        }),
        round(alpha, 3),
      );
    },
  },
};

interface ColorAtParams {
  scales: ThemeScales;
  mode: Mode;
  accentName: AccentName;
  step: ScaleNum | "mark";
}

const colorAt = ({
  scales,
  mode,
  accentName,
  step,
}: ColorAtParams): OklchColor => {
  const scale = scales[`${accentName}.${mode}`];
  return step === "mark" ? (scale.mark ?? scale[8]) : scale[step];
};

/**
 * Scales built by hand from `defaultPaletteSpecs` have none for the accents
 * derived from `brand`: their themes and marks are left out.
 */
const hasScale = (scales: ThemeScales, accentName: AccentName): boolean =>
  (scales as Partial<ThemeScales>)[`${accentName}.light`] !== undefined;

interface BuildThemeVarsParams {
  scales: ThemeScales;
  mode: Mode;
  accentName: AccentName;
  format: ColorFormat;
}

// Grayscale-only tokens resolve to null on colored accents and are skipped:
// they inherit through the CSS cascade / the merged themeVariables map.
const buildThemeVars = ({
  scales,
  mode,
  accentName,
  format,
}: BuildThemeVarsParams): Record<string, string> => {
  const isGrayscale = accentName === "grayscale";
  const vars: Record<string, string> = {};

  for (const [token, resolver] of Object.entries(tokenScaleMap)) {
    const resolved = resolver({ mode, isGrayscale, accent: accentName });
    if (!resolved) continue;

    if ("literal" in resolved) {
      vars[token] = format.literal(resolved.literal);
      continue;
    }

    const source = resolved.source === "self" ? accentName : resolved.source;
    if (!hasScale(scales, source)) continue;
    const serialized = format.serialize(
      colorAt({ scales, mode, accentName: source, step: resolved.step }),
    );
    vars[token] = resolved.alpha
      ? format.withAlpha(serialized, resolved.alpha)
      : serialized;
  }

  return vars;
};

// Hex lowercased the way a CSS formatter leaves it, so a generated palette
// never churns once an app formats it. The themeVariables map keeps the case
// of `toHex`: a formatter never rewrites a string literal.
const emit = (vars: Record<string, string>, indent: string): string =>
  Object.entries(vars)
    .map(([key, value]) => `${indent}--color-${key}: ${value.toLowerCase()};`)
    .join("\n");

const prefixVars = (
  vars: Record<string, string>,
): Record<`--color-${string}`, string> =>
  Object.fromEntries(
    Object.entries(vars).map(([key, value]) => [`--color-${key}`, value]),
  );

const accents = accentEmitOrder.filter((name) => name !== "grayscale");

interface ThemeTarget {
  theme: AlouetteTheme;
  mode: Mode;
  accentName: AccentName;
}

const allThemeTargets: ThemeTarget[] = [
  ...(["light", "dark"] as const).map((mode): ThemeTarget => ({
    theme: mode,
    mode,
    accentName: "grayscale",
  })),
  ...(["light", "dark"] as const).flatMap((mode) =>
    accents.map((accentName): ThemeTarget => ({
      theme: `${mode}_${accentName}` as AlouetteTheme,
      mode,
      accentName,
    })),
  ),
];

const getThemeTargets = (scales: ThemeScales): ThemeTarget[] =>
  allThemeTargets.filter(({ accentName }) => hasScale(scales, accentName));

interface EmitThemeBlocksParams {
  scales: ThemeScales;
  format: ColorFormat;
  indent: string;
}

interface EmitBlockParams extends EmitThemeBlocksParams {
  selector: string;
  mode: Mode;
  accentName: AccentName;
}

const emitBlock = ({
  scales,
  format,
  indent,
  selector,
  mode,
  accentName,
}: EmitBlockParams): string => {
  const vars = buildThemeVars({ scales, mode, accentName, format });
  return `${indent}${selector} {\n${emit(vars, `${indent}  `)}\n${indent}}`;
};

const systemThemeClass = (accentName: AccentName): string =>
  accentName === "grayscale" ? "system" : `system_${accentName}`;

const darkColorSchemeQuery = "@media (prefers-color-scheme: dark)";

// Native never sets a theme className, so these blocks are dead weight there:
// both callers keep them behind a feature query the native compiler cannot
// evaluate — {@link webOnly} here, the `oklch()` query in the overlay.
//
// Each block declares its variables on the themed element *only*: descendants
// pick them up by custom-property inheritance, and an element's own declaration
// always beats an inherited value, so the closest theme class in the tree wins
// for its whole subtree. A descendant selector (`.<theme> *`) would break that —
// every themed ancestor would match a nested element at equal specificity in the
// same layer, making file order, not proximity, decide.
//
// Plain class selectors, not `:where()`: the blocks sit in `@layer theme`, so
// unlayered author rules (Tailwind's utilities, including an arbitrary
// `[--color-x:…]`) and inline styles override them whatever their specificity.
// What the specificity does buy is the `:root`/`:host` case — a theme class set
// on the document element ties with the `@theme` defaults and wins on order.
//
// The `.system*` blocks follow the OS in CSS — light tokens, then the dark ones
// under `prefers-color-scheme` — so a prerendered page already wears the mode
// the visitor's system asks for. The explicit `.light*` / `.dark*` blocks stay
// outside the media query. `html` and `body` sit above every themed element:
// `:root` takes the dark grayscale tokens too, but only while a `.system` scope
// is in the document, so an app on an explicit mode keeps its root untouched.
//
// Accent blocks are partial (only the tokens the accent redefines); the rest
// inherit from the nearest ancestor theme class. `AccentScope` derives the
// accent theme from the current mode, so that ancestor is the matching base
// mode. A forced-mode scope (`<AccentScope mode="light">` under a `dark`
// ancestor) therefore resolves base tokens from the dark ancestor on web, while
// native's merged `themeVariables` map gives the light ones.
const emitThemeBlocks = ({
  scales,
  format,
  indent,
}: EmitThemeBlocksParams): string => {
  const themeTargets = getThemeTargets(scales);
  const explicitBlocks = themeTargets.map(({ theme, mode, accentName }) =>
    emitBlock({
      scales,
      format,
      indent,
      selector: `.${theme}`,
      mode,
      accentName,
    }),
  );
  const systemTargets = themeTargets.filter(({ mode }) => mode === "light");
  const systemLightBlocks = systemTargets.map(({ accentName }) =>
    emitBlock({
      scales,
      format,
      indent,
      selector: `.${systemThemeClass(accentName)}`,
      mode: "light",
      accentName,
    }),
  );
  const darkIndent = `${indent}  `;
  const systemDarkBlocks = [
    emitBlock({
      scales,
      format,
      indent: darkIndent,
      selector: ":root:has(.system)",
      mode: "dark",
      accentName: "grayscale",
    }),
    ...systemTargets.map(({ accentName }) =>
      emitBlock({
        scales,
        format,
        indent: darkIndent,
        selector: `.${systemThemeClass(accentName)}`,
        mode: "dark",
        accentName,
      }),
    ),
  ];

  return [
    ...explicitBlocks,
    ...systemLightBlocks,
    `${indent}${darkColorSchemeQuery} {\n${systemDarkBlocks.join("\n\n")}\n${indent}}`,
  ].join("\n\n");
};

// Hides web-only rules from the native compiler, which skips any `@supports`
// whose condition it cannot evaluate — so the block never reaches the native
// bundle, while every browser (Vite web and Expo web alike) evaluates it true.
// `display: contents` is the condition because it is exactly what
// `ScopedTheme.web.tsx` renders to apply a theme class without affecting layout.
const webOnly = (rules: string): string => `  @supports (display: contents) {
${rules}
  }`;

/**
 * The base palette CSS for a set of sRGB scales: the `@theme` color defaults
 * (light grayscale, which generate the color utilities) and the `.<theme>`
 * selector blocks — the explicit ones and the `.system*` ones that
 * follow `prefers-color-scheme` — all in hex.
 *
 * Hex is the only format native can compile, so this file alone is a complete
 * palette on every platform. Layer {@link buildOklchPaletteCss} after it to opt
 * web into the wide-gamut ramp. Structural CSS (fonts, spacing, keyframes,
 * utilities) lives in `core.css`, not here.
 *
 * Only the `@theme` half compiles on native; the theme blocks are {@link webOnly}.
 * Native must therefore keep the color tokens out of react-native-css's variable
 * inliner — `withAlouetteConfig` (metro.cjs) passes `inlineVariables.exclude`,
 * without which every token collapses to its light value.
 */
export const buildPaletteCss = (srgbScales: ThemeScales): string => {
  const srgb = colorFormats.srgb;
  const lightVars = buildThemeVars({
    scales: srgbScales,
    mode: "light",
    accentName: "grayscale",
    format: srgb,
  });

  return `@theme {
  /* The light theme as defaults. The whole palette on native, where ScopedTheme
     overrides it at runtime with the themeVariables map; web resolves the
     .<theme> blocks below. */
${emit(lightVars, "  ")}
}

@layer theme {
${webOnly(emitThemeBlocks({ scales: srgbScales, format: srgb, indent: "    " }))}
}
`;
};

/**
 * The wide-gamut overlay for a set of display-p3 scales: the same tokens as
 * {@link buildPaletteCss}, re-declared as `oklch()` inside `@supports`. Import
 * it *after* the base palette CSS, and only on projects that want the extra
 * chroma — it is purely additive.
 *
 * The `@supports` rule is what keeps native safe if the overlay is imported in a
 * shared CSS entry: the react-native-css compiler drops feature queries it
 * cannot evaluate, so native keeps the hex from the base palette.
 */
export const buildOklchPaletteCss = (p3Scales: ThemeScales): string => {
  const oklch = colorFormats.oklch;
  const lightOklchVars = buildThemeVars({
    scales: p3Scales,
    mode: "light",
    accentName: "grayscale",
    format: oklch,
  });

  return `/* Wide-gamut palette: the same ramp with display-p3 chroma headroom. Web only —
   the native compiler drops this feature query and keeps the base palette hex. */
@supports (color: oklch(0 0 0)) {
  @layer theme {
    /* overrides the @theme defaults, which cannot host a feature query */
    :root,
    :host {
${emit(lightOklchVars, "      ")}
    }

${emitThemeBlocks({ scales: p3Scales, format: oklch, indent: "    " })}
  }
}
`;
};

/**
 * The fully-resolved CSS-variable map for every theme (base mode tokens + accent
 * overrides merged), keyed `--color-*`. Feeds the native `ScopedTheme`.
 * Pair `srgb` with sRGB scales (the native-safe map) and `oklch` with p3 scales.
 */
export const buildThemeVariables = (
  scales: ThemeScales,
  formatName: ColorFormatName = "srgb",
): Record<AlouetteTheme, Record<`--color-${string}`, string>> => {
  const format = colorFormats[formatName];
  const baseVars = {
    light: buildThemeVars({
      scales,
      mode: "light",
      accentName: "grayscale",
      format,
    }),
    dark: buildThemeVars({
      scales,
      mode: "dark",
      accentName: "grayscale",
      format,
    }),
  };

  return Object.fromEntries(
    getThemeTargets(scales).map(({ theme, mode, accentName }) => [
      theme,
      prefixVars(
        accentName === "grayscale"
          ? baseVars[mode]
          : {
              ...baseVars[mode],
              ...buildThemeVars({ scales, mode, accentName, format }),
            },
      ),
    ]),
  ) as Record<AlouetteTheme, Record<`--color-${string}`, string>>;
};
