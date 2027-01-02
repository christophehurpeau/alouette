---
name: alouette-theming
description: >
  Color with alouette: accents (brand, danger, info, success, warning,
  neutral), the accents that go with brand to tell categories apart
  (brand-near, brand-far, brand-opposed), the marks of dots and charts,
  light/dark modes, the token names, a stored color mode preference, a custom
  palette. Load when applying colors, accents or dark mode, when coloring
  categories, tags, dots, bars or a legend, or when shipping a custom palette.
sources:
  - packages/alouette/src/core/AlouetteProvider.web.tsx
  - packages/alouette/src/ui/containers/Box.tsx
  - packages/alouette/src/ui/containers/AccentScope.tsx
  - packages/alouette/src/ui/containers/StableAccentScope.tsx
  - packages/alouette/src/ui/containers/PortalAccentScope.tsx
  - packages/alouette/src/ui/containers/PortalAccentScope.web.tsx
  - packages/alouette/src/ui/containers/ScopedTheme.tsx
  - packages/alouette/src/ui/containers/ScopedTheme.web.tsx
  - packages/alouette/src/core/AlouetteConfig.ts
  - packages/alouette/src/core/AlouetteProvider.tsx
  - packages/alouette/src/core/NativeThemeVariablesContext.ts
  - packages/alouette/src/core/ThemeContext.ts
  - packages/alouette/src/core/useColorMode.ts
  - packages/alouette/src/core/useSystemColorMode.web.ts
  - packages/alouette/src/theme-generator/buildTheme.ts
  - packages/alouette/src/theme-generator/generateTheme.ts
  - packages/alouette/src/theme-generator/brandRelations.ts
  - packages/alouette/src/theme-generator/markColors.ts
  - packages/alouette/src/theme-generator/tokenScaleMap.ts
  - packages/alouette/src/theme-generator/writeTheme.ts
  - CLAUDE.md
---

# alouette — Theming with modes and accents

alouette colors come from theme tokens, not the raw Tailwind palette. A theme is
a light/dark mode optionally combined with an accent. Tokens cascade down the
tree: components use **base tokens** (`bg-surface`, `text-accent`, `text-sharp`,
`text-muted`, `border-muted`) and inherit the resolved value from the nearest
scope. Setting an accent re-themes a whole subtree.

`Accent` and `AccentOrNeutral` (what every public `accent` prop takes) are exported.

## Setup

Most alouette components — `Text`, `Box`, `Button`, `Message`, … — take an
`accent` prop that re-themes their subtree. Prefer the prop:

```tsx
import { Box, Text } from "alouette";

<Box accent="danger" className="surface">
  <Text className="text-accent">Something went wrong</Text>
</Box>

<Text accent="brand" className="text-accent">Brand-accented text</Text>;
```

Use `AccentScope` only to re-theme a group of children at once, or children that
don't accept an `accent` prop:

```tsx
import { AccentScope } from "alouette";

<AccentScope accent="brand">
  <Header />
  <Body />
</AccentScope>;
```

## Core Patterns

### Tokens are className-only

Apply every color through a className (`bg-surface`, `text-accent`): alouette
exports **no** hook to read a token value in JS, and web and native resolve a theme
differently. Props that cannot take a className (`placeholderTextColor`, SVG tint)
are handled inside alouette.

### Force a mode on a subtree

```tsx
import { AccentScope } from "alouette";

<AccentScope mode="dark" accent="brand">
  {children}
</AccentScope>;
```

### Drop an inherited accent

`accent` takes `"neutral"` alongside the accents — on `AccentScope`,
`StableAccentScope` and `PortalAccentScope` alike. It resolves to the plain mode
theme (`light` / `dark`), so the subtree falls back to the neutral tokens even
under an accented ancestor. This is not the same as omitting `accent`: omitting
it renders no scope at all and the ancestor's accent keeps cascading.

```tsx
<AccentScope accent="danger">
  <Text className="text-accent">Delete</Text> {/* danger */}
  <AccentScope accent="neutral">
    <Text className="text-accent">Details</Text>{" "}
    {/* back to the mode's accent */}
  </AccentScope>
</AccentScope>
```

The pressables take it too: `accent="neutral"` is the neutral button. Beside an
accented action, the secondary one is neutral **and** `soft`
(alouette-actions/SKILL.md).

```tsx
<Button accent="neutral" variant="soft" text="Cancel" onPress={close} />
<Button text="Save" onPress={save} />
```

### Read the active mode / theme

```tsx
import { useCurrentMode, useCurrentTheme } from "alouette";

const mode = useCurrentMode(); // "light" | "dark"
const theme = useCurrentTheme(); // e.g. "dark_brand"
```

Both resolve a `system` scope to the OS mode, and are hydration-safe on web.

### Apply a stored light/dark preference

A stored choice is a `ColorModePreference`: `"light" | "dark" | "system"`.
Applying it is the app's job — pass it **as is** to a `ScopedTheme` around the
tree; `ColorModePicker` (alouette-inputs/SKILL.md) is the ready-made control that
reports the choice. `AlouetteProvider` already applies `system`.

Never resolve the preference before applying it: a `ScopedTheme` given
`useResolvedColorMode(preference)` renders `light` on the server, and the page
flashes. `useResolvedColorMode(preference)` and `useSystemColorMode()` are only for
what reads the mode in JS.

```tsx
import {
  type ColorModePreference,
  ColorModePicker,
  ScopedTheme,
} from "alouette";

const [preference, setPreference] = useState<ColorModePreference>("system");

<ScopedTheme theme={preference}>
  <ColorModePicker value={preference} onValueChange={setPreference} />
</ScopedTheme>;
```

### Toggle an accent without remounting the subtree

```tsx
import { StableAccentScope } from "alouette";

const [pendingRemoval, setPendingRemoval] = useState(false);

<StableAccentScope accent={pendingRemoval ? "danger" : undefined}>
  <IconButton
    onHoverIn={() => setPendingRemoval(true)}
    onHoverOut={() => setPendingRemoval(false)}
    onPress={onRemove}
  />
</StableAccentScope>;
```

### Theme a portalled subtree

A portal renders outside the themed DOM subtree, so its accent has to be rebuilt.
`Modal` and `Popover` do it from their own `accent` prop; use `PortalAccentScope`
only when you portal something yourself:

```tsx
import { PortalAccentScope } from "alouette";

<RNModal transparent visible={visible}>
  <PortalAccentScope accent="danger">{overlay}</PortalAccentScope>
</RNModal>;
```

Both `StableAccentScope` and `PortalAccentScope` take `mode` to force light or
dark, and without an `accent` they keep the inherited one. `AccentScope` ignores
`mode` without an `accent`: pass `accent="neutral"` with it to force the mode alone.

### Ship a custom palette for the existing accents

An app re-colors the existing accents (`brand`, `danger`, `info`, `success`,
`warning`, `grayscale`) from a build script: `writeTheme` from
`alouette/theme-generator` (node-only, never imported by app code) writes the
palette CSS, an optional OKLCH overlay and the `themeVariables` map. The app
then imports `alouette/core.css` + its palette instead of `alouette/global.css`,
and passes **its own** map to `AlouetteProvider`. The accent set is fixed: this
re-colors accents, it never adds one. `brand-near`, `brand-far` and `brand-opposed` follow
`brand` by themselves.

```ts
// scripts/build-theme.ts
import { writeTheme } from "alouette/theme-generator";

writeTheme({
  outDir: "src",
  overrides: { brand: { type: "accent", hue: 300 } },
});
```

Output files, the CSS imports, `generateTheme` in memory and the `PaletteSpec`
parameters: [references/custom-palette.md](references/custom-palette.md).

### Tell categories apart: the accents that go with `brand`

`danger`, `warning`, `success` and `info` say how something **is**. To say **which** it
is (a category, a tag, a project, a kind of event), use the accents derived from
`brand`: whatever hue the theme chose, they go with it and with each other.

| Accent          | On the color wheel |                                   |
| --------------- | ------------------ | --------------------------------- |
| `brand`         |                    | the main one                      |
| `brand-opposed` | brand + 180°       | its opposite, the most contrasted |
| `brand-near`    | brand + 55°        | its neighbor                      |
| `brand-far`     | brand − 100°       | the other side                    |

Every component with an `accent` takes them, and `neutral` is the fifth:

```tsx
<Badge accent="brand-opposed">Research</Badge>
<Box accent="brand-near" className="surface">…</Box>
```

- Two colors: `brand` and `brand-opposed`. More: add `brand-near`, then `brand-far`, then
  `neutral` for the rest. There is no sixth: group, or rely on the label and an icon.
- The name is stable, the color is the theme's: store `"brand-near"`, never a hex.
- Always write the category: a color alone names nothing, and two of them are close to some
  readers.
- **One of them may be the color of a state.** There are four hues around the wheel and as
  many states: with the default palette `brand-far` is a green close to `success` and
  `brand-opposed` an orange close to `danger`, and a cyan `brand` has the very red of `danger`
  for opposite. `writeTheme` names such a pair. Then start with another one
  (`brand` and `brand-near`), or override it ([custom-palette](references/custom-palette.md)),
  and never put a category badge beside a state badge with the color as the only difference.
- A button keeps `brand` or a state, except the one that opens a category.

### Color a dot, a bar, a part: the marks

An accent is made for texts and grounds. A small shape without text takes the **mark** of
the accent, visible on the page and the cards of both modes, and told from the other
marks with a red-green color blindness too. Never `bg-accent` or `bg-border-sharp`.

```tsx
{
  /* in the scope of an accent */
}
<Box
  accent={tag.accent}
  className="keep-color size-[10px] rounded-full bg-mark"
/>;

{
  /* many marks: by name, without a scope around each */
}
<View className="flex-row gap-xxs">
  <View className="keep-color size-[10px] rounded-full bg-mark-brand" />
  <View className="keep-color size-[10px] rounded-full bg-mark-brand-opposed" />
  <View className="keep-color size-[10px] rounded-full bg-mark-neutral" />
</View>;
```

- A total cut in parts, and the legend of a chart, have their components, which take these
  classes: alouette-charts/SKILL.md.
- **Series** of a chart, in order: `bg-mark-brand`, `-brand-opposed`, `-brand-near`,
  `-brand-far`, then the rest added up in `-neutral`. A single series is `bg-mark-brand`. A
  color belongs to its series, so a filter does not hand it to another.
- **States** in a chart: `bg-mark-success`, `-warning`, `-danger`, with `-info` for what is
  neither good nor bad (running, open) and `-neutral` for what has no state (skipped).
  Never beside `bg-mark-brand*`, which may have the hue of one of them.
- **Write the name and the value** beside the mark, in `text-sharp` or `text-muted`: no text
  on a mark, none in its color. `bg-mark-neutral` is under 3:1 on purpose, so it is never the
  only color of a chart.
- Leave 2px of ground between two marks that touch.
- The ground is `screen`, `surface`, `highlight` or an accented card: not a solid one
  (`bg-emphasis`, a filled button), and in dark mode not the card of a `brightAccent`
  palette (`warning`), as light as the marks.
- To show which mark is being read, write its name and value, and put `bg-highlight-accent`
  under it, never an opacity on it. The chart then sits on a `surface`: on `screen` in light
  mode and on `highlight` in dark, that ground is the same color and shows nothing.
- `keep-color` holds the fill in forced colors and in print, which drop the grounds.
- Write the class in full: Tailwind does not find `` `bg-mark-${accent}` ``. From a stored
  accent, use `bg-mark` in its scope.

A shape of a DOM `<svg>`, a line for instance, takes `fill-mark-brand` or
`stroke-mark-brand`: on web only, in a `.web.tsx` if the app has a native build.
`react-native-svg` shapes take no class, so these colors cover no line on native.

A palette generated before 27.14 has neither these accents nor the marks: the accent around
is kept, with a warning in development, and a mark is invisible. Run the app's
`writeTheme` script again.

### Color format: OKLCH on web, hex on native

The default palette is sRGB hex on every platform. For more vivid accents on
wide-gamut screens, web can add the OKLCH overlay after it:
`@import "alouette/default-palette-oklch.css"`. Native never renders it.

## Common Mistakes

### HIGH Hardcoding raw Tailwind colors instead of tokens

Wrong:

```tsx
<View className="bg-blue-500">
  <Text className="text-gray-600">Hi</Text>
</View>
```

Correct:

```tsx
<Box accent="brand" className="surface">
  <Text className="text-accent">Hi</Text>
</Box>
```

Raw palette classes and hardcoded colors ignore the mode and the accent, and break
dark mode.

### MEDIUM Wrapping an accent-capable component in AccentScope

Wrong:

```tsx
<AccentScope accent="brand">
  <Text className="text-accent">Title</Text>
</AccentScope>
```

Correct:

```tsx
<Text accent="brand" className="text-accent">
  Title
</Text>
```

Reserve `AccentScope` for grouping several children or wrapping ones that don't
take the prop.

### HIGH Reading a token value in JS instead of applying a className

Wrong:

```tsx
import { useUnstableNativeVariable } from "nativewind";
const color = useUnstableNativeVariable("--color-accent");
<Text style={{ color }}>Hi</Text>;
```

Correct:

```tsx
<Text className="text-accent">Hi</Text>
```

On web nothing populates NativeWind's variable context, so the read comes back
`undefined`.

### MEDIUM Custom palette CSS paired with the default themeVariables

Wrong — importing a generated palette CSS but leaving `AlouetteProvider` on the
default map:

```tsx
// global.css imports core.css + ./palette.css, but:
import { themeVariables } from "alouette/defaultThemeVariables";
<AlouetteProvider themeVariables={themeVariables}>
  {/* app */}
</AlouetteProvider>;
```

Correct:

```tsx
import { themeVariables } from "./themeVariables"; // writeTheme output
<AlouetteProvider themeVariables={themeVariables}>
  {/* app */}
</AlouetteProvider>;
```

The CSS drives web, the map drives native: both must come from the same
`writeTheme` call. The default map type-checks, so the mismatch shows **only on
device**.

### MEDIUM Expecting var() chains to resolve on native

Wrong:

```css
--color-accent: var(--color-brand);
```

Correct:

```css
--color-accent: #2563eb;
```

NativeWind cannot follow a variable that points at another variable on native.

### MEDIUM Using AccentScope for an accent that toggles at runtime

Wrong:

```tsx
<AccentScope accent={hovered ? "danger" : undefined}>
  <RowContent />
</AccentScope>
```

Correct:

```tsx
<StableAccentScope accent={hovered ? "danger" : undefined}>
  <RowContent />
</StableAccentScope>
```

Setting or unsetting `AccentScope`'s `accent` remounts the subtree and drops the
focus from any input inside. Prefer it when the accent is fixed.

## References

- [Token catalog](references/tokens.md) — color, spacing, radius and shadow token names.
- [Custom palette](references/custom-palette.md) — `writeTheme`, the generated files and `PaletteSpec`.

See also: alouette-typography/SKILL.md — color tokens are applied through Text.
