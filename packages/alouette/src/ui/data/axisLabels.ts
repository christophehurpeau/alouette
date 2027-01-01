import type { BarSlot } from "./barChartGeometry";

/** At `text-xs`, in px: a little over the average of a year or a date. */
const characterWidth = 7.5;
const labelGap = 8;
/** From there, labels one bar more or less apart still look evenly spread. */
const minUnevenStep = 4;

/** As wide as the text is high: Chinese, Japanese, Korean. */
const wideCharacterWidth = 12;
const wideCharacter = /[\u2E80-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFF00-\uFF60]/g;

/** What a text takes at `text-xs`, estimated: nothing is measured. */
export function estimateLabelWidth(text: string): number {
  const wideCharacters = text.match(wideCharacter)?.length ?? 0;
  return (
    text.length * characterWidth +
    wideCharacters * (wideCharacterWidth - characterWidth)
  );
}

/** Where a text centered on a bar starts, once held inside the plot as it is drawn. */
function startOfLabel(
  center: number,
  width: number,
  plotWidth: number,
): number {
  return Math.max(
    0,
    Math.min(center * plotWidth - width / 2, plotWidth - width),
  );
}

/** From the first bar to the last one, `step` apart, give or take one. */
function spreadOverBothEnds(lastIndex: number, step: number): number[] {
  const intervals = Math.ceil(lastIndex / step);
  return Array.from({ length: intervals + 1 }, (_, index) =>
    Math.round((index * lastIndex) / intervals),
  );
}

function countBackFromLast(lastIndex: number, step: number): number[] {
  return Array.from(
    { length: Math.floor(lastIndex / step) + 1 },
    (_, index) => lastIndex - index * step,
  ).toReversed();
}

interface PickAxisLabelsParams {
  labels: readonly string[];
  slots: readonly BarSlot[];
  /** In px, at a font scale of 1. */
  plotWidth: number;
}

/**
 * The bars whose label shows: the closest ones that do not touch, evenly apart.
 * The last bar always has its label, the first one too when that costs no more
 * than one of the others.
 */
export function pickAxisLabels({
  labels,
  slots,
  plotWidth,
}: PickAxisLabelsParams): number[] {
  const fits = (indexes: readonly number[]): boolean => {
    let previousEnd = Number.NEGATIVE_INFINITY;
    return indexes.every((index) => {
      const width = estimateLabelWidth(labels[index]!);
      const start = startOfLabel(slots[index]!.center, width, plotWidth);
      const isClear = start >= previousEnd + labelGap;
      previousEnd = start + width;
      return isClear;
    });
  };

  const lastIndex = labels.length - 1;
  if (lastIndex < 0) return [];
  let fromLast: number[] | undefined;
  for (let step = 1; step <= lastIndex; step++) {
    if (lastIndex % step === 0 || step >= minUnevenStep) {
      const overBothEnds = spreadOverBothEnds(lastIndex, step);
      if (fits(overBothEnds)) {
        return fromLast && fromLast.length > overBothEnds.length + 1
          ? fromLast
          : overBothEnds;
      }
    }
    if (!fromLast) {
      const indexes = countBackFromLast(lastIndex, step);
      if (fits(indexes)) fromLast = indexes;
    }
  }
  return fromLast ?? [lastIndex];
}

/**
 * Widths of the plot, in px, from which a set of labels is shown. The classes of
 * `BarChartLabel` hold the same ones, in rem.
 */
const plotWidths = {
  from160: 160,
  from210: 210,
  from280: 280,
  from360: 360,
  from520: 520,
} as const;

type PlotWidthName = keyof typeof plotWidths;

/** Whether a label shows at each width. */
export type LabelSets = Record<PlotWidthName, boolean>;

function toSets(isShown: (name: PlotWidthName) => boolean): LabelSets {
  return {
    from160: isShown("from160"),
    from210: isShown("from210"),
    from280: isShown("from280"),
    from360: isShown("from360"),
    from520: isShown("from520"),
  };
}

interface FontScaleParams {
  /** Of the system, on native: a larger text leaves room for fewer labels. */
  fontScale: number;
}

export interface AxisLabel {
  index: number;
  sets: LabelSets;
}

/** One set of labels per width, for container queries to choose from. */
export function listAxisLabels({
  fontScale,
  ...params
}: FontScaleParams & Omit<PickAxisLabelsParams, "plotWidth">): AxisLabel[] {
  const pick = (name: PlotWidthName): Set<number> =>
    new Set(
      pickAxisLabels({ ...params, plotWidth: plotWidths[name] / fontScale }),
    );
  const picked: Record<PlotWidthName, Set<number>> = {
    from160: pick("from160"),
    from210: pick("from210"),
    from280: pick("from280"),
    from360: pick("from360"),
    from520: pick("from520"),
  };
  return params.labels
    .map((_, index) => ({
      index,
      sets: toSets((name) => picked[name].has(index)),
    }))
    .filter(({ sets }) => Object.values(sets).includes(true));
}

/** Of its slot, the `w-[70%]` of `BarChartColumn`. */
const barShare = 0.7;
/** Of the ground around the value of a bar, on both sides. */
const valuePadding = 8;

interface ListValueLabelsParams extends FontScaleParams {
  /** By bar: `undefined` for those whose value is not written. */
  texts: readonly (string | undefined)[];
  slots: readonly BarSlot[];
  /** The value each bar reaches. */
  heights: readonly number[];
}

export interface ValueLabel {
  index: number;
  text: string;
  /** The value it stands over. */
  height: number;
  sets: LabelSets;
}

/**
 * The value of a bar stands over it, and over the higher ones beside it that its
 * text is wide enough to cross: none on a wide plot, one or two on a phone. Of
 * two that would touch, the last bar keeps its own, then the highest.
 */
export function listValueLabels({
  texts,
  slots,
  heights,
  fontScale,
}: ListValueLabelsParams): ValueLabel[] {
  const labels = texts
    .flatMap((text, index) => (text === undefined ? [] : [{ index, text }]))
    .toSorted((a, b) => heights[b.index]! - heights[a.index]!);
  const lastIndex = Math.max(...labels.map(({ index }) => index));
  const byPriority = [
    ...labels.filter(({ index }) => index === lastIndex),
    ...labels.filter(({ index }) => index !== lastIndex),
  ];

  const placeAt = (name: PlotWidthName): Map<number, number> => {
    const plotWidth = plotWidths[name] / fontScale;
    const placed: { start: number; end: number }[] = [];
    const heightByIndex = new Map<number, number>();
    for (const { index, text } of byPriority) {
      const width = estimateLabelWidth(text) + valuePadding;
      const start = startOfLabel(slots[index]!.center, width, plotWidth);
      const end = start + width;
      if (placed.some((other) => start < other.end && end > other.start)) {
        continue;
      }
      placed.push({ start, end });
      const crossed = heights.filter((_, other) => {
        const slot = slots[other]!;
        const halfBar = (slot.width * barShare) / 2;
        return (
          (slot.center + halfBar) * plotWidth > start + valuePadding / 2 &&
          (slot.center - halfBar) * plotWidth < end - valuePadding / 2
        );
      });
      heightByIndex.set(index, Math.max(heights[index]!, ...crossed));
    }
    return heightByIndex;
  };
  const placedByName: Record<PlotWidthName, Map<number, number>> = {
    from160: placeAt("from160"),
    from210: placeAt("from210"),
    from280: placeAt("from280"),
    from360: placeAt("from360"),
    from520: placeAt("from520"),
  };

  return labels.flatMap(({ index, text }) => {
    const ownHeights = Object.values(placedByName).flatMap(
      (placed) => placed.get(index) ?? [],
    );
    return [...new Set(ownHeights)].map((height) => ({
      index,
      text,
      height,
      sets: toSets((name) => placedByName[name].get(index) === height),
    }));
  });
}
