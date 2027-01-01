import type { ReactNode } from "react";
import { Platform } from "react-native";
import { tv } from "../../core/tv";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import type { ChartSeries } from "./chartSeries";

const chartLegendVariants = tv({
  slots: {
    list: "flex-row flex-wrap gap-x-m gap-y-xxs",
    entry: "max-w-full flex-row items-start gap-xs",
    // One text-sm line tall (--text-sm × --text-sm--line-height): the key stays
    // on the first line of a name that wraps.
    keyFrame: "h-[1.225rem] shrink-0 justify-center",
    // The shape of a bar, in small.
    key: "keep-color size-[10px] rounded-[2px]",
    text: "shrink text-sm",
    value: "font-body-bold text-sm text-sharp tabular-nums",
  },
  variants: {
    // The figure leads once there is one, as in a `Stat`.
    withValue: {
      true: { text: "text-muted" },
      false: { text: "text-sharp" },
    },
  },
});

export interface ChartLegendEntry extends ChartSeries {
  /** What the series amounts to, formatted by the app: "120 GB", "38%". */
  valueLabel?: string;
}

function ChartLegendItem({
  label,
  colorClassName,
  valueLabel,
}: ChartLegendEntry): ReactNode {
  const styles = chartLegendVariants({ withValue: valueLabel !== undefined });
  return (
    <View role="listitem" className={styles.entry()}>
      <View aria-hidden className={styles.keyFrame()}>
        <View className={styles.key({ class: colorClassName })} />
      </View>
      {valueLabel === undefined ? (
        <Text className={styles.text()}>{label}</Text>
      ) : (
        <Text
          // Native reads the text as one element, web in order: the comma that
          // parts the name from the value is in the name there, hidden here.
          aria-label={
            Platform.OS === "web" ? undefined : `${label}, ${valueLabel}`
          }
          className={styles.text()}
        >
          {label}
          {Platform.OS === "web" ? (
            <Text className="sr-only">,</Text>
          ) : null}{" "}
          <Text className={styles.value()}>{valueLabel}</Text>
        </Text>
      )}
    </View>
  );
}

export interface ChartLegendProps {
  /**
   * In the order of the marks. The `series` of a chart and the `parts` of a
   * `BreakdownBar` are passed as they are.
   */
  entries: readonly ChartLegendEntry[];
  /** Names the list. */
  "aria-label"?: string;
  className?: string;
}

/**
 * The key of a chart: what each color stands for, and how much it amounts to
 * where the chart does not say it. A single series needs none, the title names
 * it.
 */
export function ChartLegend({
  entries,
  "aria-label": ariaLabel,
  className,
}: ChartLegendProps): ReactNode {
  const styles = chartLegendVariants();
  return (
    <View
      role="list"
      aria-label={ariaLabel}
      className={styles.list({ class: className })}
    >
      {entries.map(({ key, ...entry }) => (
        <ChartLegendItem key={key} {...entry} />
      ))}
    </View>
  );
}
