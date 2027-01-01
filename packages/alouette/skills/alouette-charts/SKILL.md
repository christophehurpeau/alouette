---
name: alouette-charts
description: >
  Draw data: BarChart (a bar per week, month or year, stacked or side by side,
  over an axis), BreakdownBar (a total and its parts on one bar), ChartLegend
  (what each color stands for). Load when showing a chart, a graph, a histogram
  of counts over time, activity per day, a trend with a limit or a target, a
  breakdown, a share of a total, storage by type, a stacked or split bar, a
  legend, or before installing a chart library. One key figure is alouette-data,
  one value in progress alouette-feedback, the colors alouette-theming.
sources:
  - packages/alouette/src/ui/data/chartSeries.ts
  - packages/alouette/src/ui/data/ChartLegend.tsx
  - packages/alouette/src/ui/data/ChartLegend.stories.tsx
  - packages/alouette/src/ui/data/BarChart.tsx
  - packages/alouette/src/ui/data/BarChart.stories.tsx
  - packages/alouette/src/ui/data/BarChartReferenceLines.tsx
  - packages/alouette/src/ui/data/barChartGeometry.ts
  - packages/alouette/src/ui/data/barChartMistakes.ts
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
| a value, or a few, per day, week, month or year     | `BarChart`, with a `ChartLegend` from two series on    |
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

## BarChart

One bar per period, over an axis that starts at zero. The app gives the texts; the
scale, the labels that fit and the reading of each bar with a pointer, a finger, the
keyboard or a screen reader are the chart's.

```tsx
import { BarChart, ChartLegend, type ChartSeries, View } from "alouette";

const series: ChartSeries[] = [
  { key: "paid", label: "Paid", colorClassName: "bg-mark-success" },
  { key: "late", label: "Late", colorClassName: "bg-mark-danger" },
];

<View className="gap-sm">
  <ChartLegend entries={series} />
  <BarChart
    aria-label="214 invoices over 12 months: 198 paid, 16 late"
    layout="stacked"
    series={series}
    bars={months.map(({ id, name, paid, late }) => ({
      key: id,
      label: name,
      values: { paid, late },
      description: `${name}: ${paid} invoices paid, ${late} late`,
    }))}
    formatTick={formatCount}
  />
</View>;
```

- `description` is the whole text of a bar, shown when it is read and the only one a
  screen reader gets: its period, each value with its unit, and a limit if there is one.
  `label` is the short name under the bar; those without room are left out.
- `aria-label` says the result and the span, not "Chart of the invoices".
- `layout="stacked"` is for series that add up to a total. Others stay side by side, the
  default.
- A value that is not known is `null`, and `description` says so ("no sales"). `0` is a
  known zero, with a mark of its own.
- `formatTick` writes the axis, in the app's language: short texts, they take the width
  of the plot.
- `className="h-[160px]"` sets the height, 220px by default. The width is the one of the
  parent: in a row, put the chart in a `<View className="flex-1">`. Give a chart 200px of width
  at least. On native, the text of the bar read is under it, in addition.
- The names of periods can be guessed when some are left out, those of countries or
  products cannot: a few short ones fit, more are a ranked list.

### The axis

The steps are round decimal numbers. Give `ticks`, from 0, for a fixed scale or another unit:

```tsx
<BarChart ticks={[0, 25, 50, 75, 100]} formatTick={(percent) => `${percent}%`} … />

{/* values in minutes */}
<BarChart ticks={[0, 120, 240, 360]} formatTick={(minutes) => `${minutes / 60}h`} … />
```

### Options of a bar, and lines

- `valueLabel` writes a value over its bar: the first and the last, or the highest, never
  all of them.
- `position` places bars at uneven intervals, surveys or releases: the year, on every bar.
- `referenceLines` are limits, targets and averages, named with their number. `from` and
  `to`, keys of bars, are for a line that changed:

```tsx
referenceLines={[
  { value: 300, label: "Quota 300", to: "2026-05" },
  { value: 500, label: "Quota 500", from: "2026-06" },
]}
```

### Around the chart

- Loading: `<View role="status" aria-label="Loading the invoices" className="skeleton h-[220px]" />`.
- Refreshing: keep the bars, in a `<View aria-busy className="opacity-60">`.
- Nothing to show: an `EmptyState` in place of the chart.
- Exact figures to look up or copy: a table in a `Disclosure` under the chart.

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

It is a `grid` whose `gridcell`s are named "You, 9 votes" on web: tests find it that way,
as a `BarChart` and its bars, named by their `description`.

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

### HIGH `0` for a value that is not known

Wrong: `values: { sales: month.sales ?? 0 }`

Correct:

```tsx
values: { sales: month.sales ?? null },
description: month.sales === undefined ? `${name}: not counted yet` : `${name}: ${month.sales} sales`,
```

A month that was not counted reads as a month without sales.

### HIGH Stacking values that do not add up

Prices, averages and percentages of different totals stacked give a height that means
nothing: leave `layout` out, or draw one chart per value.

### MEDIUM Two units on one chart

There is one axis. Orders and revenue are two `BarChart`s, one under the other.

### MEDIUM Ten named parts

Past four, the colors run out and the last parts are slivers. Add up the smallest in one
"Other" part, in `bg-mark-neutral`.

### MEDIUM A legend for a single series

The title of the chart names it: leave the legend out.
