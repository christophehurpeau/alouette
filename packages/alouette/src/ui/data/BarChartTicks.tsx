import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";

const barChartTicksVariants = tv({
  slots: {
    // Without height, it takes the width of the widest text, for the texts that
    // are placed and take no room.
    sizer: "h-0 overflow-hidden text-xs tabular-nums",
    tick: "absolute right-0 h-0 flex-row items-center",
    text: "text-xs text-muted tabular-nums",
    gridLine: "absolute inset-x-0 h-0 border-t border-border-muted",
  },
});

export interface BarChartTick {
  value: number;
  text: string;
  /** From the axis, in percent of the plot. */
  bottom: `${number}%`;
}

interface BarChartTicksProps {
  ticks: readonly BarChartTick[];
}

/** The texts of the axis, in a column as wide as the widest one. */
export function BarChartTicks({ ticks }: BarChartTicksProps): ReactNode {
  const styles = barChartTicksVariants();
  return (
    <>
      <Text className={styles.sizer()}>
        {ticks.map(({ text }) => text).join("\n")}
      </Text>
      {ticks.map(({ value, text, bottom }) => (
        <View key={value} className={styles.tick()} style={{ bottom }}>
          <Text numberOfLines={1} className={styles.text()}>
            {text}
          </Text>
        </View>
      ))}
    </>
  );
}

/** A border and not a ground, which forced colors would erase. */
export function BarChartGrid({ ticks }: BarChartTicksProps): ReactNode {
  const styles = barChartTicksVariants();
  return ticks.map(({ value, bottom }) => (
    <View
      key={value}
      aria-hidden
      className={styles.gridLine()}
      style={{ bottom }}
    />
  ));
}
