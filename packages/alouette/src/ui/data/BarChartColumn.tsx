import { type ReactNode, memo } from "react";
import { Platform } from "react-native";
import { tv } from "../../core/tv";
import { Text } from "../primitives/Text";
import { View, type ViewProps } from "../primitives/View";
import { type BarMark, type BarSlot, toHeight } from "./barChartGeometry";

const barChartColumnVariants = tv({
  slots: {
    column:
      "absolute inset-y-0 items-center rounded-[4px] focus-visible:focus-ring web:focus-visible:z-10",
    // All of the slot, for the bar read: a missing one has nothing else to show.
    // The border holds it on a page as light as it is.
    ground:
      "absolute -inset-x-[1px] inset-y-0 rounded-[4px] border border-border-muted bg-highlight-accent",
    marks: "h-full w-[70%] flex-row items-end justify-center",
    // The least is of the whole, not the sum of those of its parts: a small total
    // in many parts would stand over a larger one.
    bar: "min-h-[2px] max-w-[24px] flex-1 flex-col-reverse gap-[2px] overflow-hidden rounded-t-[4px] transition-[height] duration-progress ease-standard",
    part: "keep-color min-h-[2px] basis-0",
    zero: "keep-color h-[2px] max-w-[24px] flex-1 bg-border-sharp",
    missing: "max-w-[24px] flex-1",
  },
  variants: {
    // The gaps of many thin groups would push their bars out of the slots.
    crowded: { true: {}, false: { marks: "gap-[2px]" } },
  },
});

interface BarChartMarkProps {
  mark: BarMark;
  /** The value the top of the plot stands for. */
  axisTop: number;
}

function BarChartMark({
  mark: { kind, value, parts },
  axisTop,
}: BarChartMarkProps): ReactNode {
  const styles = barChartColumnVariants();
  if (kind === "missing") return <View className={styles.missing()} />;
  if (kind === "zero") return <View className={styles.zero()} />;
  return (
    <View
      className={styles.bar()}
      style={{
        height: toHeight(value, axisTop),
      }}
    >
      {parts.map((part) => (
        <View
          key={part.key}
          className={styles.part({ class: part.colorClassName })}
          // Out of 1000: a container whose parts grow by less than 1 is not filled.
          style={{ flexGrow: (part.value / value) * 1000 }}
        />
      ))}
    </View>
  );
}

interface BarChartColumnProps extends Pick<
  ViewProps,
  "onLayout" | "role" | "tabIndex"
> {
  slot: BarSlot;
  marks: readonly BarMark[];
  description: string;
  axisTop: number;
  read: boolean;
  crowded: boolean;
}

function BarChartColumnBase({
  slot: { center, width },
  marks,
  description,
  axisTop,
  read,
  crowded,
  ...markProps
}: BarChartColumnProps): ReactNode {
  const styles = barChartColumnVariants({ crowded });
  return (
    <View
      {...markProps}
      className={styles.column()}
      style={{
        left: `${(center - width / 2) * 100}%`,
        width: `${width * 100}%`,
      }}
    >
      {read ? <View className={styles.ground()} /> : null}
      <View className={styles.marks()}>
        {marks.map((mark) => (
          <BarChartMark key={mark.key} mark={mark} axisTop={axisTop} />
        ))}
      </View>
      {Platform.OS === "web" ? (
        <Text className="sr-only">{description}</Text>
      ) : null}
    </View>
  );
}

/** One bar, or one group. Memoized: reading another bar draws two again, not all. */
export const BarChartColumn = memo(BarChartColumnBase);
