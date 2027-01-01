import { describe, expect, it } from "vitest";
import {
  estimateLabelWidth,
  listAxisLabels,
  listValueLabels,
  pickAxisLabels,
} from "./axisLabels.ts";
import { computeBarSlots } from "./barChartGeometry.ts";

function days(count: number, step = 1): string[] {
  return Array.from({ length: count }, (_, index) =>
    new Date(Date.UTC(2026, 8, 7 + index * step)).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }),
  );
}

function years(first: number, last: number): string[] {
  return Array.from({ length: last - first + 1 }, (_, index) =>
    String(first + index),
  );
}

function pick(labels: string[], plotWidth: number, positions?: number[]) {
  const slots = computeBarSlots(
    labels.map((_, index) => ({ position: positions?.[index] })),
  );
  return pickAxisLabels({ labels, slots, plotWidth }).map(
    (index) => labels[index],
  );
}

describe("pickAxisLabels", () => {
  it("names every bar when they fit", () => {
    expect(pick(years(2020, 2024), 240)).toEqual(years(2020, 2024));
    expect(pick(["Sep 7"], 160)).toEqual(["Sep 7"]);
    expect(pick([], 160)).toEqual([]);
  });

  it("names both ends of many bars", () => {
    expect(pick(days(14, 7), 240)).toEqual([
      "Sep 7",
      "Oct 5",
      "Nov 9",
      "Dec 7",
    ]);
    expect(pick(days(90), 160)).toEqual(["Sep 7", "Oct 22", "Dec 5"]);
    expect(pick(years(2014, 2024), 240)).toEqual([
      "2014",
      "2016",
      "2018",
      "2020",
      "2022",
      "2024",
    ]);
  });

  it("keeps short steps even, counted from the last bar", () => {
    const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
    expect(pick(months, 240)).toEqual([
      "Feb",
      "Apr",
      "Jun",
      "Aug",
      "Oct",
      "Dec",
    ]);
  });

  it("names the first bar rather than one more of the others", () => {
    expect(pick(years(2014, 2024), 210)).toEqual([
      "2014",
      "2017",
      "2021",
      "2024",
    ]);
  });

  it("gives room to wide characters", () => {
    expect(estimateLabelWidth("9月7日")).toBe(39);
  });

  it("keeps the last label when no two fit", () => {
    expect(pick(["September 7, 2026", "October 7, 2026"], 160)).toEqual([
      "October 7, 2026",
    ]);
  });

  it("places labels at the scale of the positions", () => {
    const surveys = [1971, 1979, 1986, 1995, 2000, 2008, 2014, 2019, 2025];
    for (const plotWidth of [160, 210, 240]) {
      const labels = pick(surveys.map(String), plotWidth, surveys);
      expect(labels[0]).toBe("1971");
      expect(labels.at(-1)).toBe("2025");
    }
  });
});

describe("listAxisLabels", () => {
  const labels = days(14, 7);
  const slots = computeBarSlots(labels.map(() => ({})));

  it("says at which widths a label shows, and leaves out the others", () => {
    const listed = listAxisLabels({ labels, slots, fontScale: 1 });
    expect(listed.at(-1)).toMatchObject({
      index: 13,
      sets: { from160: true, from280: true, from520: true },
    });
    expect(listed.find(({ index }) => index === 1)).toMatchObject({
      index: 1,
      sets: { from160: false, from210: false, from280: false, from520: true },
    });
    expect(listed.some(({ index }) => index === 2)).toBe(false);
  });

  it("names fewer bars in a larger text", () => {
    const count = (fontScale: number): number =>
      listAxisLabels({ labels, slots, fontScale }).filter(
        ({ sets }) => sets.from520,
      ).length;
    expect(count(2)).toBeLessThan(count(1));
  });
});

describe("listValueLabels", () => {
  const rising = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const slots = computeBarSlots(rising.map(() => ({})));
  const list = (written: number[], heights = rising) =>
    listValueLabels({
      texts: heights.map((_, index) =>
        written.includes(index) ? "8,420" : undefined,
      ),
      slots,
      heights,
      fontScale: 1,
    });

  it("writes nothing when no bar has a value to write", () => {
    expect(list([])).toEqual([]);
  });

  it("stands over its bar when it crosses no higher one", () => {
    const [label, ...others] = list([8]);
    expect(others).toEqual([]);
    expect(label).toMatchObject({ index: 8, height: 9 });
    expect(Object.values(label!.sets)).not.toContain(false);
  });

  it("stands over the higher bar beside it, where the plot is narrow", () => {
    const labels = list([0]);
    expect(labels.find(({ sets }) => sets.from520)?.height).toBe(1);
    expect(labels.find(({ sets }) => sets.from160)?.height).toBeGreaterThan(1);
  });

  it("keeps the last value, then the highest, where two would touch", () => {
    const shownAt = (labels: ReturnType<typeof list>): number[] =>
      labels.filter(({ sets }) => sets.from160).map(({ index }) => index);
    const heights = [1, 2, 9, 4, 5, 6, 7, 12, 8];
    expect(shownAt(list([7, 8], heights))).toEqual([8]);
    expect(shownAt(list([1, 2, 8], heights))).toEqual([2, 8]);
  });
});
