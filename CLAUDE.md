# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm storybook          # Start Storybook dev server (main development workflow)
pnpm build              # Build all packages (rollup + type definitions)
pnpm watch              # Rebuild on changes
pnpm lint               # oxfmt + oxlint + ESLint
pnpm test               # Run unit tests (vitest, from the repo root)
pnpm -C ./packages/storybook-native-app test:e2e # Run storybook stories tests
pnpm tsc                # TypeScript check
pnpm --filter docs-site build # Build the documentation site, which checks its links
```

**Never start Storybook itself** (`pnpm storybook`, `storybook dev`, `expo start`, etc.) or any other long-running dev server — verifying stories/UI in the running app is the user's job. Running the Storybook **test suite** (which executes story `play` functions headlessly) is fine and encouraged to verify story changes.

The play-function suite lives in the Storybook app, not the root `pnpm test` (root runs the vitest unit tests under `packages/alouette`). Run it from that package in browser mode:

```bash
pnpm -C ./packages/storybook-native-app test:e2e   # all stories
pnpm -C ./packages/storybook-native-app test:e2e Radio   # filter by file
```

You can't visually validate rendering — only behavior via `play`. Styling/material looks are the user's to confirm.

A PR changing how a component looks or moves embeds screenshots or recordings of its stories: invoke the `pr-screenshots` skill.

The bar is a design system other apps ship: a visual change is done when the
component looks right in every state the change reaches, not when the reported
symptom is gone or a `play` passes. A defect a capture shows (an element
orphaned by a wrap, an uneven gap, a misalignment, text breaking or clipped
badly) is fixed, never shipped as a "known limitation". When the layout engine
cannot render the design cleanly, change the design — truncate, regroup,
restructure, following how sibling components already solve it — rather than
the compromise.

Verify with one deliberate pass: `pnpm tsc`, then `eslint` scoped to the files you changed, then the single relevant test. Don't re-run a check to re-confirm a pass or to isolate output you could have parsed the first time.

Run a single unit test file:

```bash
pnpm test run packages/alouette/src/config/utils/colorContrast.test.ts
```

## Breaking changes

A change that breaks a consumer (a removed or renamed export, prop or token, a
changed prop signature, a palette that must be regenerated) is documented in
the shipped `alouette-migration` skill in the same commit: in
`packages/alouette/skills/alouette-migration/references/<next major>.md`, under
`## To <next major>.0.0` (`package.json` holds the last released version), with
a before/after example. A new major creates that file and its row in the
skill's table. A deprecation or a recommended replacement that breaks nothing
goes in the current major's file, under `## Within <major>.x — …`. The commit is marked `!`
(`feat(alouette)!: …`) and carries a `BREAKING CHANGE:` footer naming what
breaks and what replaces it, never a plain `feat`.

## Architecture

pnpm workspaces monorepo:

- `packages/alouette` — Core design system library
- `packages/alouette-dnd` — `ReorderableList` (`alouette-dnd/reorderable-list`, one entry per component), apart from the core for dnd-kit, which is web only: `ReorderableDragScope.web.tsx` and `ReorderableRowFrame.web.tsx` hold all of it, and native moves the rows with buttons. dnd-kit reorders the DOM during a drag, ahead of React: what depends on a row's place or on the drag is styled in CSS (`not-first:`, `data-dnd-dragging:`)
- `packages/alouette-editor` — Markdown and code editors, apart from the core for their CodeMirror dependencies. CodeMirror needs a DOM: `X.web.tsx` is the editor, `X.tsx` a plain `TextArea` for native, `X.shared.ts` their props. `useCodeMirror.tsx` holds what the editors share, `src/codemirror/` what does not need React. `src/editor-colors.css` is generated from `scripts/editorColors.ts` (`pnpm --filter alouette-editor build:css`)
- `packages/alouette-file-tree` — `FileTree`, `FileOutline` and `FileTypeIcon`, apart from the core for `@pierre/trees`, which draws the tree on web, in a shadow root: `FilesView.web.tsx` loads it, `FileTreeView.tsx` drives its model, `fileTreeStyle.ts` hands it alouette's tokens as custom properties, which cross the root where classes do not. It is loaded by an `import()` of the library itself, since a package entry is built as a single file. The rows keep the constant height the library virtualizes: the space over a folder (`xxs`) is taken inside its own. The search field is alouette's `InputSearch`, never the library's. `FileList.tsx` is the native form, and on web the one for paths a tree cannot hold. `FileOutline` (files in the order given, by group) is alouette's own rows on both platforms, without the library: `useOutlineNavigation.web.ts` holds its keys and scrolls to the selected row
- `packages/alouette-files` — `FileInput` and `ImagePicker`, apart from the core for `expo-document-picker` and `expo-image-picker`. One entry per component (`alouette-files/file-input`, `alouette-files/image-picker`, no root entry), so an app installs only the native module it uses. `useDocumentPicker` / `useImageLibrary` open the system's picker on native and `useBrowserFilePicker` on web, `useFileDrop.web.ts` is the drop zone, `admitFiles.ts` applies the rules (type, size, count) wherever the files come from
- `packages/alouette-markdown` — `Markdown`, apart from the core for its parser, `@tanstack/markdown`. `src/document/` is without React: only `parseBlocks.ts` and `isLinkDefinition.ts` call the parser, and the first gives the tree of `nodes.ts`, which the components draw. The text is cut into closed blocks (`scanLines.ts`, which follows the rules of the parser and changes with them), each one a memoized `MarkdownPiece`, so a text being written parses only its last one, made presentable by `settleMarkdown.ts`. The parser gives no position in the source: `findTasks.ts` locates a task by toggling boxes and parsing again. Nothing in a text acts by itself: links, images and tasks go through the app's functions
- `packages/alouette-icons` — Auto-generated Phosphor icons integration
- `packages/storybook-native-app` — Development playground / documentation
- `packages/docs-site` — The documentation site: Rspress, whose `theme/` is an application of alouette. `scripts/generate.ts` writes its guides from `packages/alouette/skills`, so a guide is edited in its skill; only `website/index.md` and `website/components/` are written by hand. Every exported component has a page, which the build checks: load the `docs-site-page` skill to write one. Its example is a file of `src/examples/`, its variants a story (`StoryExample`), its props the types and their JSDoc (`generated/props/`), so the JSDoc of a public prop is public documentation. alouette is resolved to its sources: no build needed. Every page is prerendered, so the theme must render without a DOM, and is also published in markdown: a component with no text of its own renders it under `import.meta.env.SSG_MD`. `docs-site.yml` deploys it to GitHub Pages from main

### Two Storybooks, one story set

`storybook-native-app` runs **two** Storybooks over the same
`packages/{alouette,alouette-dnd,alouette-editor,alouette-file-tree,alouette-files,alouette-markdown}/src/**/*.stories.tsx`, from separate config directories:

|            | `.storybook/` (Vite)                                                  | `.rnstorybook/` (React Native)                                     |
| ---------- | --------------------------------------------------------------------- | ------------------------------------------------------------------ |
| framework  | `@storybook/react-vite`                                               | `@storybook/react-native` (on-device UI, via `src/App.tsx` → Expo) |
| run        | `storybook dev` / `pnpm storybook`                                    | `expo start` — iOS, Android **and Expo web**                       |
| play tests | `pnpm -C ./packages/storybook-native-app test:e2e` (headless browser) | none                                                               |
| addons     | `addon-docs`, autodocs, `DocTemplate`                                 | the `ondevice-*` addons                                            |

The React Native one is not native-only — Expo web runs it through
react-native-web — so **the two previews must stay in sync**. Both declare the
same `colorFormat` global and pass the same `parameters.alouette.themeVariables`
(the default sRGB map); `AlouetteDecorator` **requires** that parameter and
throws without it. `colorFormat` starts at `srgb` in both, which is what an
actual device can render — React Native's color parser has no `oklch()`. Only
the Vite preview acts on the global (it toggles the overlay stylesheet); the RN
preview declares it for parity and always renders the hex palette.

**When editing `.storybook/preview.tsx`, make the same change in
`.rnstorybook/preview.tsx`** (decorators, parameters, globals). Only the
framework-level config legitimately differs: Vite/docs setup, the `ondevice-*`
addons, and the OKLCH overlay toggle (Vite `?inline`, see below) — so Expo web
always renders sRGB.

### Styling stack

Before writing or restyling a component, load the **`alouette-styling`** skill
(`packages/alouette/skills/alouette-styling/SKILL.md`, symlinked into
`.claude/skills/`): the design principles, `tv()` variants and `slots`,
`className` over inline `style`, and pixel sizes as arbitrary values.

A `tv()`'s `base` holds only what every variant keeps. A property one variant
cancels (`gap`, padding, border) goes on each variant instead — never in `base`
with a neutralizing `gap-0` / `p-0` in the variant that opts out.

A `tv()` variant is only for a class set the **caller cannot write**: one keyed
on internal state (`selected`, `disabled`, `loading`) or one that fans out across
`slots` / interaction states (`PressableBox`'s `variant`). A variant whose
branches are classes the caller could type verbatim is an alias — expose it
through `className` instead, because a prop cannot take a breakpoint prefix.
A component whose only job is default classes is an alias too, which is why
`Surface` was removed in favour of `<Box className="surface">`. Surfaces are
styled with `bg-*` / `shadow-*` and the `@utility` classes in `build-css.ts`:
`surface` (the card: `overflow-hidden bg-surface shadow-s surface-md transition-colors duration-fast`), `lowered`
(ground + inset shadow), `surface-{xxs,xs,sm,md,lg}` (padding + radius as one
class, so surfaces of a size match), `surface-flat` (the same card with a
`border-border-muted` hairline instead of the shadow, used instead of `surface`
for a card inside a card or a dense grid — `Message`'s own `flat` variant is not
a surface and stays separate) and `surface-popover` (the panel of `Menu`,
`Select`, `FilterableSelect`, `InputTextAutocomplete`, used instead of `surface`). A pairing that
must stay consistent is a utility, and a role repeated across components gets
one utility for the role. Each new utility gets a class group in
`core/twMerge.ts` listing what it replaces when written after — never listed as
a conflict of the single classes, which override it by stylesheet order (the
multi-declaration utilities sort first). Components
that accept a `className` merge it with the shared `core/twMerge.ts`, or through a
`tv()` imported from `core/tv.ts` (tailwind-variants' lite `tv` with that
`twMerge` injected; tailwind-variants' own `tv`, `cn` and `twMerge` merge with
its built-in tables and are a lint error), never by string concatenation —
tailwind-merge does not know the named spacing scale or the custom utilities
without it.

This project uses **NativeWind v5**. Tailwind classes via `className`; animations are CSS `@keyframes` + `--animate-*` tokens, run on native via Reanimated. Define **structural** tokens/keyframes (type/radius/shadow/spacing/animation, fonts, utilities) in `packages/alouette/scripts/build-css.ts`; define **color** palettes in `packages/alouette/src/theme-generator/paletteSpecs.ts`. Regenerate with `pnpm --filter alouette build:css` — never edit the generated CSS (`global.css`, `core.css`, `default-palette.css`, `default-palette-oklch.css`) directly.

A transition names one of the easings of `build-css.ts`: `ease-standard` for a change of state on screen, `ease-enter` for what arrives, `ease-exit` for what leaves. Never `ease-in` on a state change: it shows nothing for the first third of it.

Reduced motion zeroes the motion tokens (`--motion-duration-*` behind the `duration-*` utilities, `--default-transition-duration`, `--animate-*`): from a `prefers-reduced-motion` block in `core.css`, which react-native-css evaluates on native too. So motion uses those tokens, never `motion-reduce:` / `motion-safe:` or an arbitrary `duration-[…]`, and motion driven from JS (a timer, a Reanimated `withTiming`, a native `animationType`) reads `useReducedMotion()`.

Three traps of native motion, none of which the web shows:

- A view whose class gains or loses an `animate-*` after its first render has its children remounted (a field loses the focus). Give it `will-change-animation` from the start, or a `key` that changes with the animation.
- An `--animate-*` token with a fill mode spells out the delay and the count (`0s 1 forwards`), or react-native-css drops the animation (`animateTokens.test.ts`).
- A ground that fades in never starts from `bg-transparent`, a transparent black: it goes through gray. It starts from its own color at no opacity (`interactive-soft-pressable`).

`build:css` writes a split output: `core.css` (structural; its only colors are the `--shadow-*` layers, as `var()`s of the palette's shadow tokens with the legacy hex as fallback, so an older generated palette keeps its shadows), `default-palette.css` (the default palette in sRGB hex — `@theme` color defaults + the `.<theme>` blocks (two modes and `.system`, for the base and each accent), the latter behind a web-only `@supports` so native never compiles them), `default-palette-oklch.css` (the optional wide-gamut overlay: the same tokens as `oklch()` behind `@supports`), `global.css` (aggregator `@import`ing core + the sRGB palette, **not** the oklch overlay — that stays an explicit extra import), plus `defaultThemeVariablesSrgb.ts`, `animationDurationsMs.ts`. Color generation lives in the shipped, exported `src/theme-generator/` module (`generateTheme`, `writeTheme`, `createColorScale`, `tokenScaleMap`, `paletteSpecs`); `build-css.ts` is a thin driver that calls `generateTheme()` for the default palette. An app generates its own palette the same way, from its own build script: `writeTheme({ outDir, overrides })` (node-only, from `alouette/theme-generator`) writes `palette.css` + `themeVariables.ts` (hex) and `palette-oklch.css` (the opt-in wide-gamut overlay, skipped by `srgbOnly`; CSS only — the map has no oklch counterpart since web never reads it); the app then imports `alouette/core.css` + its palette CSS and passes the generated map to `<AlouetteProvider themeVariables={...}>`. `generateTheme(overrides)` → `{ css, oklchCss, themeVariables, oklchThemeVariables, warnings, notes }` is the in-memory form for an app that writes the files itself.

### Color format: OKLCH on web, hex on native

Every palette is computed in OKLCH and serialized twice: **sRGB hex** (what native renders — React Native's color parser takes hex/rgb/hsl/hwb only, never `oklch()`) and **OKLCH with display-p3 chroma headroom** (what web renders — same lightness/hue ramp, more vivid accents on wide-gamut screens). The two live in separate CSS files so oklch stays opt-in: the palette CSS holds the hex declarations, and the `-oklch.css` overlay re-declares the same variables in OKLCH inside an `@supports (color: oklch(0 0 0))` block — additive, and the react-native-css compiler drops the feature query and keeps the hex.

The web Storybook has a `colorFormat` toolbar global (sRGB / OKLCH, default sRGB so what is reviewed matches native). It is a **CSS-only** switch, because web resolves tokens from the palette CSS and never from the `themeVariables` map: `src/global.css` imports only `default-palette.css`, and `.storybook/preview.tsx` keeps the overlay in a **disabled `<style>`** (imported with Vite's `?inline`, appended to `<head>` after `global.css` so it lands last in `@layer theme`) that a decorator enables when the global is `oklch` — a `<style>`, not a `<link>`, because a link's `disabled` is unreliable until its sheet loads. There is no native counterpart: `oklch()` is unrenderable on device, so `AlouetteDecorator` always passes the hex map through. The `ColorFormatSrgb` / `ColorFormatOklch` stories in `themes.stories.tsx` assert the computed accent is `rgb(...)` vs `oklch(...)`.

### Accents derived from `brand`, and marks

`brand-near`, `brand-far` and `brand-opposed` (`theme-generator/brandRelations.ts`) tell categories apart, where the states say how something is. They sit at fixed angles from the `hue` of `brand` on the OKLCH wheel, on the ordinary accent ramp, its chroma tamed around the violet blues and the limes so the four weigh the same, and never as soft as a soft `brand`. An override replaces the derived one.

Each accent has a **mark** (`theme-generator/markColors.ts`), the fill of a small shape without text: `bg-mark` in its scope, `bg-mark-<accent>` by name in the base themes (`bg-mark-neutral` for the grayscale). A mark is no step of a scale: it clears 3:1 on the neutral grounds and stays apart from the marks of its set, with protanopia and deuteranopia too. The angles being exact, lightness does it: from a table indexed by the hue of `brand`, found by `scripts/search-mark-lightness.ts` (run it again after changing an angle, the chroma or the neutral mark), or for a hue the theme chose, from the closest lightness that works. `markColors.test.ts` checks the 360 hues. `generateTheme` returns as `warnings`, which `writeTheme` prints, what an override left too close, and as `notes` a derived accent that came out as the color of a state: never an error, a brand is not negotiable. The OKLCH overlay writes the same marks, without the display-p3 chroma of the accents.

A palette generated before 27.14 has neither: its themes are optional in `ThemeVariablesMap`, and `ScopedTheme` keeps the accent around and warns (`useMissingAccentWarning`). So a component of the library never uses a mark or a derived accent by itself: every app would have to regenerate its palette, a breaking change.

### Charts

Charts are plain views in `ui/data/`, in the core: a package of its own is for a dependency to keep out of apps. They take `ChartSeries` (`chartSeries.ts`), the array the app also gives to `ChartLegend`, so that a name, a color and an order are written once; the first series is nearest to the baseline, and first in the legend. The app names the color, as a `bg-mark-*` class; the key and the mark add `keep-color`.

A chart has a name that says its result, or is `aria-hidden` beside a text that says it. Its marks are read one at a time through `useMarkReading`, never with a `Tooltip` or a Tab stop each: a `grid` of one row on web, one `adjustable` element on native, whose mark read is written under the chart by `MarkReadingOutput`. The mark read keeps its color (no opacity, no ring): `BreakdownBar` makes it grow.

### Component organization

Components live in `packages/alouette/src/ui/` organized by category:

- `actions/` — buttons, clickable elements
- `containers/` — layout containers (Box, Popover, Modal)
- `feedback/` — messages, alerts
- `inputs/` — form controls
- `layout/` — page-level layout
- `primitives/` — base components (View, Text, Icon, ScrollView)
- `stacks/` — Separator (arrange with `<View className="flex-row …">`)
- `story-components/` — Story, StoryGrid helpers for Storybook only

### Platform handling

Files with `.web.ts` / `.web.tsx` override the base file on web. Dual build output targets web (ES) and React Native (CJS/ES) via conditional package exports.

### Icons

Import icons from `alouette-icons/phosphor-icons/GlyphName`: one module per glyph exporting its three weights (`GlyphNameRegularIcon`, `GlyphNameDuotoneIcon`, `GlyphNameFillIcon`), each a `/*#__PURE__*/` call to the platform-resolved `alouette-icons/createIcon`, so a bundler that tree-shakes keeps only the weights used (Metro keeps the whole module). The package is auto-generated via `packages/alouette-icons/scripts/generate-phosphor-icons.mjs` — do not edit generated files manually.

# Text styling

`<Text>` has no variant props — style entirely via `className`.

`<Paragraph>` is `<Text>` with `role="paragraph"` (a `<p>` on web) and selectable
content: prose only, one or more sentences whose children are inline. A label, a
heading, a stat, a URL or any single value stays a `<Text>` even alone on its
line, and a value with its own component keeps it (`Code`, `CodeBlock`,
`ExternalLinkText`).

- **Family + weight** (one combined utility — do NOT use standalone `font-bold` / `font-extrabold` / `font-normal`):
  - `font-body`, `font-body-bold`, `font-body-extrabold`
  - `font-heading`, `font-heading-bold`, `font-heading-extrabold`
  - `font-mono`, `font-mono-bold`, `font-mono-extrabold`

  `<Text>` defaults to `font-body text-base`, so plain body text needs no family nor size class. A `Text` nested in another `Text` skips its `font-body text-base text-sharp` defaults and inherits what it does not set (`TextAncestorContext`: RN's own on native, which a `View` resets; an alouette context on web, where CSS inheritance crosses a `View`). On React Native, bold/extrabold are distinct font files (e.g. `SoraBold`) — a standalone `font-weight` has no effect, which is why weight is baked into the family utility.

- **Size** (standard Tailwind `text-*`, font-size only):
  `text-xs` 12px · `text-sm` 14px · `text-base` 16px · `text-lg` 18px · `text-xl` 24px · `text-2xl` 32px · `text-3xl` 40px · `text-4xl` 48px · `text-5xl` 64px · `text-6xl` 80px. The same on native: `withAlouetteConfig` sets the rem to 16, where react-native-css counts 14

- **Color**: `text-sharp`, `text-muted`, `text-accent`, `text-on-accent` (+ `-muted`, `text-disabled-*` variants)

```tsx
<Text className="text-base">Body</Text>                           {/* font-body is the default */}
<Text className="font-heading-extrabold text-4xl">Title</Text>
<Text className="font-mono text-xs text-muted">Code</Text>
```

Color tokens: the token→scale-step mapping is `src/theme-generator/tokenScaleMap.ts` and the accent hue params are `src/theme-generator/paletteSpecs.ts`; then run `pnpm --filter alouette build:css`. Do not edit the generated CSS directly.

# Theming and accents

Themes are sets of CSS variables (for the `light`, `dark`, `light_brand`, `dark_info`, etc. theme names) applied by Alouette's `ScopedTheme`. Child components always use **base tokens** (`bg-surface`, `text-accent`, `border-muted`, etc.) and inherit the correct values from the nearest `ScopedTheme`. The two platforms get there differently:

- **web** (`ScopedTheme.web.tsx`) — renders a `display: contents` element carrying the theme name as a **className**, and the generated palette CSS resolves it. The `.<theme>` blocks declare their variables on the themed element only, so proximity comes from custom-property inheritance: an element's own declaration always beats an inherited value, so **the closest theme class wins** for its subtree, regardless of block order in the file. Never re-add a descendant selector (`.light *`) to those blocks — every themed ancestor would then match a nested element at equal specificity and the _last block in the file_ would win instead of the nearest theme (`generateTheme.test.ts` guards this).
- **native** (`ScopedTheme.tsx`) — pushes the theme's resolved variables through NativeWind's `VariableContextProvider`, from the `themeVariables` map. JS token reads (`useColorVariable` / `useColorToken`, for SVG tint, native `Switch`, `placeholderTextColor`) go through NativeWind's variable context and are therefore **native-only paths** — internal ones: neither hook is exported from `alouette`, and every web equivalent styles through CSS. `AlouetteProvider.web.tsx` accordingly ignores `themeVariables` altogether.

Because native never uses the class mechanism, the `.<theme>` blocks are emitted inside `@supports (display: contents)` — a query the react-native-css compiler cannot evaluate, so it drops the whole block and only the `@theme` defaults reach the native bundle (the same trick as the oklch overlay). `theme-generator/nativeCompile.test-skip.ts` compiles the real palette through react-native-css and asserts this, but is **currently disabled** (the `-skip` suffix keeps it out of the run).

Both maps and CSS come from `generateTheme()`; the map is injectable at runtime via `<AlouetteProvider themeVariables={...}>` (`NativeThemeVariablesContext`) so a BYO-palette app can swap it.

A `system` / `system_{accent}` theme follows the OS. On web it is resolved **in CSS**, never in JS: its blocks hold the light tokens, then the dark ones under `@media (prefers-color-scheme: dark)`, with `:root:has(.system)` for `html`/`body`. The prerendered HTML and the hydration render are therefore identical, and an app passes its stored `ColorModePreference` to `ScopedTheme` as is (`AlouetteProvider` applies `system`) — resolving it first with `useResolvedColorMode` renders `light` on the server and flashes. The explicit `.light*` / `.dark*` blocks stay outside the media query. `ThemeContext` holds the theme unresolved, so `AccentScope` and the other scopes derive `system_{accent}` from it (`useCurrentColorMode` / `useCurrentScopedTheme`, internal), while `useCurrentMode` / `useCurrentTheme` resolve `system` through `useSystemColorMode` — a `useSyncExternalStore` on `matchMedia` whose server snapshot is `light`, so JS reads are hydration-safe. Native resolves `system` with `useColorScheme` in `ScopedTheme`.

Accent blocks in the CSS are partial (only the tokens the accent redefines) and inherit the rest from the nearest ancestor theme class, while the `themeVariables` map is fully merged per theme. `AccentScope` derives the accent theme from the current mode, so the two agree — except for a forced-mode scope (`<AccentScope mode="light">` under a `dark` ancestor), where web keeps the dark base tokens and native does not.

## Sub-theme roots

A component that introduces an accent wraps its children in `<AccentScope accent={accent}>`. This reads the current color mode from `ThemeContext` (via `useCurrentColorMode()`, unresolved) and applies the correct `light_{accent}`, `dark_{accent}` or `system_{accent}` theme through `ScopedTheme`.

```tsx
// Sub-theme root pattern
import { AccentScope } from "../containers/AccentScope";

interface MyComponentProps {
  accent?: Accent;
}

function MyComponent({ accent }: MyComponentProps) {
  return (
    <AccentScope accent={accent}>
      {/* children use base tokens — bg-surface, text-accent, etc. */}
    </AccentScope>
  );
}
```

Existing roots: `Button`, `Message`, `Box` (when `accent` prop is set), `GradientScrollView`.

A component that must always render accented (`Button`, `Badge`, `Avatar`,
`CircularProgress`, `LinearProgress`) never defaults `accent = "brand"` — that
re-scopes to brand and overrides an ancestor's accent (a `Modal`'s footer
buttons). It resolves the prop with `useAccentOrInheritedOrBrand(accent)`
(`core/ThemeContext.ts`): the nearest scope's accent, brand only outside one.

## Native constraint: no CSS variable chains

On native, NativeWind resolves CSS variables at render time from a lookup table — it cannot follow `var(--color-x)` references inside another variable's value. Sub-theme classes therefore use **hardcoded hex values** (not `var()` references). This is why sub-themes are `light_info`/`dark_info` (two separate entries per mode) rather than a single `accent-info` theme with `var()` indirections. `theme-generator/buildTheme.ts` enforces this — it resolves every token to a concrete color before emitting.

## CSS token changes

Edit `packages/alouette/scripts/build-css.ts` (structural tokens) or `src/theme-generator/paletteSpecs.ts` / `tokenScaleMap.ts` (colors), then run `pnpm --filter alouette build:css`. Never edit the generated CSS (`global.css`, `core.css`, `default-palette.css`) directly.

# Interactive controls and depth

## Draw pressable states from the `interactive-*` tokens — prefer composing `PressableBox`

A pressable/interactive surface must source its rest/hover/press/disabled
appearance from the `interactive-*` token families, never from static tokens like
`bg-surface` / `border-muted` (those give no affordance). Prefer composing
`PressableBox` (`src/ui/actions/PressableBox.tsx`) — it wires the full state set
plus the `focus-ring` and `AccentScope`. This is how `Button` and
`IconButton` are built, so use its `variant`:

- `tonal` (default) → `bg-interactive-tonal-{pressable,hover,active,disabled}` + `shadow-s`, text `text-on-tonal`.
- `filled` → `bg-interactive-filled-{pressable,hover,active,disabled}`, flat (no shadow), text `text-on-accent`.
- `outlined` → `border-interactive-outlined-{pressable,hover,active,disabled}`, text `text-sharp`.
- `soft` → no border, no ground at rest, filling on `hover`/`active` with `bg-interactive-soft-*`. That family is a **surface tone**, not the accent, so a `PressableBox` composed on it keeps its label's own color — never add a `group-hover:text-on-accent` flip to it. Used where a border tint reads as noise: the `AppHeader` pressables and `MenuItem` rows. `Button` and `IconButton` are the exceptions, having no ground to carry the accent: the soft `Button` is a text button whose label is `text-accent` and underlined, and the soft `IconButton` glyph turns `text-accent` on `group-hover`/`group-focus-visible`/`group-active` (and under a forced state).

Pressables joined side by side (`SplitButton`'s main button and caret) pass
`raised={false}` and the group casts the one `shadow-s`: each segment's own
shadow would fall on its neighbor at the joint. They ring `"inset"` for the same
reason, an outer ring passing under the adjoining segment.

Pass `role`/`aria-*` through `PressableBox` (they override its default
`role="button"`). A selection indicator inside a pressable (the radio ring, the
checkbox box) is a **foreground**: it takes the accent's
`interactive-{pressable,hover,active}` family, selected or not, driven by the
`group` on the pressable (`group-hover:` / `group-focus-visible:` /
`group-active:`).
Never the `interactive-filled-*` grounds — in dark mode the filled hover is the
tonal hover ground itself, so the ring vanishes. It keeps the option's accent
even in an unselected card that has dropped to the neutral theme
(`SelectionIndicatorAccentScope`). A bare `Radio` / `Checkbox` row wears the
`soft` grounds (`selection/selectionRowVariants.ts`), and its indicator alone
takes the press (`group-active:translate-y-px`), so the label never moves.

The neutral `interactive-{hover,active,pressable,muted}` tokens are **foreground**
(icon/text) colors, not backgrounds; the `interactive-tonal-*` and
`interactive-filled-*` tokens are the grounds.

Never make a display-only component interactive by wrapping it: see
"Interactivity is a component, never a wrapper" in the `alouette-styling` skill.

## The secondary action is neutral `soft`

Beside a primary action, the secondary one (Cancel, Dismiss, Discard) is
**`accent="neutral" variant="soft"`**: a neutral text button, with no ground and
no shadow to compete with the primary. `accent="neutral"` alone is not enough —
a neutral `tonal` button keeps its ground and shadow, so the pair reads as two
equal choices, and on a white `bg-highlight` ground (the `Modal`/`AlertDialog`
panel, the `AppHeader` bar) that ground is the same white and dissolves. Never
`outlined` either: it draws a frame that competes with the primary.
`AlertDialog`, `useFormEditorModal` and the header "Sign up" all follow this.

`accent="neutral"` on its own is the neutral tonal button — the same material
as an accented one, on the grayscale palette — for a lone action that must not
carry the accent: a `Menu` trigger, a `Modal` footer's single "Close", a button
on an accented surface.

`tonal` works because the button is **lighter than the page it sits on**: its
ground is a **tone** of the theme rather than the accent's fill — the card steps
when neutral (light 1 → 2 → 3, dark 6 → 7), the accent's own pale steps in light
mode (2 → 3 → 4, starting at its `surface`) and its own dark ground one notch
under the filled ground in dark mode (6 → 7), since dark has no pale end to tint.
The hue is therefore carried by the ink, **`text-on-tonal`** (label, icon and
caret alike), because a light tint carries the hue poorly: any red pale enough to
take dark ink reads as pink. So in light mode `on-tonal` is the accent itself
(`#92091A` on a danger button) and the ambient sharp ink when neutral; in dark
mode, where the ground already _is_ the accent, it stays sharp — an accent ink
there would be a tint of the color under it (~4:1). `muted` is too dim for either
ground, so secondary `text-muted` copy on it belongs on a neutral one only.

`filled` is the accent's own fill, flat, under the `text-on-accent` label —
for the one action that must dominate; the other action beside it is
neutral `soft`. The neutral theme is **an accent, not the absence of
one**, and its fill is the sharp ink turned into a ground: `#262626` in light
mode (11 → 10 → 9) and `#F2F2F2` in dark (10 → 11 → 9), so a neutral `filled`
button is black with a white label in light mode and white with a dark label in
dark. `on-accent` therefore flips in the neutral dark theme only (colored
fills keep white ink), and the neutral `enabled` ground (`Avatar`, `Badge`
`solid.enabled`, `BrandLogo`, the web `Switch` track) follows the same pair.
The pale neutral ground is `tonal`'s — do not reinvent it on the filled tokens.

```tsx
<Button accent="neutral" variant="soft" text="Cancel" onPress={close} />
<Button text="Save" onPress={save} />

<Button accent="neutral" variant="soft" text="Dismiss" onPress={close} />
<Button variant="filled" text="Save and close" onPress={saveAndClose} />
```

**On an accented surface** (`<Box accent className="surface">`, a
`GradientBackground`) a `tonal` pressable is always `accent="neutral"`: in light
mode an accented `tonal` ground is the accented `surface` step itself, so it
dissolves into it. An accented action there is `filled` or `soft` —
`EditableSection` with an `accent` defaults its edit button to `soft`. What
counts is the ground, not the theme: a neutral ground inside an accented theme
(`bg-highlight`, which is grayscale-only — the `Modal`/`AlertDialog` panel) keeps
an accented `tonal` button, which is why `AlertDialog`'s confirm stays `tonal`
(its Cancel is neutral `soft`). A neutral `soft` footer button is only ever the
secondary action beside a primary one: a `Modal` footer never holds a lone
`soft` button — a single "Close" is a plain `tonal` `<Button>`.

`useGroundWarningRef` (`core/`) warns of exactly that, on web and outside
production: native has no computed style, so the hook is a no-op there. It
compares computed grounds as the element mounts, or once its entrance is over,
and says nothing of a hidden one:

- a `tonal` `PressableBox` at rest on its own ground (`TonalGroundWarning` in
  `PressableBox.stories.tsx`);
- a `SegmentedBar` on a `lowered` ground, where its track dissolves
  (`TrackGroundWarning` in `NavBar.stories.tsx`);
- the selected row of a `SidebarNav` on a `bg-highlight` panel
  (`SelectedRowGroundWarning` in `SidebarNav.stories.tsx`);
- a `lowered` `Box` (so a default `CodeBlock`) inside a raised surface: `lowered`
  goes on the screen, `surface-flat` in a card or a dialog
  (`LoweredPanelWarning` in `Surface.stories.tsx`). A `screen` or `lowered`
  ground in between ends the search. The track of a control is its own
  material: `SegmentedBar` is not a `Box` for that reason.

`accent="neutral"` is accepted by `Button`, `IconButton`, `PressableBox`,
`PressableListItem` and `CircularProgress`, on top of the scope components. It
resolves to the plain mode theme, so it also drops an accent inherited from an
ancestor.

Besides the neutral secondary action, `soft` is for rows and bars that must not
carry a border (`AppHeader` pressables, `MenuItem`) and for an icon-only control
inside a component's own frame (`Modal`'s close, `Message`'s dismiss,
`FormFieldArray`'s remove); `outlined` has no default use —
reach for it only when a design explicitly calls for an outline.

## `activeIcon`: the glyph may change weight on interaction

`Button`, `IconButton`, `MenuItem` and the `SegmentedItem` family (`NavBarItem`,
`Tab`, `RadioButton`) take an optional `activeIcon` beside `icon` — normally the
duotone twin of the same Phosphor glyph. It renders while the pressable is
hovered, focused or pressed, and permanently while the item is selected (the
current `NavBar` page, the selected `Tab`, the checked `RadioButton`). This is an
accent on top of the affordance, never a replacement for it: the rest/hover/press
appearance still comes from the `interactive-*` tokens.

The segmented family alone adds `activeAccent`: an accent for the swapped-in
glyph, so it changes color as well as weight. It has to reach the icon through
`text-accent` — the resting tints (`text-sharp`, `text-muted`) are
grayscale-only tokens that an accent theme never redeclares, so an `AccentScope`
around an icon that keeps its base tint is inert. `InteractiveIcon` applies both
together, the same pairing as `Button`'s terminal icon.

`InteractiveIcon` (`src/ui/primitives/InteractiveIcon.tsx`, exported) holds the
whole mechanism — two stacked glyphs cross-fading on `opacity`, driven by
`group-hover:` / `group-focus:` / `group-active:` off the enclosing pressable, so
it only works inside one carrying `group` (`PressableBox` and `SegmentedItem`
both do). Never hand-roll the swap with a JS hover state: it would re-render the
row, cover hover only, and leave the keyboard out. With no `activeIcon` the
component returns a bare `Icon` — no wrapper, no DOM change, so existing geometry
assertions are untouched. The opacity classes live on the wrapping `View`s and
never on `Icon`, which drops its `className` on native and reads only the `text-*`
tint from it.

## Carets and counts move through one component each

A trigger that opens a panel draws its caret with `MenuCaret`
(`primitives/`), which turns while the panel is open. A number that changes in
place is a `CountText`: the new value rises as it grows and drops as it shrinks,
and one there from the mount stands still.

## Depth: inset track + emphasis element

Build depth by pairing a lowered container with a raised child, as `Switch` does:
track = `bg-lowered` + `shadow-lowered`; raised element (thumb / selected segment)
= `bg-surface` or `bg-emphasis` + `shadow-s`. Reach for this material for segmented
controls, toggles and selection surfaces instead of a bordered box with a flat
fill.

`emphasis` is the accent-aware fill for that child (`SegmentedItem`'s selected
chip, `ConnectionState`'s bar), and its label is `text-on-emphasis`. It is **not**
the filled button ground: an element standing out of a track has to be lighter
than the track under it, so the neutral `emphasis` stays a card step in both
modes while the neutral filled button takes the sharp extreme (black in light,
white in dark). That is why the two are separate tokens, each with its own
ink: `text-on-emphasis` (dark ink on a neutral chip, white on an accented one)
and `text-on-accent`. The token is
named for the emphasis it carries, not for elevation: `surface` and `highlight`
are raised too, so "raised" would say nothing.

A pressable card row (`PressableListItem`) wears the same `tonal` material as
a button — `shadow-s` over `bg-interactive-tonal-*`, with `text-on-tonal`
for its label and caret. `emphasis` cannot stand in for it: a `SegmentedBar` chip
has to win against its track, so it stays the accent's fill with
`text-on-emphasis` ink.

## Control sizes: the `control-*` tokens and `DensityScope`

A control's height is a `--spacing-control-*` token, never a pixel value nor the
layout spacing scale (`min-h-9` is 36px, below the touch target): `min-h-control-md`
for a field, a menu or listbox row, a nav item, the segmented bar, a selection
row; `control-sm` / `control-lg` for the other `Button` sizes; `control-chip*`
for the visible chip of a segmented item; `control-inset` for the vertical
padding of a label that may wrap. One table holds them (`controlSizesPx` in
`build-css.ts`), one column per density:

| token                                      | comfortable  | compact      |
| ------------------------------------------ | ------------ | ------------ |
| `control-sm` / `-md` / `-lg`               | 38 / 44 / 52 | 32 / 36 / 44 |
| `control-chip` / `-chip-icon` / `-stacked` | 32 / 36 / 40 | 28 / 28 / 32 |
| `control-inset`                            | 8            | 4            |

`comfortable` is the `@theme` default and keeps every control at the 44px touch
target. `<DensityScope density="compact">` swaps the tokens for its subtree, for
an interface driven by a mouse only — a `.density-*` class on web,
`densityVariables` pushed through `VariableContextProvider` on native (the
`.density-*` blocks are also the second declaration of each token, without which
react-native-css would inline the `@theme` value and leave nothing to override).
The density never changes a type size. A size set from JS reads `useDensity()`
(`controlHeightsPx` for a height): `Button`'s spinner and terminal icon,
`IconButton`'s diameter, the position of the segmented badge. Portaled content keeps it:
`PortalAccentScope.web` rebuilds the scope beside the theme. It is unrelated to
`RadioButtonGroup`'s `compact` prop, which only tightens the chips' horizontal
padding.

A label has to fit a compact control on one line: a fixed `py-xs` around a
22.4px line already makes 38px. Pad it with `py-control-inset`, or not at all on
a field that centers its single line (`InputText`) — the `min-h` gives the
height. The `Select` trigger keeps `py-control-inset`, which a single line never
reaches, so a label wrapped by `labelTruncation="none"` keeps its inset.

The Storybook `density` toolbar global wraps every story in a `DensityScope`
(`AlouetteDecorator`, declared in both previews), and `DensityScope.stories.tsx`'s
`ControlHeights` asserts that a toolbar of field, select, segmented bar, buttons
and checkbox is 44px comfortable, 36px compact, menu included.

### Compact visual chip, full-height tap target

When a control's segment should _look_ shorter than its control height, keep the
full height on the tap target and shrink only the visible chip inside it — don't
shrink the pressable. `SegmentedBar` / `SegmentedItem` (`src/ui/selection/`) implement this
with a `surface lowered` `View` as the in-flow flex container: the lowered surface
is a real `control-md` bar with **zero vertical padding** (`py-0` overriding the
`surface` padding, `min-h-control-md`), so each item pressable (`min-h-control-md`)
fills the full height as the tap target, and centers a shorter visible chip
(`min-h-control-chip`) — leaving 6px (4px compact) of the lowered surface showing
above/below each chip as the inset frame. No absolute track, no inline `style`. `RadioButtonGroup`,
`NavBar` and `Tabs` all build on it, and each one's `play` test measures both the
container (== 44) and each item (>= 44) so the geometry can't regress.
`SegmentedBar` also has an `orientation` variant, exposed only on `NavBar`
(`orientation="vertical"` — a sidebar rail): the bar stacks, each item still owns
its tap target and its chip stretches to the bar's width and stands taller
(`min-h-control-chip-stacked`), so the frame at the two ends comes from the bar's own `py-xs`
rather than from the chip's shortfall.

At rest each item paints its own chip, so nothing is measured and a prerendered
page or a resized bar is right. When the selection moves, `useSlidingChip` (web)
starts the new chip from the box the previous one is painted in, slide in flight
included, and moves its insets back to `inset-0`: never a transform, whose scale
would stretch the radius and the shadow. The selected pressable is `web:-z-1` in
the `isolate` bar, so the chip passes under the other labels. Native
cross-fades the two chips.

A horizontal bar is a pill: `rounded-full` on the track, the pressable and the
chip; a vertical one is `rounded-md`. `variant="icon"` (on `RadioButtonGroup`,
`NavBar` and `Tabs` alike) fills that pill with square icon-only chips
(`control-chip-icon`, 36px, `rounded-md`, so a circle) — a light/dark/system mode picker is the canonical
use. The item renders its `icon` alone and its `label` stays the accessible name,
so `label` is still required and `getByRole(…, { name })` keeps working; an item
without an `icon` renders an empty chip. Because a 36px chip is 8px short of the
touch target in the other axis, the icon variant adds `min-w-control-md` to the
pressable — the horizontal counterpart of `min-h-control-md`, asserted by each
group's `play` test. The 4px left on every side is exactly the focus ring (2px
offset + 2px width).

`ColorModePicker` (`src/ui/inputs/ColorModePicker.tsx`, exported) is the
ready-made light/dark control built on that variant, over the stored
`ColorModePreference` (`"light" | "dark" | "system"`). It reports the choice
only — the app applies it, passing the preference as is to a
`ScopedTheme`. `variant="with-system"` is three chips; `variant="system-lock"`
(the default) is two, folding `system` into the chip it resolves to: that chip
keeps its own sun or moon, adds the system badge, and pressing it toggles the
lock — while coming back to it from the other chip follows the system rather
than locking the same mode by hand (the other mode has nothing to follow, so it
only ever locks). Because a badge has no accessible
name, the state is announced through the name instead (`"Light (system)"`, from
the overridable `followingSystemLabel`).

That badge is `SegmentedItem`'s `indicator` prop (mirrored on `RadioButton`): an
`SVGIconElement` rendered as a 10px glyph in a 14px halo pinned over the chip's
top-right. It **adds** to `icon` and never replaces it, and only
`variant="icon"` renders it — the icon chip is a circle whose corner lunes are
~4px wide, so the badge has to overlap the glyph, and the halo takes the chip's
own fill (`bg-emphasis` selected, `bg-lowered`
unselected — the chip is transparent there and the lowered bar shows through) so
it punches out of what it covers. Its `dot` prop fills the same halo with a dot
instead of a glyph: the icon-only form of `NavBarItem`'s `count`, whose labeled
form is the `badge` slot after the label.

The focus ring belongs on the **visible chip**, not on the oversized pressable:
the pressable fills the bar's content box and `surface` is `overflow-hidden`, so
an outer ring drawn there is painted outside the bar and clipped away.
`SegmentedItem` therefore passes `withFocusVisibleOutline={false}` to its
`InteractiveBox` and rings the chip with `group-focus-visible:focus-ring` — the
chip's ~6px of slack holds the 2px offset + 2px ring (a stacked item has 2px,
and the bar's `py-xs` completes it).

## Focus is `focus-visible:` and the `focus-ring` utility, never `focus:`

A control reacts to the **keyboard** focus only. A mouse click leaves the focus
on the element it pressed, so anything styled on `focus:` (a ground, a swapped
`activeIcon`, a tinted glyph) stays lit after the pointer has left, as if still
pressed. There is no `interactive-*-focus` ground for that reason: a pressable
keeps its rest ground while focused, and `group-focus-visible:` drives the
indicator, the icon swap and the soft glyph tint. The one exception is a
**field** (`InputText`, `Select` outlined): it is being edited for as long as it
holds the focus, mouse or keyboard, so it keeps `focus:` on its border and the
`interactive-outlined-focus` token.

The indicator is one utility, `focus-ring` (`build-css.ts`): `outline-2
outline-offset-2 outline-accent`, applied with `focus-visible:` (or
`group-focus-visible:` on a chip). The ink is `accent`, the scope's own ink
(the sharp ink when neutral): it clears 3:1 against every ground in both modes
(audited in `packages/alouette/scripts/generate-palette.ts` under the non-text threshold), where
a border token (`border-sharp`) or a ground (`interactive-filled-pressable`)
meets the dark tonal ground on the same step and vanishes. It is never a
per-variant color, and never transitions. A ring around a control means the
focus, never the selection nor the hover, which a second ring would be confused
with: a selected `ColorSwatch` grows under its check instead. `focus-ring-inset` is the same ring
2px **inside** the edge, for three cases: the raised `tonal` material, whose
shadow sits where an outer ring would, the `soft` one, ringed like `tonal` so
the two read as one family, and a pressable whose parent clips (`surface` is
`overflow-hidden`: the `Message` dismiss, `EditableSection`'s edit button).
`InteractiveBox`'s `withFocusVisibleOutline` takes `true` (outer), `"inset"` or
`false`; `PressableBox` defaults it from the variant (`tonal` and `soft` →
`"inset"`) and `Button` / `IconButton` pass it through. A forced
`forceStyle="focus"` renders the rest ground plus the ring, since no story can
trigger `:focus-visible`. Native sees none of it: react-native-css drops
`focus-visible`, and a Pressable's `focus` state is TV/keyboard only.

## Suppressing a focus ring: `outline-solid outline-0`, never `outline-none`

`outline-none` is a **no-op**: react-native-css keeps `solid`/`dotted`/`dashed`
only and drops `outline-style: none`, and styles are applied at runtime so there
is no `.outline-*` stylesheet to fall back on — the UA `:focus-visible` ring
survives. Use `outline-solid outline-0`.

`interactiveBoxVariants`' `withFocusVisibleOutline: false` branch emits it, so a
`PressableBox` / `InteractiveBox` passes `withFocusVisibleOutline={false}`
(`MenuItem`, `SegmentedItem`); non-`Box` elements write the classes
(`ListboxOption`). Assert
`getComputedStyle(el).outlineWidth === "0px"` **while the element holds keyboard
focus** — `outlineStyle` is not reliable, and the ring only shows on
`:focus-visible`.

A control without a ring still shows where the keyboard is: `SegmentedItem`
rings its chip, `ListboxOption` paints its `highlighted` ground, and `MenuItem`
takes the soft hover ground on `focus-visible:` (never `focus:`, which would
light the first row of a menu opened with the mouse). A `play` asserts that
ground on the row the arrow keys reached.

## Feedback stays in the flow: no toast, no snackbar

Never add a toast or snackbar component: it floats outside the flow and
disappears on its own. Feedback renders where the user acted or where the
content changed, and stays until it is no longer true or is dismissed: the
button's own state (`ActionButton`), a `Message` beside what it is about.

## Composite widgets: one Tab stop, arrows inside

A group that announces a composite role is one Tab stop and moves with the
arrow keys, per WAI-ARIA, on web (native has no keyboard): `radiogroup`
(`RadioGroup`, `RadioButtonGroup`, `RadioCardGroup`) and `tablist` (`Tabs`)
through `selection/useRovingFocus.web.ts`, the arrows selecting what they land
on, except an item whose press opens something (`data-opens-on-press`, as
`CustomColorSwatch`), which only takes the focus; `menu` through `useMenuKeyboard.web.ts`, where Tab and Shift+Tab close the
menu and move on from its trigger (after a control in the menu's `header`). The
marks of a chart are a `grid` (`useMarkReading.web.ts`), which stops at its ends:
they have an order. A navigation (`NavBar`, `SidebarNav`, `HeaderNav`, `TableOfContents`) is a set of
links, so each item stays its own Tab stop.

## Radius scale is large — `rounded-md` is a stadium

`rounded-xs` 8px · `rounded-sm` 16px · `rounded-md` 32px · `rounded-lg` 48px
(`--radius-*` in `build-css.ts`). At control heights (~44px) `rounded-md`/`-lg`
render as a full pill. A pill-shaped control (`Button`, `IconButton`, the
horizontal `SegmentedBar` and its chips) is `rounded-full`, which stays a pill
whatever its height; a text field (`InputText`, `Select`) is `rounded-md`. A
card-like pressable (`PressableBox`, `PressableListItem`) is `rounded-sm`, and a
segment nested in one is `rounded-xs`. A `SidebarNavItem` row is `rounded-sm`
too, so the sidebar's menu reads apart from the pill controls around it.

# React

## Always use interface to define props

```tsx
export interface ComponentProps {
  name: string;
}

function Component({ name }: ComponentProps): ReactNode {
```

## Prefer React components over data arrays

When building stories that render groups of items, use React components with children rather than mapping over data arrays:

```tsx
// Preferred
function TokenGroup({ group, children }: { group: string; children: ReactNode }) {
  return <View><Text>{group}</Text><StoryGrid.Row>{children}</StoryGrid.Row></View>;
}
// then: <TokenGroup group="bg"><TokenSwatch token="bg-screen" />...</TokenGroup>

// Avoid
const GROUPS = [{ group: "bg", tokens: ["bg-screen", ...] }];
GROUPS.map(({ group, tokens }) => ...)
```

## Avoid module-level constants in stories

We're doing React — express variation as components and JSX, not as module-level
data. Don't hoist a presentational magic-value const or a data array
(`const FOLDERS = [...]`) to drive a story. Inline a one-off literal where it's
used, and render variants from a component that switches on a prop. This keeps
the markup the source of truth and avoids data-structure indirection.

But alouette is a framework: a value that belongs to the framework (e.g. an
animation duration that must match the `--animate-*` keyframes) must be **exposed
from the library**, not inlined and not redefined per-story. Add it to
`build-css.ts`, which generates `animationDurationsMs` (camelCase — never
SCREAMING_CASE), and reference that so apps and stories stay in sync when the
framework value changes.

```tsx
// Preferred — framework value referenced from the library; variants from a component
<PresenceOne exitDurationMs={animationDurationsMs.slide} enterClassName="animate-slide-in">…</PresenceOne>

function FolderCard({ index }: { index: number }): ReactNode {
  switch (index % 3) { case 0: return <>…</>; /* … */ }
}

// Avoid — magic value inlined or hoisted into a story-local const, duplicating the framework
<PresenceOne exitDurationMs={600} … />
const CARD_ANIMATION_MS = 600;
const FOLDERS = [{ title: "Inbox", count: 3 }, …];
```

## Name function props `render`, not `children`

A function-as-prop is not readable as JSX children — name it `render` so the call site reads as a function, not markup.

```tsx
// Preferred
interface FormFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> {
  control: Control<TFieldValues>;
  name: TName;
  render: (params: {
    field: ControllerRenderProps<TFieldValues, TName>;
  }) => ReactNode;
}
<FormField
  control={control}
  name="email"
  render={({ field }) => <InputText {...field} />}
/>;

// Avoid
interface FormFieldProps {
  children: (params: { field: ControllerRenderProps }) => ReactNode;
}
<FormField name="email">{({ field }) => <InputText {...field} />}</FormField>;
```

## Thread `control` to infer generic form types, don't re-declare them

A generic wrapper needs an inference site in its props, because TypeScript has no
partial type-argument inference: the moment a call site writes
`<FormField<Values> name="email" …>`, `TName` can no longer be inferred from
`name` and the field's value degrades to a union of every field in the form.
react-hook-form's own answer is `control`, and alouette follows it — `Form` hands
`{ control, submit }` to its `render` prop, each field takes `control`, so the
form type is written **once** on `<Form<Values>>` and everything below is
inferred. Prefer this over a `createForm<Values>()` factory returning bound
components: an object returned from a call is opaque to tree-shaking, so
importing it would retain every form component (and `Modal`, `EditableItem`, …)
for an app rendering a single text field.

```tsx
// Preferred — one type argument, `field.value` is string
<Form<Values> render={({ control, submit }) => (
  <FormField control={control} name="email" … />
)} />

// Avoid — the type argument blocks inference; field.value is string | number | …
<FormField<Values> name="email" … />
```

## A field's error state comes from `FormItem`'s render params

`FormItem` renders the label, `details` and the error message, and hands the
input what mirrors them: `render({ labelId, describedBy, invalid, required })`
(`FormField` adds `field`). The input wires all four — `aria-labelledby`,
`aria-describedby`, `invalid`, `aria-required` — so a red label never sits over
a neutral border and a screen reader reads the message with the field.
`invalid` on `InputText` / `TextArea` / `Select` / `FilterableSelect` / `InputTextAutocomplete` is a
danger `AccentScope` around the field (the `interactive-outlined-*` border
tokens follow it) plus `aria-invalid`, never a hand-written `accent="danger"`
or a `border-*` class. `aria-invalid`, `aria-describedby` and `aria-required`
are untyped by react-native and web only in effect: declare them on the
component's props (as `SegmentedItem` does for `aria-current`) and let them
flow through.

## Dates and times are strings, read through `Intl` `format()` only

`src/ui/inputs/date-time/` holds the pickers (`Calendar`, `RangeCalendar`,
`TimePicker`) and the fields opening them (`InputDate`, `InputDateRange`,
`InputTime`), with no date library:

- A value is `YYYY-MM-DD` or `HH:mm`, never a `Date`. The calendar arithmetic
  is pure functions over those strings, in UTC (`isoDate.ts`, `isoTime.ts`,
  `dateRange.ts`), unit-tested without React.
- Hermes documents `Intl.DateTimeFormat`'s `format()` only. The order of a date
  and the AM / PM labels are read off a formatted sample (`dateText.ts`,
  `timeText.ts`), never from `formatToParts()`, `resolvedOptions()` or
  `Intl.Locale`.
- On web a date and a time are typed (`PickerTextField`, `useTextDraft`); on
  native the whole field is pressed (`PickerTriggerField`), since a `Modal`
  resigns the keyboard of the field behind it. `InputDateRange` is pressed on
  both.
- A value of a picker is a `PickerCell`: a chip inset by the width of the focus
  ring in a full-height tap target, so the range band or a scroller never cuts
  the ring.

## Never silently swallow unexpected errors

Don't catch-and-log (`console.error`) an error the caller didn't ask to handle — that hides real bugs. Expose an explicit opt-in handler prop; when it's not provided, let the error propagate (e.g. as an unhandled rejection) instead of swallowing it.

```tsx
// Preferred
function submit(): void {
  const result = form.handleSubmit(onSubmit)();
  if (onSubmitError) result.catch(onSubmitError);
}

// Avoid
function submit(): void {
  form
    .handleSubmit(onSubmit)()
    .catch((error) => console.error(error));
}
```

## Flatten a wrapped library's options into direct props

When wrapping a third-party API, don't mirror its nested options shape in your own component's public props — expose the individual options directly at the top level.

```tsx
// Preferred
interface FormFieldProps {
  required?: boolean | string;
  validate?: RegisterOptions["validate"];
}
<Controller rules={{ required, validate }} … />

// Avoid — leaks react-hook-form's internal `rules` shape into our API
interface FormFieldProps {
  rules?: { required?: boolean | string; validate?: RegisterOptions["validate"] };
}
```

## Reuse existing components' accessibility/state handling

Don't reimplement disabled/loading/focus handling that another component in the library already gets right — compose that component instead of duplicating its logic.

```tsx
// Preferred — usePressAsync already derives loading/success/failed from a
// promise (ActionButton, ActionSplitButton, AlertDialog and Form's `submission`
// are all built on it), and Button renders that state
function ActionButton({
  onPress,
  errorToMessage,
  ...buttonProps
}: ActionButtonProps): ReactNode {
  const { buttonState, error, handlePress } = usePressAsync(onPress);
  return (
    <View className="shrink">
      <Button {...buttonProps} state={buttonState} onPress={handlePress} />
      <CollapsibleErrorMessage error={error} errorToMessage={errorToMessage} />
    </View>
  );
}

// Avoid — a raw Button plus a hand-rolled isSubmitting boolean, or disabled/aria
// state reimplemented on a raw Pressable
```

## Single-select groups: controllable value + context

For a group of options with one selected value (radios, segmented buttons, tabs,
nav destinations), the group owns state and children read it via a small React
context — compose children (`<Radio value label />`), don't take an options array.
The shared base is `src/ui/selection/`:

- `SelectionContext.tsx` — `createSelectionContext(message)` mints one context per
  family (precise "must be rendered inside X" error), `useSelectionValue()` builds
  the `{ value, onSelect, disabled }` context value on top of `useControllableValue`
  (`src/core/useControllableValue.ts`), and `SelectionGroupProps` is the shared
  `value` / `defaultValue` / `onValueChange` / `accent` / `disabled` prop set every
  group extends.
- `SegmentedBar.tsx` / `SegmentedItem.tsx` — the lowered 44px track and its
  pressable chip (optional leading icon), shared by every segmented group.

Each family only adds its roles: `radiogroup` + `radio`/`aria-checked`
(`RadioButtonGroup`/`RadioButton`, `RadioGroup`/`Radio` in `src/ui/inputs/`),
`tablist` + `tab`/`aria-selected` (`Tabs`/`Tab`), `navigation` + `link` +
`aria-current="page"` (`NavBar`/`NavBarItem` and the sectioned
`SidebarNav`/`SidebarNavItem`, all in `src/ui/navigation/`). A nav
or tab item may carry its own `onPress` (it then wins over the group's
`onValueChange`, and the group must be controlled). Pick by semantics, not by
looks: anything that moves between routes is a `NavBar` — never a
`RadioButtonGroup` (it announces a form value) and never a `Link` wrapped around
a `Text` (no interactive state, no focus outline, no 44px target).

The multi-select counterparts mirror this on `MultiSelectionContext.tsx`
(`createMultiSelectionContext`, `useMultiSelectionValue` over
`useControllableValues`, `values` / `defaultValues` / `onValuesChange`): `group` +
`checkbox`/`aria-checked` for `CheckboxGroup`/`Checkbox` and
`CheckboxCardGroup`/`CheckboxCard`. A
`Checkbox` outside a group is a standalone boolean (`checked` /
`defaultChecked` / `onValueChange`, via `useControllableChecked`, shared with
`Switch` and `CheckboxButton`, the button that draws the checkbox's box).

`NavBarItem` is the exception to `value`: its identity is `href`, which
react-native-web turns into a real `<a>` (native ignores it) — so expo Router's
`<Link asChild>`, which injects `href` + an `onPress`, composes with it directly.
The item's own handler calls `event.preventDefault()`, because routing belongs to
the app, and a disabled item drops its `href` (a disabled `Pressable` never sees
the press that would cancel the navigation).

## Test via accessibility queries, not `testID`

Stories' `play` functions should query by label/role (`getByLabelText`, `getByRole`) rather than `testID`/`getByTestId`. This exercises the same accessible names real assistive tech relies on, instead of a test-only hook.

```tsx
// Preferred
const nameInput = canvas.getByLabelText("Name");

// Avoid
const nameInput = canvas.getByTestId("name-input");
```
