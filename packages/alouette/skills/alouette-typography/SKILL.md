---
name: alouette-typography
description: >
  Style alouette Text and Paragraph through className: combined family +
  weight utilities (font-body-bold, never font-bold), sizes, semantic color
  tokens; HighlightedText marks what a search matched. Load when rendering any
  text, or highlighting a query in search results or in a filtered list.
sources:
  - packages/alouette/src/ui/primitives/Text.tsx
  - packages/alouette/src/ui/primitives/Text.stories.tsx
  - packages/alouette/src/ui/primitives/HighlightedText.tsx
  - packages/alouette/src/ui/primitives/findTextRanges.ts
  - packages/alouette/scripts/build-css.ts
  - CLAUDE.md
---

This skill builds on alouette-theming. Read it first for the color token model.

# alouette — Typography

`Text` and `Paragraph` have no variant props: style them with `className`. Both
default to `font-body text-base text-sharp`, so plain body text needs no class.

## Setup

```tsx
import { Text, Paragraph } from "alouette";

<Text className="font-heading-extrabold text-4xl">Title</Text>
<Paragraph>Body copy.</Paragraph>
```

## Core Patterns

### Text vs Paragraph

`Paragraph` means "this is prose": one or more sentences, in a `<p>`, selectable
so the reader can copy them. Everything else is `Text` — a label, a heading, a
stat, a table cell, a single value — even when it stands alone on its own line.

A value with its own component keeps that component: a code fragment is `Code`,
a code listing `CodeBlock`, a link `ExternalLinkText` / `LinkText`, a quotation
`Blockquote` (which already wraps its text in a `Paragraph`; block content goes
in a `BlockquoteFrame`).

A `<p>` takes no block content, so a `Paragraph`'s children are inline only —
`Text`, `Code`, `ExternalLinkText`. Nesting a `Paragraph`, a `View` or a
`Box` inside one is invalid DOM on web.

```tsx
<Paragraph>
  Point the client at <Code>{endpointUrl}</Code>, then{" "}
  <ExternalLinkText size="sm" href={docsUrl} text="read the guide" />.
</Paragraph>
<Text className="text-sm text-muted">{endpointUrl}</Text>
```

### Family + weight (one combined utility)

Family and weight are a single utility — never a standalone `font-bold`:

- `font-body`, `font-body-bold`, `font-body-extrabold`
- `font-heading`, `font-heading-bold`, `font-heading-extrabold`
- `font-mono`, `font-mono-bold`, `font-mono-extrabold`

```tsx
<Text className="font-body-bold">Bold body</Text>
<Text className="font-heading-extrabold text-2xl">Heading</Text>
<Text className="font-mono text-sm text-muted">code()</Text>
```

### Size (standard Tailwind, font-size only)

`text-xs` 12 · `text-sm` 14 · `text-base` 16 (default) · `text-lg` 18 · `text-xl` 24 ·
`text-2xl` 32 · `text-3xl` 40 · `text-4xl` 48 · `text-5xl` 64 · `text-6xl` 80.

Pair `font-heading*` with `text-xl` (24px) or larger — the heading family is
tuned for display sizes. For smaller emphasis, use `font-body-bold`.

An all-caps label or a number centered in a fixed-height box (initials in a disc, a
count in a pill) sits slightly high: add `text-trim-cap`. Never on lowercase or
arbitrary text, nor in a box sized by its padding.

### Color (semantic tokens)

`text-sharp` (default) · `text-muted` · `text-accent` · `text-on-accent`
(+ `-muted` variants). Accent color follows the nearest accent scope:

```tsx
<Text accent="brand" className="text-accent">
  Brand-colored
</Text>
```

### Nested Text inherits

A `Text` nested in another `Text` (or a `Paragraph`) drops the `font-body` /
`text-base` / `text-sharp` defaults and inherits the family, weight, color and size it does
not set itself, so a run of a rich-text renderer is a plain `<Text>`:

```tsx
<Text className="font-heading-bold text-xl text-muted">
  Release <Text className="text-accent">24.3</Text> notes
</Text>
```

A nested `Text` that must differ sets that class itself. On native, a `View` between
the two (an inline `Badge`) breaks inheritance.

### Marking what a search matched

`HighlightedText` is a `Text` whose parts matching `query` are marked, ignoring
case and accents ("cafe" marks "café"). It takes the props of `Text`, with the
content in `text`:

```tsx
import { HighlightedText } from "alouette";

<HighlightedText text={project.name} query={search} numberOfLines={1} />;
```

A string is one phrase. When the search looks for each word on its own, split it:
`query={search.split(" ")}`. The mark is in the bold body family, so a text in
another one names its own: `className="font-mono"` with
`highlightClassName="font-mono-bold"`.

It marks a match, it does not filter: a result kept for another reason (its
description matched) shows without a mark. Emphasis that is not a search match is a
nested `<Text className="font-body-bold">`.

## Common Mistakes

### HIGH Using font-bold instead of font-body-bold

Wrong:

```tsx
<Text className="font-bold text-base">Title</Text>
```

Correct:

```tsx
<Text className="font-body-bold text-base">Title</Text>
```

A standalone `font-bold` only appears to work on web: on native each weight is a
separate font file.

### HIGH Using react-native Text instead of alouette Text

Wrong:

```tsx
import { Text } from "react-native";
<Text className="text-muted">Hi</Text>;
```

Correct:

```tsx
import { Text } from "alouette";
<Text className="text-muted">Hi</Text>;
```

react-native's `Text` doesn't participate in theming.

### MEDIUM Coloring text with the raw Tailwind palette

Wrong:

```tsx
<Text className="text-black">Body</Text>
```

Correct:

```tsx
<Text className="text-sharp">Body</Text>
```

The raw palette breaks dark mode.
