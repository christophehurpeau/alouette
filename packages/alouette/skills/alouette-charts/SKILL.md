---
name: alouette-charts
description: >
  Draw data: BreakdownBar (a total and its parts on one bar), ChartLegend (what
  each color of a chart stands for), and the one definition a chart and its
  legend share. Load when showing a breakdown, a distribution, a share of a
  total, storage by type, votes by person, a stacked or split bar, a legend, or
  when several colors stand for several things. One key figure is alouette-data,
  one value in progress alouette-feedback, the colors alouette-theming.
sources:
  - packages/alouette/src/ui/data/chartSeries.ts
  - packages/alouette/src/ui/data/ChartLegend.tsx
  - packages/alouette/src/ui/data/ChartLegend.stories.tsx
  - packages/alouette/src/ui/data/BreakdownBar.tsx
  - packages/alouette/src/ui/data/BreakdownBar.stories.tsx
  - packages/alouette/src/ui/data/breakdownParts.ts
---

This skill builds on alouette-theming: read
[Color a dot, a bar, a part](../alouette-theming/SKILL.md#color-a-dot-a-bar-a-part-the-marks)
first. An app with a custom palette runs its `writeTheme` script before its first
chart, or the marks are invisible.

# alouette — Charts

## Pick the component

| The app shows                                       | Use                                                    |
| --------------------------------------------------- | ------------------------------------------------------ |
| a total and the parts it is made of, up to 4 named  | `BreakdownBar` with a `ChartLegend`                    |
| a quota and what fills it                           | `BreakdownBar` with a "Free" part in `bg-mark-neutral` |
| rows compared with each other, each one split       | a `BreakdownBar` per row, all with the same `max`      |
| what the colors of a chart of the app's own are for | `ChartLegend`                                          |
| values ranked, one bar per row for one value        | rows of the app's own: they are not parts of a total   |
| one key figure and how it moved                     | `Stat` (alouette-data/SKILL.md)                        |
| the completion of a task                            | `LinearProgress` (alouette-feedback/SKILL.md)          |

## One definition for the chart and its legend

`ChartSeries` is a `key`, a `label` and a `colorClassName`. Write it once and give the
same array to the chart and to the legend: the names, the colors and the order cannot
differ. The library formats and translates nothing, so `label` and `valueLabel` are the
app's texts. A `label` is a name ("Merged"), not the end of a sentence ("merged this
week"): it is read on its own.

```tsx
import { BreakdownBar, type BreakdownPart, ChartLegend, View } from "alouette";

const parts: BreakdownPart[] = [
  {
    key: "photos",
    label: "Photos",
    colorClassName: "bg-mark-brand",
    value: photos,
    valueLabel: formatSize(photos),
  },
  {
    key: "videos",
    label: "Videos",
    colorClassName: "bg-mark-brand-opposed",
    value: videos,
    valueLabel: formatSize(videos),
  },
];

<View className="gap-xs">
  <BreakdownBar aria-hidden parts={parts} />
  <ChartLegend entries={parts} />
</View>;
```

## BreakdownBar

- `aria-hidden` when the legend gives every value, which a screen reader would
  otherwise go through twice. Without such a legend, an `aria-label` says the breakdown
  in words: "3 of 12 members cast half of the votes", not "Votes".
- `max` makes bars comparable: the largest total, the same on each. Alone, a bar is
  always full.
- A part at zero is not drawn, and keeps its entry in the legend.
- While loading, `<View className="skeleton h-[8px]" />`. With nothing to break down, an
  `EmptyState`.

### Parts the legend cannot list

`withTooltips` lets the reader go through the parts, with a pointer, a finger or the
arrow keys; on native, the part read is written under the bar. It is for parts that
are many or have no name of their own. What matters is still on screen without it, in
the legend or a headline.

```tsx
<BreakdownBar
  withTooltips
  aria-label="3 of 12 members cast half of the votes"
  parts={ballots.map(({ id, votes, isMine }) => ({
    key: id,
    label: isMine ? "You" : "Another member",
    colorClassName: isMine ? "bg-mark-brand" : "bg-mark-neutral",
    value: votes,
    valueLabel: `${votes} votes`,
  }))}
/>
<ChartLegend
  entries={[
    { key: "mine", label: "You", colorClassName: "bg-mark-brand", valueLabel: "12%" },
    { key: "others", label: "11 others", colorClassName: "bg-mark-neutral", valueLabel: "88%" },
  ]}
/>
```

It is a `grid` whose `gridcell`s are named "You, 9 votes" on web: tests find it that way.

## ChartLegend

Names alone over a chart with an axis, names and values (`valueLabel`) where the chart
writes none. Its entries are in the order of the marks. `className="flex-col"` puts one
per line.

## Common Mistakes

### HIGH A color by rank instead of by series

Wrong:

```tsx
visibleSeries.map((item, index) => ({
  ...item,
  colorClassName: colors[index]!,
}));
```

Correct:

```tsx
const allSeries: ChartSeries[] = [
  { key: "desktop", label: "Desktop", colorClassName: "bg-mark-brand" },
  { key: "phone", label: "Phone", colorClassName: "bg-mark-brand-opposed" },
];
allSeries.filter(({ key }) => visibleKeys.has(key));
```

Hiding the first series hands its color to the second one.

### MEDIUM Ten named parts

Past four, the colors run out and the last parts are slivers. Add up the smallest in one
"Other" part, in `bg-mark-neutral`.

### MEDIUM A legend for a single series

The title of the chart names it: leave the legend out.
