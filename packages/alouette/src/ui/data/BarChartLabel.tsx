import type { ReactNode } from "react";
import { PixelRatio, Platform } from "react-native";
import { tv } from "../../core/tv";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { type LabelSets, estimateLabelWidth } from "./axisLabels";

const barChartLabelVariants = tv({
  slots: {
    box: "pointer-events-none absolute flex-row justify-center web:min-w-max",
    text: "shrink-0 text-xs",
  },
  variants: {
    kind: {
      axis: { box: "bottom-0", text: "text-muted" },
      // The ground cuts the grid line that would cross the text.
      value: {
        box: "pb-[3px]",
        text: "rounded-[4px] bg-highlight-accent px-xxs text-sharp tabular-nums",
      },
    },
    // From the widths of `plotWidths` in axisLabels.ts.
    from160: { true: { box: "flex" }, false: { box: "hidden" } },
    from210: {
      true: { box: "@min-[13.125rem]:flex" },
      false: { box: "@min-[13.125rem]:hidden" },
    },
    from280: {
      true: { box: "@min-[17.5rem]:flex" },
      false: { box: "@min-[17.5rem]:hidden" },
    },
    from360: {
      true: { box: "@min-[22.5rem]:flex" },
      false: { box: "@min-[22.5rem]:hidden" },
    },
    from520: {
      true: { box: "@min-[32.5rem]:flex" },
      false: { box: "@min-[32.5rem]:hidden" },
    },
  },
});

interface BarChartLabelProps {
  kind: "axis" | "value";
  text: string;
  /** Of the bar, in share of the plot. */
  center: number;
  /** From the axis, in percent of the plot. */
  bottom?: `${number}%`;
  /** The widths of the plot at which it shows. */
  sets: LabelSets;
}

/**
 * A text centered on a bar and held inside the plot, without measuring: a box
 * against the nearest edge, twice as wide as the bar is far from it. Where the
 * text is wider than that, the box takes its width and stays at the edge.
 */
export function BarChartLabel({
  kind,
  text,
  center,
  bottom,
  sets,
}: BarChartLabelProps): ReactNode {
  const styles = barChartLabelVariants({ kind, ...sets });
  const isAtEnd = center > 0.5;
  return (
    <View
      // The description of the bar holds the value and the period.
      aria-hidden
      className={styles.box()}
      style={{
        [isAtEnd ? "right" : "left"]: 0,
        width: `${2 * (isAtEnd ? 1 - center : center) * 100}%`,
        bottom,
        // Yoga has no `max-content`.
        minWidth:
          Platform.OS === "web"
            ? undefined
            : estimateLabelWidth(text) * PixelRatio.getFontScale(),
      }}
    >
      <Text numberOfLines={1} className={styles.text()}>
        {text}
      </Text>
    </View>
  );
}
