---
name: alouette-styling
description: >
  Conventions for writing a component with alouette: tv() variants and slots,
  className over inline style, pixel and control sizes, the design principles,
  and why interactivity is a component and never a wrapper. Load when writing,
  restyling or reviewing a component.
sources:
  - packages/alouette/src/ui/containers/Modal.tsx
  - packages/alouette/src/ui/containers/Box.tsx
  - packages/alouette/src/core/twMerge.ts
  - packages/alouette/src/core/tv.ts
  - packages/alouette/src/ui/selection/SegmentedItem.tsx
---

# alouette — Styling conventions

How a component's classes are declared and applied. Which classes to use is
covered by alouette-theming (tokens), alouette-layout (spacing/radius/shadow) and
alouette-typography (text).

## Design principles

Every component is measured against these:

- Consistent UI
- Unique
- Professional
- Accessible
- Depth using shades, shadows and tint
- Multi-platform: web and native (ios/android at the moment)
- Explicit affordance element for interactive surfaces (Chevron icon or action text “View”, “Open”, or “Details”)
- Animated

## Core patterns

### State-keyed props are `tv()` variants; aliases are `className`

A `tv()` variant is for a class set the **caller cannot write**: one keyed on
internal state (`selected`, `disabled`, `loading`), or one that fans out across
`slots` or interaction states (`PressableBox`'s `variant` spreads over
`interactive-*` on hover/focus/active). The keys become the prop's type via
`VariantProps`, and `defaultVariants` supplies the default.

```tsx
import type { VariantProps } from "tailwind-variants";
import { tv } from "alouette"; // merges with alouette's twMerge

const chipVariants = tv({
  base: "rounded-xs min-h-[32px]",
  variants: {
    selected: { true: "bg-emphasis shadow-s", false: "bg-transparent" },
    disabled: { true: "opacity-70" },
  },
  defaultVariants: { selected: false },
});

type ChipVariantProps = VariantProps<typeof chipVariants>;
```

A variant whose branches are classes the caller could type verbatim
(`variant: { highlight: "bg-highlight" }`, `size: { sm: "p-m rounded-sm" }`) is
an alias: leave it out and let the caller write the class. A prop cannot take a
breakpoint prefix, a class can (`surface-sm md:surface-lg`). A pairing that must
never be split, or a role several components share, becomes a `@utility` instead,
as alouette's `lowered` and `surface-{xxs…lg}`.

Pass the incoming `className` through the call (`chipVariants({ selected, className })`)
so callers can extend it. Outside a `tv()`, merge with `twMerge` from `alouette`,
never by string concatenation. Import both from `alouette`, never from
`tailwind-variants` / `tailwind-merge`: the stock ones do not know that `p-m` and
`p-xl` conflict. An app adding its own utilities to the merge builds its own `tv`:
`createTV({ twMerge })` from `tailwind-variants/lite`, over tailwind-merge's
`extendTailwindMerge`.

### One component, one `tv()` — use `slots`

A component that styles several elements declares **one** `tv()` with `slots`,
not one `tv()` per element. The variant props are then declared once and applied
to every element from a single call, so the elements cannot drift.

```tsx
const modalVariants = tv({
  slots: {
    panel: "w-full max-h-full",
    inset: "bg-highlight shadow-l",
    footer: "…",
  },
  variants: {
    size: {
      sm: { panel: "max-w-[360px]", inset: "rounded-sm p-sm", footer: "py-xs" },
      md: { panel: "max-w-[520px]", inset: "rounded-sm p-m", footer: "py-m" },
    },
  },
  defaultVariants: { size: "md" },
});

const styles = modalVariants({ size, withFooter: footer !== undefined });
<View className={styles.panel()}>
  <View className={styles.inset()}>…</View>
</View>;
```

`extend` still applies for a slot that is a strict superset of another tv
(`labelVariants = tv({ extend: foregroundVariants, base: "…" })`).

### `className`, not inline `style`

Everything that can be a class is a class — classes participate in theming,
variants, `group-*`/state modifiers and the Tailwind scan. Inline `style` is only
for a value computed at runtime that no static class can express (a measured
dimension, `windowHeight * 0.7`, a token-derived pixel height).

### Pixel sizes as arbitrary values

Write a pixel dimension as an arbitrary value — `w-[380px]`, `max-w-[460px]` —
and keep it even when the linter suggests the canonical spacing-scale class
(`w-95`, `max-w-115`). The scale class hides the actual pixel value, which is the
thing being reasoned about. This applies to one-off pixel dimensions only;
padding, gap and radius still use the token scale (`p-m`, `gap-xs`,
`rounded-sm`).

A control's height is neither: it is a `control-*` token (`min-h-control-md`), which
`DensityScope` swaps, and its label's vertical padding is `py-control-inset`.

### Interactivity is a component, never a wrapper

Nesting a display-only component in a `Link` or `Pressable` does not make it
interactive: the wrapper takes the role while the visible element keeps none of
the `interactive-*` states, no focus-visible outline and no affordance. Use a
pressable component (alouette-actions/SKILL.md), and put the display-only
element inside or beside it.

## Common Mistakes

### HIGH A `Record` lookup instead of a `tv()` variant

Wrong:

```tsx
const STATE_CLASS = {
  on: "bg-emphasis shadow-s",
  off: "bg-transparent",
} as const;
<Box className={STATE_CLASS[selected ? "on" : "off"]} />;
```

Correct:

```tsx
const chipVariants = tv({
  variants: {
    selected: { true: "bg-emphasis shadow-s", false: "bg-transparent" },
  },
  defaultVariants: { selected: false },
});
<Box className={chipVariants({ selected })} />;
```

The lookup map has no default, no compound variants and no `className` merge.

### HIGH An alias variant for a class the caller could write

Wrong:

```tsx
const surfaceVariants = tv({
  variants: {
    variant: { surface: "bg-surface", highlight: "bg-highlight" },
    size: { sm: "p-m rounded-sm", md: "p-xl rounded-sm" },
  },
});
<Surface variant="highlight" size="sm" className="py-xs" />;
```

Correct:

```tsx
<Box className="surface bg-highlight surface-sm py-xs md:surface-md" />
```

The prop hides a class the caller could type, and no branch can be switched at a
breakpoint.

### HIGH Several `tv()` objects for one component

Wrong:

```tsx
const chipVariants = tv({ variants: { selected: …, disabled: … } });
const segmentVariants = tv({ variants: { selected: …, disabled: … } });
const labelVariants = tv({ variants: { selected: …, disabled: … } });
```

Correct:

```tsx
const itemVariants = tv({
  slots: { chip: "…", segment: "…", label: "…" },
  variants: {
    selected: { true: { chip: "opacity-100", label: "text-on-emphasis" } },
  },
});
const styles = itemVariants({ selected, disabled });
```

Every variant change would have to be made in three places.

### MEDIUM Inline `style` for a static value

Wrong:

```tsx
<View style={{ maxWidth: 460, paddingHorizontal: 16 }} />
```

Correct:

```tsx
<View className="max-w-[460px] px-m" />
```

An inline `style` is invisible to variants, state modifiers and theming.

### HIGH A `base` class a variant then has to override

Wrong:

```tsx
tv({
  base: "px-xs gap-xxs",
  variants: { variant: { segmented: "", icon: "gap-0" } },
});
```

Correct:

```tsx
tv({
  base: "px-xs",
  variants: {
    variant: { segmented: "gap-xxs", icon: "gap-0" },
  },
});
```

`base` holds only what every variant keeps: a neutralizing class hides which value
applies.

### MEDIUM Collapsing a pixel size to the spacing-scale class

Wrong:

```tsx
<View className="w-95" />
<Pressable className="min-h-[44px]" />
```

Correct:

```tsx
<View className="w-[380px]" />
<Pressable className="min-h-control-md" />
```

See also: alouette-theming/SKILL.md (which classes), alouette-layout/SKILL.md
(spacing/radius/shadow scale).
