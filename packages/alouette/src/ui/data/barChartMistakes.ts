import type { BarChartReferenceLine } from "./BarChartReferenceLines";
import type { BarChartBar } from "./barChartGeometry";
import type { ChartSeries } from "./chartSeries";

interface FindBarChartMistakeParams {
  bars: readonly BarChartBar[];
  series: readonly ChartSeries[];
  /** As given by the app. */
  ticks: readonly number[] | undefined;
  /** The value of the highest mark. */
  highestValue: number;
  referenceLines: readonly BarChartReferenceLine[];
}

/** What would be drawn wrong without a word, for a warning to say. */
export function findBarChartMistake({
  bars,
  series,
  ticks,
  highestValue,
  referenceLines,
}: FindBarChartMistakeParams): string | undefined {
  // Not the other way round: the values of a series the app filtered out may stay.
  const unknownSeries = series.find(({ key }) =>
    bars.every(({ values }) => !(key in values)),
  );
  if (bars.length > 0 && unknownSeries) {
    return `no bar has a value for the series "${unknownSeries.key}": nothing of it is drawn.`;
  }
  const negativeBar = bars.find(({ values }) =>
    series.some(({ key }) => (values[key] ?? 0) < 0),
  );
  if (negativeBar) {
    return `the bar "${negativeBar.key}" has a negative value, drawn as zero.`;
  }

  const positions = bars.flatMap(({ position }) =>
    position === undefined ? [] : [position],
  );
  if (positions.length > 0 && positions.length < bars.length) {
    return "only some bars have a position, so all are evenly spaced.";
  }
  if (positions.some((position, index) => position <= positions[index - 1]!)) {
    return "the positions of the bars are not ascending, so bars overlap.";
  }

  const top = ticks?.at(-1);
  if (top !== undefined && highestValue > top) {
    return `a bar is at ${highestValue}, over the last of the ticks, ${top}: it is cut there.`;
  }

  const indexOf = (key: string): number =>
    bars.findIndex((bar) => bar.key === key);
  for (const { label, value, from, to } of referenceLines) {
    if (top !== undefined && value > top) {
      return `the line "${label}" is over the last of the ticks, ${top}: it is not drawn.`;
    }
    const missingKey = [from, to].find(
      (key) => key !== undefined && indexOf(key) === -1,
    );
    if (missingKey !== undefined) {
      return `the line "${label}" starts or ends at "${missingKey}", which no bar has as its key.`;
    }
    if (from !== undefined && to !== undefined && indexOf(from) > indexOf(to)) {
      return `the line "${label}" ends before it starts: it is not drawn.`;
    }
  }
  return undefined;
}
