// Color generation lives in src/theme-generator, shipped as
// `alouette/theme-generator` so an app generates its own palette the same way:
// this script only drives it for the default palette.

/* oxlint-disable import/extensions */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { format } from "oxfmt";
import { generateTheme } from "../src/theme-generator/generateTheme.ts";

const srcDir = join(dirname(fileURLToPath(import.meta.url)), "../src");

// Every file goes through the repo formatter, so a rebuild leaves no diff once
// lint-staged has formatted the committed copy.
const writeGeneratedFile = async (
  fileName: string,
  content: string,
): Promise<void> => {
  const path = join(srcDir, fileName);
  const { code, errors } = await format(path, content, { printWidth: 80 });
  if (errors.length > 0) {
    throw new Error(`Failed to format ${path}: ${JSON.stringify(errors)}`);
  }
  writeFileSync(path, code);
  console.log(`Wrote ${path}`);
};

const {
  css: defaultPaletteCss,
  oklchCss: defaultPaletteOklchCss,
  themeVariables,
} = generateTheme();

// Shared by the --animate-* tokens and the `animationDurationsMs` export, so
// Presence's `exitDurationMs` stays in step with the exit animation.
const animationDurationsMs = {
  slide: 600,
  collapse: 400,
  disclose: 250,
  panel: 200,
  dismiss: 120,
  progress: 600,
  fade: 300,
  fast: 200,
  caret: 1000,
  pulse: 2000,
  crawl: 6000,
  highlight: 1200,
} as const;

// `standard` for a change of state on screen, `enter` for what arrives (it
// decelerates into place), `exit` for what leaves (it accelerates away). An
// ease-in on a state change shows nothing for the first third of it, which
// reads as lag: only what is leaving starts slowly.
const easings = {
  standard: "cubic-bezier(0.2, 0, 0, 1)",
  enter: "cubic-bezier(0.16, 1, 0.3, 1)",
  exit: "cubic-bezier(0.4, 0, 1, 1)",
} as const;

// Every exit ends with it, so nothing flashes back between its end and the
// unmount. The delay and the count are the defaults, spelled out for
// react-native-css: it matches the shorthand of a variable by position, and
// drops the whole animation of a shorter one that has a fill mode.
const holdLastFrame = "0s 1 forwards";

const animateTokens = {
  "slide-in": `slide-in ${animationDurationsMs.slide}ms ${easings.enter}`,
  "slide-out": `slide-out ${animationDurationsMs.slide}ms ${easings.enter} ${holdLastFrame}`,
  "collapse-in": `collapse-in ${animationDurationsMs.collapse}ms ${easings.standard}`,
  "collapse-out": `collapse-out ${animationDurationsMs.collapse}ms ${easings.standard} ${holdLastFrame}`,
  // Disclosure: the collapse keyframes at a pace that answers a press, shared
  // with the caret's rotation (`duration-disclose`).
  "disclose-in": `collapse-in ${animationDurationsMs.disclose}ms ${easings.standard}`,
  "disclose-out": `collapse-out ${animationDurationsMs.disclose}ms ${easings.standard} ${holdLastFrame}`,
  // A panel over the page: it grows from its trigger (the element sets the
  // transform-origin) and leaves faster than it came.
  "panel-in": `panel-in ${animationDurationsMs.panel}ms ${easings.enter}`,
  "panel-out": `panel-out ${animationDurationsMs.dismiss}ms ${easings.exit} ${holdLastFrame}`,
  // A dialog, whose modal already fades: the panel only moves into place.
  "rise-in": `rise-in ${animationDurationsMs.fade}ms ${easings.enter}`,
  // A drawer, from its edge of the screen and back to it, over a backdrop which
  // fades in with `fade-in` and has to be gone with the panel.
  "drawer-in-right": `drawer-in-right ${animationDurationsMs.fade}ms ${easings.enter}`,
  "drawer-out-right": `drawer-out-right ${animationDurationsMs.panel}ms ${easings.exit} ${holdLastFrame}`,
  "drawer-in-left": `drawer-in-left ${animationDurationsMs.fade}ms ${easings.enter}`,
  "drawer-out-left": `drawer-out-left ${animationDurationsMs.panel}ms ${easings.exit} ${holdLastFrame}`,
  "drawer-in-bottom": `drawer-in-bottom ${animationDurationsMs.fade}ms ${easings.enter}`,
  "drawer-out-bottom": `drawer-out-bottom ${animationDurationsMs.panel}ms ${easings.exit} ${holdLastFrame}`,
  "backdrop-out": `fade-out ${animationDurationsMs.panel}ms ${easings.exit} ${holdLastFrame}`,
  // The drawn caret of InputCode: a step, like a real text caret.
  "caret-blink": `caret-blink ${animationDurationsMs.caret}ms step-end infinite`,
  // Tailwind's own pulse, redeclared so reduced motion zeroes it with the rest.
  pulse: `pulse ${animationDurationsMs.pulse}ms cubic-bezier(0.4, 0, 0.6, 1) infinite`,
  // The indeterminate ring's fill once it has crept to its plateau: the whole
  // segment keeps advancing around the track, slowly, so the work reads as
  // ongoing without the ring ever closing before it is done.
  crawl: `crawl ${animationDurationsMs.crawl}ms linear infinite`,
  // An element entering or leaving in place.
  "fade-in": `fade-in ${animationDurationsMs.fade}ms ${easings.enter}`,
  "fade-out": `fade-out ${animationDurationsMs.fade}ms ${easings.exit} ${holdLastFrame}`,
  // A glyph answering an action: a button's outcome.
  "zoom-in": `zoom-in ${animationDurationsMs.fade}ms ${easings.enter}`,
  "zoom-out": `zoom-out ${animationDurationsMs.dismiss}ms ${easings.exit} ${holdLastFrame}`,
  // A count taking its new value, rising as it grows and dropping as it shrinks.
  "count-up": `count-up ${animationDurationsMs.fast}ms ${easings.enter}`,
  "count-down": `count-down ${animationDurationsMs.fast}ms ${easings.enter}`,
  // A page replacing its neighbor (a month): it comes from the side it was on.
  "page-next": `page-next ${animationDurationsMs.panel}ms ${easings.enter}`,
  "page-previous": `page-previous ${animationDurationsMs.panel}ms ${easings.enter}`,
  // A row that just arrived (HeldListItem): a ring fading from full to its
  // resting opacity-0, which changes no layout and leaves the text alone.
  highlight: `fade-out ${animationDurationsMs.highlight}ms ${easings.exit}`,
} as const;

const reducedMotionVariables = {
  "--default-transition-duration": "0ms",
  ...Object.fromEntries(
    Object.keys(animationDurationsMs).map((name) => [
      `--motion-duration-${name}`,
      "0ms",
    ]),
  ),
  ...Object.fromEntries(
    Object.keys(animateTokens).map((name) => [`--animate-${name}`, "none"]),
  ),
};

// Control sizes per density: one source for the --spacing-control-* tokens,
// the .density-* blocks DensityScope applies on web and the maps it pushes on
// native. `comfortable` (the @theme default) keeps every control at the 44px
// touch target; `compact` is for a fine pointer, where WCAG 2.5.8 asks 24px.
// A chip is the visible part of a segmented item, inset in its `md` tap target
// with room left for the focus ring (2px offset + 2px width) the bar would
// otherwise clip. `inset` is the vertical padding of a label that may wrap:
// small enough that a single line still fits the height.
const controlSizesPx = {
  comfortable: {
    sm: 38,
    md: 44,
    lg: 52,
    chip: 32,
    "chip-icon": 36,
    "chip-stacked": 40,
    inset: 8,
  },
  compact: {
    sm: 32,
    md: 36,
    lg: 44,
    chip: 28,
    "chip-icon": 28,
    "chip-stacked": 32,
    inset: 4,
  },
} as const;

const densityVariables = Object.fromEntries(
  Object.entries(controlSizesPx).map(([density, sizes]) => [
    density,
    Object.fromEntries(
      Object.entries(sizes).map(([name, px]) => [
        `--spacing-control-${name}`,
        px,
      ]),
    ),
  ]),
);

const controlHeightsPx = Object.fromEntries(
  Object.entries(controlSizesPx).map(([density, { sm, md, lg }]) => [
    density,
    { sm, md, lg },
  ]),
);

// --- core.css ----------------------------------------------------------------
// Color-free: color utilities appear once a palette CSS is imported after it,
// since Tailwind v4 merges every @theme in the import graph. There is no
// @custom-variant for dark or the themes: ScopedTheme applies a theme (a class on
// web, the themeVariables map on native), never a `dark:` utility variant.
const coreCss = `/* Generated by scripts/build-css.ts. DO NOT EDIT. */
@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/preflight.css" layer(base);
@import "tailwindcss/utilities.css";
@import "nativewind/theme";

@theme {
  /* The paired --text-*--line-height is what gives the text-* utility a default
     line-height (Tailwind v4 convention). Ratios are unitless: web treats them as
     font-size-relative and NativeWind multiplies a unitless lineHeight by
     fontSize, so both platforms agree. The display sizes (2xl and up) are
     heading-only and take tighter ratios; a heading at a shared size
     (text-lg/text-xl) tightens with an explicit leading-* class. */
  --text-xs: 0.75rem;    /* 12px */
  --text-xs--line-height: 1.4;
  --text-sm: 0.875rem;   /* 14px */
  --text-sm--line-height: 1.4;
  --text-base: 1rem;     /* 16px */
  --text-base--line-height: 1.4;
  --text-lg: 1.125rem;   /* 18px */
  --text-lg--line-height: 1.4;
  --text-xl: 1.5rem;     /* 24px */
  --text-xl--line-height: 1.4;
  --text-2xl: 2rem;      /* 32px */
  --text-2xl--line-height: 1.2;
  --text-3xl: 2.5rem;    /* 40px */
  --text-3xl--line-height: 1.1;
  --text-4xl: 3rem;      /* 48px */
  --text-4xl--line-height: 1.1;
  --text-5xl: 4rem;      /* 64px */
  --text-5xl--line-height: 1.1;
  --text-6xl: 5rem;      /* 80px */
  --text-6xl--line-height: 1.1;

  /* radius */
  --radius-xs: 0.5rem;
  --radius-sm: 1rem;
  --radius-md: 2rem;
  --radius-lg: 3rem;

  /* box-shadows — the layer colors are palette tokens, so each mode tunes them: Tailwind
     inlines this value into the utility (only its colors stay var()s), so a theme
     block redeclaring --shadow-* would change nothing. Each var() has a fixed
     fallback so a palette generated without the shadow tokens still yields a
     valid box-shadow. */
  --shadow-s: inset 0 1px 2px var(--color-shadow-highlight, #ffffff40), 0 1px 2px var(--color-dark-shadow, #00000040), 0 2px 4px var(--color-soft-shadow, #00000025);
  --shadow-m: inset 0 1px 2px var(--color-shadow-highlight, #ffffff40), 0 2px 4px var(--color-dark-shadow, #00000040), 0 4px 8px var(--color-soft-shadow, #00000025);
  --shadow-l: inset 0 1px 2px var(--color-shadow-highlight, #ffffff40), 0 4px 6px var(--color-dark-shadow, #00000040), 0 6px 10px var(--color-soft-shadow, #00000025);
  --shadow-lowered: inset 0 1px 2px var(--color-shadow-lowered-dark, #00000040), inset 0 -2px 2px var(--color-shadow-lowered-highlight, #ffffff15);
  /* downward-only and no inset highlight: a screen-spanning bar (app header)
     casts a shadow on the page below it, it is not a raised control. */
  --shadow-bar: 0 1px 2px var(--color-bar-dark-shadow, #00000020), 0 6px 16px var(--color-bar-soft-shadow, #00000018);

  /* spacing */
  --spacing-xxs: 4px;
  --spacing-xs: 8px;
  --spacing-s: 12px;
  --spacing-sm: 12px;
  --spacing-m: 16px;
  --spacing-md: 16px;
  --spacing-l: 24px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  --spacing-xxl: 48px;
  --spacing-3xl: 64px;
  --spacing-4xl: 128px;
  /* control sizes, comfortable — DensityScope swaps them (the .density-* blocks
     below, densityVariables on native) */
${Object.entries(controlSizesPx.comfortable)
  .map(([name, px]) => `  --spacing-control-${name}: ${px}px;`)
  .join("\n")}

  /* breakpoints — must match Breakpoints.ts */
  --breakpoint-sm: 480px;
  --breakpoint-md: 768px;
  --breakpoint-lg: 1024px;
  --breakpoint-xl: 1280px;

  /* the boxed width of a page: AppHeader's boxed row and page-container */
  --container-page: 1200px;

  /* easings, read by the ease-* utilities */
${Object.entries(easings)
  .map(([name, value]) => `  --ease-${name}: ${value};`)
  .join("\n")}

  /* animations — NativeWind runs the @keyframes on native via Reanimated. A CSS animation
     cannot play on unmount: pair an exit animation with <Presence>, which keeps
     the outgoing child mounted. */
${Object.entries(animateTokens)
  .map(([name, value]) => `  --animate-${name}: ${value};`)
  .join("\n")}
}

@layer theme {
  /* font-family tokens — overridable from an app's own @layer theme :root.
     The web values are a fallback list because the two web targets load different families:
       - Expo web: expo-font registers weight-specific families
         ('SoraRegular'/'SoraBold'/'SoraExtraBold', 'ChivoMono*'), no 'Sora'.
       - Vite Storybook: Google Fonts loads the single 'Sora'/'Chivo Mono'
         families, weight via font-weight.
     Native takes single names (React Native has no fallback list) under
     @variant native, which web drops. */
  :root {
    --font-body: "SoraRegular", "Sora", ui-sans-serif, system-ui, sans-serif;
    --font-body-bold: "SoraBold", "Sora", ui-sans-serif, system-ui, sans-serif;
    --font-body-extrabold: "SoraExtraBold", "Sora", ui-sans-serif, system-ui, sans-serif;
    --font-heading: "SoraRegular", "Sora", ui-sans-serif, system-ui, sans-serif;
    --font-heading-bold: "SoraBold", "Sora", ui-sans-serif, system-ui, sans-serif;
    --font-heading-extrabold: "SoraExtraBold", "Sora", ui-sans-serif, system-ui, sans-serif;
    --font-mono: "ChivoMonoRegular", "ChivoMono", "Chivo Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
    --font-mono-bold: "ChivoMonoBold", "ChivoMono", "Chivo Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
    --font-mono-extrabold: "ChivoMonoExtraBold", "ChivoMono", "Chivo Mono", ui-monospace, SFMono-Regular, Menlo, monospace;

    @variant native {
      --font-body: "SoraRegular";
      --font-body-bold: "SoraBold";
      --font-body-extrabold: "SoraExtraBold";
      --font-heading: "SoraRegular";
      --font-heading-bold: "SoraBold";
      --font-heading-extrabold: "SoraExtraBold";
      --font-mono: "ChivoMonoRegular";
      --font-mono-bold: "ChivoMonoBold";
      --font-mono-extrabold: "ChivoMonoExtraBold";
    }

    /* named transition durations, read by the duration-* utilities — variables
       so that reduced motion can zero them (see the @media block below) */
${Object.entries(animationDurationsMs)
  .map(([name, ms]) => `    --motion-duration-${name}: ${ms}ms;`)
  .join("\n")}
  }
}

/* prefers-reduced-motion: every alouette transition and animation token
   collapses to nothing, on web and native alike. Unlayered so it wins over
   an app's @layer theme overrides. */
@media (prefers-reduced-motion: reduce) {
  :root {
${Object.entries(reducedMotionVariables)
  .map(([name, value]) => `    ${name}: ${value};`)
  .join("\n")}
  }
}

/* density — the class DensityScope renders on web, re-declaring the control
   sizes for its subtree (the nearest scope wins, by inheritance). Behind the
   feature query the react-native-css compiler drops, like the theme blocks:
   native pushes densityVariables instead. Declaring each token a second time
   is also what keeps the compiler from inlining the @theme value, which would
   leave nothing for that push to override. */
@supports (display: contents) {
${Object.entries(densityVariables)
  .map(
    ([density, variables]) => `  .density-${density} {
${Object.entries(variables)
  .map(([name, px]) => `    ${name}: ${px}px;`)
  .join("\n")}
  }`,
  )
  .join("\n")}
}

@layer base {
  /* hotpink flags any text rendered outside a <Text> */
  body { color: hotpink; }

  /* reset - equivalent to ScrollViewStyleReset */
  #root,#storybook-root,body,html{height:100%;display:flex;flex-direction: column;}
  body{overflow:hidden}

  /* let height/width keyframes interpolate to/from auto (collapse-in/out) on web */
  :root { interpolate-size: allow-keywords; }

  /* scrollbar-width/-color have no native equivalent, so this sits behind the
     @supports guard the native compiler cannot evaluate and therefore drops.
     Global rather than a utility: ScrollView maps className to the style prop,
     so a raw CSS class would not reach the DOM node that scrolls.
     The track is opaque: a scroll container's background paints across its whole
     padding box, gutter included, while its content container stops at the
     gutter's inner edge — so a transparent track bares the scroller's own ground
     (half of each color of a two-tone gradient frame such as AppShell's).
     \`lowered\` is the inset ground a track should have. The *
     selector re-declares the property on every element, so a nested scroller
     resolves its own theme's \`lowered\` rather than inheriting an ancestor's
     track. */
  @supports (display: contents) {
    * {
      scrollbar-width: thin;
      scrollbar-color: var(--color-border-sharp) var(--color-lowered);
    }
  }
}

/* keyframes */
/* A squeeze rather than a rotateY, which looks the same without a perspective:
   iOS sorts a view turned in 3D by depth, and it hides half of the screen. */
@keyframes slide-in {
  from {
    opacity: 0;
    transform: translateX(-100%) scaleX(0);
  }
  to {
    opacity: 1;
    transform: translateX(0) scaleX(1);
  }
}

@keyframes slide-out {
  from {
    opacity: 1;
    transform: translateX(0);
  }
  to {
    opacity: 0;
    transform: translateX(100%);
  }
}

/* The padding folds with the height: left alone it would hold its room until
   the unmount, then let the neighbors jump. */
@keyframes collapse-in {
  from {
    opacity: 0;
    height: 0;
    padding-top: 0;
    padding-bottom: 0;
  }
  to {
    opacity: 1;
    height: auto;
  }
}

@keyframes collapse-out {
  from {
    opacity: 1;
    height: auto;
  }
  to {
    opacity: 0;
    height: 0;
    padding-top: 0;
    padding-bottom: 0;
  }
}

@keyframes panel-in {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes panel-out {
  from {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(0.97);
  }
}

@keyframes rise-in {
  from {
    transform: translateY(16px) scale(0.98);
  }
  to {
    transform: translateY(0) scale(1);
  }
}

@keyframes drawer-in-right {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}

@keyframes drawer-out-right {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(100%);
  }
}

@keyframes drawer-in-left {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(0);
  }
}

@keyframes drawer-out-left {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-100%);
  }
}

@keyframes drawer-in-bottom {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

@keyframes drawer-out-bottom {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(100%);
  }
}

@keyframes caret-blink {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0;
  }
}

@keyframes pulse {
  50% {
    opacity: 0.5;
  }
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes zoom-in {
  from {
    opacity: 0;
    transform: scale(0.6);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes zoom-out {
  from {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(0.6);
  }
}

@keyframes count-up {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes count-down {
  from {
    opacity: 0;
    transform: translateY(-6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes page-next {
  from {
    opacity: 0;
    transform: translateX(16px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes page-previous {
  from {
    opacity: 0;
    transform: translateX(-16px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes fade-out {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}

@keyframes crawl {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}


/* named transition durations */
${Object.keys(animationDurationsMs)
  .map(
    (name) =>
      `@utility duration-${name} { transition-duration: var(--motion-duration-${name}); }`,
  )
  .join("\n")}

/* font-family + weight utilities.
   font-synthesis: style — no synthesized weight: on Expo web the weight-specific
   family ('SoraBold') is a single registered face, so the font-weight must not
   faux-bold already-bold glyphs. On Vite 'Sora' is a variable font, where the
   font-weight selects the real weight. The style stays synthesized, because Sora
   has no italic face and \`italic\` would otherwise render upright. The shorthand
   rather than font-synthesis-weight, which older Safari and Firefox drop. */
@utility font-body            { font-family: var(--font-body);            font-weight: 400; font-synthesis: style; }
@utility font-body-bold       { font-family: var(--font-body-bold);       font-weight: 700; font-synthesis: style; }
@utility font-body-extrabold  { font-family: var(--font-body-extrabold);  font-weight: 800; font-synthesis: style; }
@utility font-heading           { font-family: var(--font-heading);           font-weight: 400; font-synthesis: style; }
@utility font-heading-bold      { font-family: var(--font-heading-bold);      font-weight: 700; font-synthesis: style; }
@utility font-heading-extrabold { font-family: var(--font-heading-extrabold); font-weight: 800; font-synthesis: style; }
@utility font-mono            { font-family: var(--font-mono);            font-weight: 400; font-synthesis: style; }
@utility font-mono-bold       { font-family: var(--font-mono-bold);       font-weight: 700; font-synthesis: style; }
@utility font-mono-extrabold  { font-family: var(--font-mono-extrabold);  font-weight: 800; font-synthesis: style; }

/* tripwire — a standalone font-weight has no effect on native, where each weight
   is its own font file (font-body-bold, …). These render visibly thin and cramped
   on web so an accidental use is easy to spot. */
@utility font-thin       { font-weight: 100; letter-spacing: -0.1em; }
@utility font-extralight { font-weight: 100; letter-spacing: -0.1em; }
@utility font-light      { font-weight: 100; letter-spacing: -0.1em; }
@utility font-normal     { font-weight: 100; letter-spacing: -0.1em; }
@utility font-medium     { font-weight: 100; letter-spacing: -0.1em; }
@utility font-semibold   { font-weight: 100; letter-spacing: -0.1em; }
@utility font-bold       { font-weight: 100; letter-spacing: -0.1em; }
@utility font-extrabold  { font-weight: 100; letter-spacing: -0.1em; }
@utility font-black      { font-weight: 100; letter-spacing: -0.1em; }

/* text-base-size-only — the body size without the line-height text-base
   pairs with it. A single-line TextInput must not carry a line-height: iOS pins
   the field's line box to min == max == that height and leaves the extra
   leading above the glyphs, so the value renders below the middle of the box
   while the placeholder — drawn without those attributes — stays centered, and
   a browser rounds the half-leading, which lifts the text 1px off the center. */
@utility text-base-size-only {
  font-size: var(--text-base);
}

/* lowered — one class so the recessed ground and its inset shadow cannot
   drift apart */
@utility lowered {
  @apply bg-lowered shadow-lowered;
}

/* focus-ring — the keyboard focus indicator, one geometry and one ink for
   every ringed control, applied on focus-visible (never on focus: a mouse
   click leaves the focus behind). The ink is \`accent\`: the scope's own ink
   (the sharp ink in the neutral theme), which clears 3:1 against every ground
   in both modes (audited in scripts/generate-palette.ts) — not a border or a
   ground token, whose steps meet a tonal ground in dark mode. No transition,
   an indicator arrives at once. The outer ring sits 2px off the edge, with the
   page showing in the gap as its halo; the inset one sits 2px inside the edge,
   for a raised control (the tonal material, whose shadow the outer ring would
   overlap) and for a pressable whose parent clips (\`surface\` is
   overflow-hidden). Native never sees either: react-native-css drops
   focus-visible. */
@utility focus-ring {
  @apply outline-2 outline-offset-2 outline-accent;
}
@utility focus-ring-inset {
  @apply outline-2 -outline-offset-2 outline-accent;
}

/* surface — the raised card. overflow-hidden clips children to the rounded
   corners. Any class written after it wins: it sorts ahead of bg-*, shadow-*,
   p-*, rounded-*, lowered and the surface-{size} utilities. The transition
   fades the ground when the accent or the mode swaps the theme variables
   under it. */
@utility surface {
  @apply overflow-hidden bg-surface shadow-s surface-md transition-colors duration-fast;
}

/* surface-flat — the card with no elevation: a hairline instead of the shadow,
   used instead of \`surface\` for a card inside a card (a second shadow reads as
   a card stacked on a card) and in a dense grid of cards. Same ground, clip,
   size and transition as \`surface\` (transition-colors covers the hairline
   too), so the two can sit side by side. The border is 1px in the box: a flat
   card and a raised one of the same content differ by 2px. Not a replacement
   for Message's own \`flat\` variant, which is not a surface. */
@utility surface-flat {
  @apply overflow-hidden bg-surface border border-border-muted surface-md transition-colors duration-fast;
}

/* surface-{size} — padding and radius as one class so the pair cannot drift
   apart between call sites. A single p-* / rounded-* written after it still
   overrides one side. */
@utility surface-xxs {
  @apply p-xs rounded-xs;
}
@utility surface-xs {
  @apply p-sm rounded-xs;
}
@utility surface-sm {
  @apply p-m rounded-sm;
}
@utility surface-md {
  @apply p-xl rounded-sm;
}
@utility surface-lg {
  @apply p-xxl rounded-md;
}

/* surface-popover — the panel of Menu, Select, FilterableSelect and
   InputTextAutocomplete. Its rows are rounded-xs, so p-xs + rounded-sm keeps
   their corners concentric with the panel's. */
@utility surface-popover {
  @apply overflow-hidden bg-highlight shadow-l rounded-sm p-xs;
}

/* skeleton — the placeholder of content still loading: the recessed ground,
   pulsing. Size it with w-* / h-*; it announces nothing, so the region it
   stands in for carries role="status" and an aria-label. */
@utility skeleton {
  @apply animate-pulse rounded-sm bg-lowered;
}

/* page-container — the boxed column of a page: the width and the horizontal
   padding of AppHeader's boxed row at its default size, so the content lines up
   with the header at every width. \`self-center\` rather than \`mx-auto\`, like
   the header's row: it centers in any flex column, on native too. */
@utility page-container {
  @apply w-full self-center max-w-page px-m md:px-l;
}

/* flex-center — not \`center\`, which would clash with a text-align /
   place-* shorthand */
@utility flex-center {
  align-items: center;
  justify-content: center;
}

/* flex-wrap-balance — \`balance\` evens out the item count across lines, so
   the last row is never a lone orphan. Only Safari 26+ implements it;
   elsewhere (and on native, where the compiler drops the feature query) it
   stays plain \`wrap\`. */
@utility flex-wrap-balance {
  flex-wrap: wrap;
  @supports (flex-wrap: balance) {
    flex-wrap: balance;
  }
}

/* An all-caps label (Avatar initials) centered on its line box sits ~1px high:
   the box spans ascender + descender, and caps have no descender. Trimming it to
   cap height over baseline centers the ink. Web only: native (where the compiler
   drops the feature query) and browsers without \`text-box\` keep the line box. */
@utility text-trim-cap {
  @supports (text-box: trim-both cap alphabetic) {
    text-box: trim-both cap alphabetic;
  }
}
`;

await writeGeneratedFile("core.css", coreCss);

// --- default-palette.css -----------------------------------------------------
const defaultPaletteFile = `/* Generated by scripts/build-css.ts. DO NOT EDIT.
   Default alouette palette in sRGB hex (optional). Import after
   'alouette/core.css'. Complete on its own — add
   'alouette/default-palette-oklch.css' after it to opt web into the wide-gamut
   ramp. A BYO app imports its own generateTheme() palette CSS instead. */
${defaultPaletteCss}`;

await writeGeneratedFile("default-palette.css", defaultPaletteFile);

// --- default-palette-oklch.css -----------------------------------------------
const defaultPaletteOklchFile = `/* Generated by scripts/build-css.ts. DO NOT EDIT.
   Wide-gamut half of the default alouette palette (optional). Import after
   'alouette/default-palette.css' to opt web into the display-p3 ramp; omit it to
   stay on sRGB hex everywhere. */
${defaultPaletteOklchCss}`;

await writeGeneratedFile("default-palette-oklch.css", defaultPaletteOklchFile);

// --- global.css --------------------------------------------------------------
const globalCss = `/* Generated by scripts/build-css.ts. DO NOT EDIT.
   Aggregator: alouette's structural core + the default sRGB palette. Add
   \`@import "alouette/default-palette-oklch.css";\` after this to opt web into
   the wide-gamut ramp. BYO-palette apps import "alouette/core.css" + their own
   generated palette CSS instead. */
@import "./core.css";
@import "./default-palette.css";
`;

await writeGeneratedFile("global.css", globalCss);

// --- themeVariables.ts -------------------------------------------------------
// Native never reads the .<theme> CSS blocks, so ScopedTheme feeds NativeWind's
// VariableContextProvider from this map instead. Each theme is resolved (base
// mode tokens + accent overrides merged) so it can be applied at any depth and
// still carry every --color-* token. There is no oklch map: web resolves every
// token from CSS, and native parses hex only.
interface WriteThemeVariablesModuleParams {
  fileName: string;
  variables: Record<string, Record<string, string>>;
  doc: string;
}

const writeThemeVariablesModule = async ({
  fileName,
  variables,
  doc,
}: WriteThemeVariablesModuleParams): Promise<void> => {
  await writeGeneratedFile(
    fileName,
    `/* Generated by scripts/build-css.ts. DO NOT EDIT. */\n/* oxlint-disable eslint-js/camelcase */
import { Platform } from "react-native";
import type { AlouetteTheme } from "./core/AlouetteConfig";

/**
 * ${doc}
 */
export const themeVariables: Record<
  AlouetteTheme,
  Record<\`--\${string}\`, string>
> = Platform.OS === "web" ? {} as any : ${JSON.stringify(variables, null, 2)};
`,
  );
};

await writeThemeVariablesModule({
  fileName: "defaultThemeVariablesSrgb.ts",
  variables: themeVariables,
  doc: `Resolved CSS-variable maps for every theme in sRGB hex, shared with
 * default-palette.css. Feeds \`ScopedTheme\` (NativeWind's
 * \`VariableContextProvider\`) on every platform but web.`,
});

// --- animationDurationsMs.ts -------------------------------------------------
const animationDurationsTs = `/* Generated by scripts/build-css.ts. DO NOT EDIT. */

/**
 * Duration (in ms) of each generic motion, mirroring the \`--animate-*\` CSS
 * tokens. Pass the matching value as \`exitDurationMs\` to {@link PresenceOne} /
 * {@link PresenceList} so the exit timer matches the CSS animation.
 */
export const animationDurationsMs = ${JSON.stringify(animationDurationsMs, null, 2)} as const;
`;

await writeGeneratedFile("animationDurationsMs.ts", animationDurationsTs);

// --- controlSizes.ts ---------------------------------------------------------
const controlSizesTs = `/* Generated by scripts/build-css.ts. DO NOT EDIT. */

/**
 * The \`--spacing-control-*\` tokens of each density, shared with core.css's
 * \`.density-*\` blocks. Native never sees those classes, so \`DensityScope\`
 * pushes this map through NativeWind's \`VariableContextProvider\` instead.
 */
export const densityVariables = ${JSON.stringify(densityVariables, null, 2)} as const;

export type Density = keyof typeof densityVariables;

/**
 * Height (px) of a control at each size, per density — the
 * \`--spacing-control-{sm,md,lg}\` tokens, for a dimension set from JS (an
 * \`IconButton\`'s diameter). Read the density with \`useDensity()\`.
 */
export const controlHeightsPx = ${JSON.stringify(controlHeightsPx, null, 2)} as const;
`;

await writeGeneratedFile("controlSizes.ts", controlSizesTs);
