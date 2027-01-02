import type { ChartSeries } from "./chartSeries";

export interface BarChartBar {
  /** Unique in the chart: the start of the period, an id. */
  key: string;
  /**
   * Short name under the bar: "Sep 14", "2024". Left out where there is no room
   * for it.
   */
  label: string;
  /**
   * By the `key` of the series. `null`, or no value, is one that is not known:
   * nothing is drawn. Zero draws a thin neutral mark on the axis.
   */
  values: Readonly<Record<string, number | null | undefined>>;
  /**
   * The bar in words, its period included: "9 merged, 1 closed, week of Sep 14".
   * Shown when the bar is read, and all that assistive tech gets of it.
   */
  description: string;
  /**
   * Written over the bar. For the few that tell the story: the first, the last,
   * the highest.
   */
  valueLabel?: string;
  /**
   * Where the bar stands on the axis, for periods at uneven intervals: its year.
   * Ascending, on every bar or on none.
   */
  position?: number;
}

export type BarChartLayout = "grouped" | "stacked";

export interface BarPart {
  key: string;
  colorClassName: string;
  value: number;
}

/** One rectangle on the axis: a series of a group, or a whole stack. */
export interface BarMark {
  key: string;
  /** `zero` is known, `missing` is not. */
  kind: "bar" | "missing" | "zero";
  value: number;
  /** From the axis up; empty for a `zero` or a `missing`. */
  parts: BarPart[];
}

interface SeriesValue {
  series: ChartSeries;
  /** `undefined` when it is not known. */
  value: number | undefined;
}

function toMark(key: string, values: readonly SeriesValue[]): BarMark {
  const parts = values.flatMap(({ series, value }) =>
    value === undefined || value <= 0
      ? []
      : [{ key: series.key, colorClassName: series.colorClassName, value }],
  );
  if (parts.length > 0) {
    const value = parts.reduce((sum, part) => sum + part.value, 0);
    return { key, kind: "bar", value, parts };
  }
  const isKnown =
    values.length > 0 && values.every(({ value }) => value !== undefined);
  return { key, kind: isKnown ? "zero" : "missing", value: 0, parts };
}

export function toMarks(
  bar: BarChartBar,
  series: readonly ChartSeries[],
  layout: BarChartLayout,
): BarMark[] {
  const values = series.map((item): SeriesValue => {
    const value = bar.values[item.key];
    return {
      series: item,
      value:
        typeof value === "number" && Number.isFinite(value) ? value : undefined,
    };
  });
  return layout === "stacked"
    ? [toMark("stack", values)]
    : values.map((value) => toMark(value.series.key, [value]));
}

/** In shares of the plot, from its left edge. */
export interface BarSlot {
  center: number;
  width: number;
}

/**
 * Slots as wide as the smallest distance between two bars. Without positions the
 * bars are one apart, which makes the slots fill the plot.
 */
export function computeBarSlots(
  bars: readonly Pick<BarChartBar, "position">[],
): BarSlot[] {
  const hasPositions = bars.every(({ position }) => position !== undefined);
  const positions = bars.map(({ position }, index) =>
    hasPositions && position !== undefined ? position : index,
  );
  const first = positions[0] ?? 0;
  const last = positions.at(-1) ?? 0;
  const distances = positions
    .slice(1)
    .map((position, index) => position - positions[index]!)
    .filter((distance) => distance > 0);
  const slot = distances.length > 0 ? Math.min(...distances) : 1;
  const length = last - first + slot;
  return positions.map((position) => ({
    center: (position - first + slot / 2) / length,
    width: slot / length,
  }));
}

export interface BarSpan {
  start: number;
  end: number;
}

/** From the slot of the bar `from` to the one of `to`, the edges by default. */
export function computeSpan(
  bars: readonly Pick<BarChartBar, "key">[],
  slots: readonly BarSlot[],
  { from, to }: { from?: string; to?: string },
): BarSpan {
  const slotOf = (key: string | undefined): BarSlot | undefined =>
    key === undefined
      ? undefined
      : slots[bars.findIndex((bar) => bar.key === key)];
  const first = slotOf(from);
  const last = slotOf(to);
  return {
    start: first ? first.center - first.width / 2 : 0,
    end: last ? last.center + last.width / 2 : 1,
  };
}

/** The height of a value in the plot, in percent, cut at its top. */
export function toHeight(value: number, axisTop: number): `${number}%` {
  return `${Math.min(Math.max(value / axisTop, 0), 1) * 100}%`;
}
