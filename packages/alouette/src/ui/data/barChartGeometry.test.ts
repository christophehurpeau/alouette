import { describe, expect, it } from "vitest";
import {
  type BarChartBar,
  computeBarSlots,
  computeSpan,
  toMarks,
} from "./barChartGeometry.ts";
import type { ChartSeries } from "./chartSeries.ts";

const series: ChartSeries[] = [
  { key: "merged", label: "Merged", colorClassName: "a" },
  { key: "closed", label: "Closed", colorClassName: "b" },
];

function barOf(values: BarChartBar["values"]): BarChartBar {
  return { key: "week", label: "week", description: "week", values };
}

function kindsOf(
  values: BarChartBar["values"],
  layout: "grouped" | "stacked",
): string[] {
  return toMarks(barOf(values), series, layout).map(({ kind }) => kind);
}

describe("toMarks", () => {
  it("stacks the parts in the order of the series, without the empty ones", () => {
    const [mark] = toMarks(barOf({ closed: 2, merged: 6 }), series, "stacked");
    expect(mark).toMatchObject({ kind: "bar", value: 8 });
    expect(mark?.parts.map(({ key }) => key)).toEqual(["merged", "closed"]);
    const [single] = toMarks(
      barOf({ merged: 0, closed: 2 }),
      series,
      "stacked",
    );
    expect(single?.parts.map(({ key }) => key)).toEqual(["closed"]);
  });

  it("gives each series of a group its mark, a missing one included", () => {
    expect(kindsOf({ merged: 6, closed: null }, "grouped")).toEqual([
      "bar",
      "missing",
    ]);
    expect(kindsOf({ merged: 0 }, "grouped")).toEqual(["zero", "missing"]);
  });

  it("tells a stack known to be zero from one that is not known", () => {
    expect(kindsOf({ merged: 0, closed: 0 }, "stacked")).toEqual(["zero"]);
    expect(kindsOf({ merged: 0, closed: null }, "stacked")).toEqual([
      "missing",
    ]);
    expect(kindsOf({ merged: 3, closed: null }, "stacked")).toEqual(["bar"]);
  });

  it("takes an invalid value for a missing one, a negative one for zero", () => {
    expect(kindsOf({ merged: Number.NaN, closed: -4 }, "grouped")).toEqual([
      "missing",
      "zero",
    ]);
  });
});

describe("computeBarSlots", () => {
  it("fills the plot with even slots", () => {
    expect(computeBarSlots([{}, {}, {}, {}])).toEqual([
      { center: 0.125, width: 0.25 },
      { center: 0.375, width: 0.25 },
      { center: 0.625, width: 0.25 },
      { center: 0.875, width: 0.25 },
    ]);
    expect(computeBarSlots([{}])).toEqual([{ center: 0.5, width: 1 }]);
  });

  it("places positions at scale, in slots that never overlap", () => {
    const slots = computeBarSlots(
      [2000, 2010, 2015].map((position) => ({ position })),
    );
    expect(slots).toEqual([
      { center: 0.125, width: 0.25 },
      { center: 0.625, width: 0.25 },
      { center: 0.875, width: 0.25 },
    ]);
  });
});

describe("computeSpan", () => {
  const bars = ["a", "b", "c", "d"].map((key) => ({ key }));
  const slots = computeBarSlots(bars.map(() => ({})));

  it("covers the whole plot by default", () => {
    expect(computeSpan(bars, slots, {})).toEqual({ start: 0, end: 1 });
  });

  it("goes from the edge of a bar to the one of another", () => {
    expect(computeSpan(bars, slots, { from: "b", to: "c" })).toEqual({
      start: 0.25,
      end: 0.75,
    });
  });
});
