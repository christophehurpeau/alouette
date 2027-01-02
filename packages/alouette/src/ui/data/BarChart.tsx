import { type ReactNode, useEffect } from "react";
import { PixelRatio, Platform } from "react-native";
import { tv } from "../../core/tv";
import { View } from "../primitives/View";
import { BarChartColumn } from "./BarChartColumn";
import { BarChartFrame, type BarChartFrameProps } from "./BarChartFrame";
import { BarChartLabel } from "./BarChartLabel";
import {
  BarChartLineNames,
  BarChartLines,
  type BarChartReferenceLine,
} from "./BarChartReferenceLines";
import { BarChartGrid, BarChartTicks } from "./BarChartTicks";
import { MarkReadingOutput } from "./MarkReadingOutput";
import { listAxisLabels, listValueLabels } from "./axisLabels";
import {
  type BarChartBar,
  type BarChartLayout,
  type BarMark,
  type BarSlot,
  computeBarSlots,
  computeSpan,
  toHeight,
  toMarks,
} from "./barChartGeometry";
import { findBarChartMistake } from "./barChartMistakes";
import type { ChartSeries } from "./chartSeries";
import { markSurfaceClassName } from "./markReading";
import { useMarkReading } from "./useMarkReading";
import { computeValueTicks } from "./valueTicks";

/** From there the gaps in a group would take the room of its bars on a phone. */
const maxSeparatedMarks = 60;

const readableBarsVariants = tv({
  slots: {
    nativeRoot: "w-full gap-xxs",
    surface: ["absolute inset-0", markSurfaceClassName],
    row: "flex-1",
  },
});

interface DrawnBar {
  bar: BarChartBar;
  slot: BarSlot;
  marks: BarMark[];
  highestValue: number;
}

interface ReadableBarsProps {
  "aria-label": string;
  drawnBars: readonly DrawnBar[];
  axisTop: number;
  crowded: boolean;
  /** Made by the parent, so that reading a bar renders nothing of it again. */
  frame: BarChartFrameProps;
}

function ReadableBars({
  "aria-label": ariaLabel,
  drawnBars,
  axisTop,
  crowded,
  frame,
}: ReadableBarsProps): ReactNode {
  const { readIndex, surfaceProps, getMarkProps, outputProps } = useMarkReading(
    {
      "aria-label": ariaLabel,
      marks: drawnBars.map(({ bar: { key, description } }) => ({
        key,
        text: description,
      })),
      startOn: "last",
    },
  );
  const styles = readableBarsVariants();
  const chart = (
    <>
      <BarChartFrame {...frame}>
        <View {...surfaceProps} className={styles.surface()}>
          <View role="row" className={styles.row()}>
            {drawnBars.map(({ bar, slot, marks }, index) => (
              <BarChartColumn
                key={bar.key}
                {...getMarkProps(index)}
                slot={slot}
                marks={marks}
                description={bar.description}
                axisTop={axisTop}
                read={index === readIndex}
                crowded={crowded}
              />
            ))}
          </View>
        </View>
      </BarChartFrame>
      <MarkReadingOutput {...outputProps} />
    </>
  );
  // Under the chart on native, the text adds its height to the one of the frame,
  // or the bars would move with its number of lines.
  // On web it is a panel, and the frame is the root.
  return Platform.OS === "web" ? (
    chart
  ) : (
    <View className={styles.nativeRoot()}>{chart}</View>
  );
}

export interface BarChartProps {
  /** What is counted, the result and the span, in words: read before the bars. */
  "aria-label": string;
  /** The oldest first. */
  bars: readonly BarChartBar[];
  /**
   * What the colors stand for; a single one for a chart of one value. The same
   * array goes to `ChartLegend`.
   */
  series: readonly ChartSeries[];
  /**
   * `stacked` for series that add up to a total, the first one at the bottom.
   * Defaults to `grouped`, side by side.
   */
  layout?: BarChartLayout;
  /** Writes a value of the axis, in the language of the app. */
  formatTick: (value: number) => string;
  /**
   * The values the axis draws a line at, from 0: the last one is the top of the
   * plot. Defaults to round steps that hold every bar and reference line. Give
   * them for a fixed scale (0 to 100%), or a unit that is not decimal (hours).
   */
  ticks?: readonly number[];
  /** A limit, a target, an average. */
  referenceLines?: readonly BarChartReferenceLine[];
  /**
   * Sets the height, labels included: `h-[220px]` by default. The chart is as
   * wide as its parent: in a row, put it in a `View` with `flex-1`.
   */
  className?: string;
}

/**
 * One bar per period over an axis that starts at zero: pull requests per week,
 * orders and returns per month. Values to rank, or with long names, are a list.
 */
export function BarChart({
  "aria-label": ariaLabel,
  bars,
  series,
  layout = "grouped",
  formatTick,
  ticks: givenTicks,
  referenceLines = [],
  className,
}: BarChartProps): ReactNode {
  const slots = computeBarSlots(bars);
  const drawnBars = bars.map((bar, index): DrawnBar => {
    const marks = toMarks(bar, series, layout);
    return {
      bar,
      slot: slots[index]!,
      marks,
      highestValue: Math.max(0, ...marks.map(({ value }) => value)),
    };
  });
  const barValues = drawnBars.map(({ highestValue }) => highestValue);
  const tickValues =
    givenTicks ??
    computeValueTicks(
      barValues,
      formatTick,
      referenceLines.map(({ value }) => value),
    );
  // Ticks without one over zero leave the plot to the highest bar.
  const axisTop = tickValues.at(-1) || Math.max(...barValues) || 1;
  const ticks = tickValues.map((value) => ({
    value,
    text: formatTick(value),
    bottom: toHeight(value, axisTop),
  }));

  const mistake =
    process.env.NODE_ENV === "production"
      ? undefined
      : findBarChartMistake({
          bars,
          series,
          ticks: givenTicks,
          highestValue: Math.max(0, ...barValues),
          referenceLines,
        });
  useEffect(() => {
    if (mistake) console.warn(`[Alouette] BarChart: ${mistake}`);
  }, [mistake]);

  const fontScale = PixelRatio.getFontScale();
  const frame: BarChartFrameProps = {
    className,
    withValueLabels: bars.some(({ valueLabel }) => valueLabel !== undefined),
    lineNames: <BarChartLineNames lines={referenceLines} />,
    ticks: <BarChartTicks ticks={ticks} />,
    grid: (
      <>
        <BarChartGrid ticks={ticks} />
        <BarChartLines
          // Off the axis, a line would stand at a value that is not its own.
          lines={referenceLines.filter(({ value }) => value <= axisTop)}
          spanOf={(line) => computeSpan(bars, slots, line)}
          bottomOf={(value) => toHeight(value, axisTop)}
        />
      </>
    ),
    valueLabels: listValueLabels({
      texts: bars.map(({ valueLabel }) => valueLabel),
      slots,
      heights: barValues,
      fontScale,
    }).map(({ index, text, height, sets }) => (
      <BarChartLabel
        key={`${bars[index]!.key}/${height}`}
        kind="value"
        text={text}
        center={slots[index]!.center}
        bottom={toHeight(height, axisTop)}
        sets={sets}
      />
    )),
    labels: listAxisLabels({
      labels: bars.map(({ label }) => label),
      slots,
      fontScale,
    }).map(({ index, sets }) => (
      <BarChartLabel
        key={bars[index]!.key}
        sets={sets}
        kind="axis"
        text={bars[index]!.label}
        center={slots[index]!.center}
      />
    )),
  };

  // An axis without bars: nothing to read, one by one or at all.
  if (drawnBars.length === 0) return <BarChartFrame {...frame} />;
  return (
    <ReadableBars
      aria-label={ariaLabel}
      drawnBars={drawnBars}
      axisTop={axisTop}
      crowded={bars.length * series.length > maxSeparatedMarks}
      frame={frame}
    />
  );
}
