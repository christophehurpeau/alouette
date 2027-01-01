import { describe, expect, it } from "vitest";
import type { BarChartReferenceLine } from "./BarChartReferenceLines.tsx";
import type { BarChartBar } from "./barChartGeometry.ts";
import { findBarChartMistake } from "./barChartMistakes.ts";

function barOf(
  key: string,
  values: BarChartBar["values"],
  position?: number,
): BarChartBar {
  return { key, label: key, description: key, values, position };
}

function findMistake(
  bars: BarChartBar[],
  params: {
    ticks?: number[];
    highestValue?: number;
    referenceLines?: BarChartReferenceLine[];
  } = {},
): string | undefined {
  return findBarChartMistake({
    bars,
    series: [{ key: "web", label: "Web", colorClassName: "a" }],
    ticks: params.ticks,
    highestValue: params.highestValue ?? 0,
    referenceLines: params.referenceLines ?? [],
  });
}

function lineOf(
  value: number,
  from?: string,
  to?: string,
): BarChartReferenceLine {
  return { value, label: "Limit", from, to };
}

describe("findBarChartMistake", () => {
  it("finds nothing in a chart drawn as given", () => {
    expect(
      findMistake(
        // The store is a series the app filtered out.
        [barOf("a", { web: null, store: 2 }, 1), barOf("b", { web: 0 }, 4)],
        {
          ticks: [0, 5],
          highestValue: 3,
          referenceLines: [lineOf(5, "a", "b")],
        },
      ),
    ).toBeUndefined();
    expect(findMistake([])).toBeUndefined();
  });

  it.each([
    ['the series "web"', [barOf("a", { wbe: 3 })], {}],
    ["negative", [barOf("a", { web: -3 })], {}],
    ["only some bars", [barOf("a", { web: 1 }, 1), barOf("b", {})], {}],
    ["not ascending", [barOf("a", { web: 1 }, 2), barOf("b", {}, 1)], {}],
    ["cut", [barOf("a", { web: 9 })], { ticks: [0, 5], highestValue: 9 }],
    [
      "over the last of the ticks",
      [barOf("a", { web: 1 })],
      { ticks: [0, 5], referenceLines: [lineOf(8)] },
    ],
    [
      "which no bar has",
      [barOf("a", { web: 1 })],
      { referenceLines: [lineOf(8, "z")] },
    ],
    [
      "ends before it starts",
      [barOf("a", { web: 1 }), barOf("b", { web: 1 })],
      { referenceLines: [lineOf(8, "b", "a")] },
    ],
  ])("says what is drawn wrong: %s", (text, bars, params) => {
    expect(findMistake(bars, params)).toContain(text);
  });
});
