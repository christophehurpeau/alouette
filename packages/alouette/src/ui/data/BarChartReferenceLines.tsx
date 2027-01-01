import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import type { BarSpan } from "./barChartGeometry";

const referenceLineVariants = tv({
  slots: {
    names: "flex-row flex-wrap gap-x-m",
    name: "max-w-full flex-row items-center gap-xs",
    nameText: "shrink text-xs text-sharp",
    nameKey: "h-[4px] w-[18px] shrink-0 overflow-hidden",
    // Centered on its value.
    line: "pointer-events-none absolute -mb-[2px] h-[4px] overflow-hidden",
    // React Native draws no dashed border on one side only: the other three are
    // cut off.
    dashes:
      "absolute -inset-x-[2px] top-[1px] h-[8px] border-[1.5px] border-muted",
  },
  variants: {
    // Every other line, so that a name finds its own by more than its number.
    dotted: {
      true: { dashes: "border-dotted" },
      false: { dashes: "border-dashed" },
    },
  },
});

export interface BarChartReferenceLine {
  value: number;
  /** Its name and its number: "Limit 5,000". Written over the plot. */
  label: string;
  /** `key` of the first bar it applies to. Defaults to the start of the chart. */
  from?: string;
  /** `key` of the last bar it applies to. Defaults to the end of the chart. */
  to?: string;
}

function keyOf({ label, from = "" }: BarChartReferenceLine): string {
  return `${label}/${from}`;
}

/** A limit that came back to what it was has one name, and one look. */
function listNames(lines: readonly BarChartReferenceLine[]): string[] {
  return [...new Set(lines.map(({ label }) => label))];
}

function isDotted(
  lines: readonly BarChartReferenceLine[],
  label: string,
): boolean {
  return listNames(lines).indexOf(label) % 2 === 1;
}

interface BarChartLineNamesProps {
  lines: readonly BarChartReferenceLine[];
}

/** Over the plot: on its line, a name would cover what goes over the limit. */
export function BarChartLineNames({
  lines,
}: BarChartLineNamesProps): ReactNode {
  if (lines.length === 0) return null;
  const styles = referenceLineVariants();
  return (
    <View className={styles.names()}>
      {listNames(lines).map((label) => (
        <View key={label} className={styles.name()}>
          <View aria-hidden className={styles.nameKey()}>
            <View
              className={styles.dashes({ dotted: isDotted(lines, label) })}
            />
          </View>
          <Text className={styles.nameText()}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

interface BarChartLineProps {
  span: BarSpan;
  /** From the axis, in percent of the plot. */
  bottom: `${number}%`;
  dotted: boolean;
}

function BarChartLine({
  span: { start, end },
  bottom,
  dotted,
}: BarChartLineProps): ReactNode {
  const styles = referenceLineVariants({ dotted });
  return (
    <View
      aria-hidden
      className={styles.line()}
      style={{
        bottom,
        left: `${start * 100}%`,
        right: `${(1 - end) * 100}%`,
      }}
    >
      <View className={styles.dashes()} />
    </View>
  );
}

interface BarChartLinesProps {
  lines: readonly BarChartReferenceLine[];
  spanOf: (line: BarChartReferenceLine) => BarSpan;
  bottomOf: (value: number) => `${number}%`;
}

/**
 * Under the bars: over them it would be lost on a dark color, and would hide the
 * little that goes over a limit.
 */
export function BarChartLines({
  lines,
  spanOf,
  bottomOf,
}: BarChartLinesProps): ReactNode {
  return lines.map((line) => (
    <BarChartLine
      key={keyOf(line)}
      span={spanOf(line)}
      bottom={bottomOf(line.value)}
      dotted={isDotted(lines, line.label)}
    />
  ));
}
