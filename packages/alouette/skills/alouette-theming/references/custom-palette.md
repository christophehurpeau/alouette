# Custom palette — re-coloring the existing accents

An app can re-color the existing accents (`brand`, `danger`, `info`, `success`,
`warning`, plus `grayscale`) on alouette's OKLCH ramp and ship only its own
palette — no default CSS. A theme has two coupled outputs: the palette **CSS**
and the runtime **`themeVariables`** map. The app generates them the way alouette
generates its own default palette — a build script calling
`alouette/theme-generator`. `writeTheme` writes both files; override only the
accents you want to change (the rest inherit the defaults):

```ts
// scripts/build-theme.ts — run via a package.json script:
// "build:theme": "node --experimental-strip-types scripts/build-theme.ts"
import { writeTheme } from "alouette/theme-generator";

writeTheme({
  outDir: "src",
  overrides: { brand: { type: "accent", hue: 300 } },
});
```

That writes `src/palette.css` + `src/themeVariables.ts` (sRGB hex, complete on
their own) and `src/palette-oklch.css` (the OKLCH / display-p3 overlay) — names
configurable via `cssFileName` / `themeVariablesFileName`, headed `DO NOT EDIT`
and already formatter-stable. Commit them and re-run the script when the params
change. `srgbOnly: true` skips the OKLCH file. `generateTheme(overrides)` returns
the same content in memory
(`{ css, oklchCss, themeVariables, oklchThemeVariables, warnings, notes }`) for an app that writes
the files itself. Both are node-only build-time APIs: never import
`alouette/theme-generator` from app code.

Then import `alouette/core.css` + the generated palette (instead of
`alouette/global.css`) and pass the map to `AlouetteProvider` so native token
reads (gradients, `Switch`, `placeholderTextColor`, SVG tint) match the palette
CSS:

```css
/* global.css */
@import "alouette/core.css";
@import "./palette.css";
@import "./palette-oklch.css"; /* optional wide-gamut half */
```

```tsx
import { AlouetteProvider } from "alouette";
import { themeVariables } from "./themeVariables";

<AlouetteProvider themeVariables={themeVariables}>
  {/* app */}
</AlouetteProvider>;
```

`PaletteSpec` per accent: `type` (`"accent"` | `"brightAccent"` | `"grayscale"`),
`hue` (0–360), optional `hueHi` / `hueLo` (hue ramp across lightness) and
`intensity` (chroma multiplier). The accent set is fixed — this re-colors the
existing accents, it does not add new ones. Passing `alouette/defaultThemeVariables`
beside a custom CSS type-checks but leaves native on the default colors.

## The accents that go with `brand`, and the marks

`brand-near`, `brand-far` and `brand-opposed` are derived from the `hue` and the `intensity`
of `brand`, so re-coloring `brand` is enough. Its hue ramp and its type are not carried
over, and an intensity under 0.85 is taken as 0.85: softer, their grounds would all be the
same gray. Override one to choose its color:

```ts
writeTheme({
  outDir: "src",
  overrides: {
    brand: { type: "accent", hue: 300 },
    "brand-far": { type: "accent", hue: 60 },
  },
});
```

Keep an override 35 degrees at least from the three other hues, or their badges look alike.

Each accent also gets a mark, the fill of a dot or a bar: its hue, at the lightness that
keeps it visible and apart from the others when there is one. A `brand` without a hue
(`intensity` under 0.3) has a strong gray for mark, and its relations keep a hue.

`writeTheme` prints two kinds of messages, and returns them:

- `warnings`: two accents of nearly the same hue, two marks that look alike, a mark too pale.
  They come from an override. The palette is written all the same: move the hue, or keep the
  two out of one chart.
- `notes`: a derived accent that came out as the color of a state. Nothing is wrong, but do
  not use it where that state shows, or override it.

A palette generated before 27.13 has none of them: run the script again before using them.
