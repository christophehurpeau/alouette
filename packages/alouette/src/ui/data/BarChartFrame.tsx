import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";

// The axis and the plot line up because each is a box growing over one line of
// `text-xs`, the height of the labels.
const barChartFrameVariants = tv({
  slots: {
    frame: "h-[220px] w-full gap-xs",
    body: "flex-1 flex-row gap-xs",
    axis: "shrink-0",
    // The labels choose by its width, not by the screen's.
    plotColumn: "@container min-w-0 flex-1",
    plot: "flex-1",
    labels: "pointer-events-none",
    labelSizer: "mt-xxs text-xs opacity-0",
  },
  variants: {
    // Of the highest text over the plot: half a tick, or the value of a bar.
    withValueLabels: {
      true: { body: "pt-[20px]" },
      false: { body: "pt-[8px]" },
    },
  },
});

export interface BarChartFrameProps {
  withValueLabels: boolean;
  /** Over the plot. */
  lineNames: ReactNode;
  /** Beside the plot, as tall as it. */
  ticks: ReactNode;
  /** The lines, under the bars. */
  grid: ReactNode;
  /** The bars. */
  children?: ReactNode;
  /** Over the bars. */
  valueLabels: ReactNode;
  /** Under the plot, as wide as it. */
  labels: ReactNode;
  className?: string;
}

/** Where the pieces of a chart go: none of them is measured. */
export function BarChartFrame({
  withValueLabels,
  lineNames,
  ticks,
  grid,
  children,
  valueLabels,
  labels,
  className,
}: BarChartFrameProps): ReactNode {
  const styles = barChartFrameVariants({ withValueLabels });
  return (
    <View className={styles.frame({ class: className })}>
      {lineNames}
      <View className={styles.body()}>
        <View aria-hidden className={styles.axis()}>
          <View className={styles.plot()}>{ticks}</View>
          <Text className={styles.labelSizer()}>0</Text>
        </View>
        <View className={styles.plotColumn()}>
          <View className={styles.plot()}>
            {grid}
            {children}
            {valueLabels}
          </View>
          <View aria-hidden className={styles.labels()}>
            <Text className={styles.labelSizer()}>0</Text>
            {labels}
          </View>
        </View>
      </View>
    </View>
  );
}
