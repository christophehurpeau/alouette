import type { ReactNode } from "react";
import { Platform } from "react-native";
import { tv } from "../../core/tv";
import { Text } from "../primitives/Text";
import { View, type ViewProps } from "../primitives/View";
import { MarkReadingOutput } from "./MarkReadingOutput";
import {
  type BreakdownLayout,
  fullBarShare,
  layOutBreakdown,
} from "./breakdownParts";
import type { ChartSeries } from "./chartSeries";
import { markSurfaceClassName } from "./markReading";
import { useMarkReading } from "./useMarkReading";

// A part is two elements. The outer one has the width, the focus and its ring;
// the inner one has the color.
//
// The part being read grows, as a selected `ColorSwatch` does: its color is its
// identity and must not change, dimmed it would fall under 3:1, and a ring is
// the focus. Growing shows on every color and ground, and among joined parts.
const breakdownBarVariants = tv({
  slots: {
    root: "w-full gap-xxs",
    frame: "w-full flex-row",
    surface:
      "basis-0 min-w-0 transition-[flex-grow] duration-progress ease-standard",
    // What `max` leaves empty: its width moves with the one of the parts.
    rest: "basis-0 transition-[flex-grow] duration-progress ease-standard",
    row: "flex-1 flex-row",
    part: "basis-0 rounded-[4px] transition-[flex-grow] duration-progress ease-standard",
    fill: "keep-color absolute inset-x-0",
    // As tall as the parts would be.
    empty: "absolute inset-x-0 rounded-[4px] bg-lowered",
  },
  variants: {
    withTooltips: {
      true: {
        frame: "h-[32px]",
        surface: markSurfaceClassName,
        part: "focus-visible:focus-ring web:focus-visible:z-10",
        fill: "web:transition-[inset] duration-fast ease-standard",
        empty: "inset-y-xxs",
      },
      false: { frame: "h-[8px]", fill: "inset-y-0", empty: "inset-y-0" },
    },
    joined: {
      // Square where two parts touch: they read as one block of their color.
      true: { part: "min-w-0" },
      // A small part still shows: a pixel of nothing would read as zero.
      false: { row: "gap-[2px]", part: "min-w-[4px]", fill: "rounded-[4px]" },
    },
    read: { true: {}, false: {} },
  },
  compoundVariants: [
    { withTooltips: true, read: true, class: { fill: "inset-y-0" } },
    { withTooltips: true, read: false, class: { fill: "inset-y-xxs" } },
  ],
  defaultVariants: { read: false },
});

export interface BreakdownPart extends ChartSeries {
  /** Sizes the part. Zero, negative and invalid values draw none. */
  value: number;
  /** The value as shown and read, formatted by the app: "120 GB". */
  valueLabel: string;
}

interface BreakdownRowProps {
  layout: BreakdownLayout<BreakdownPart>;
  withTooltips: boolean;
  readIndex?: number;
  getPartProps?: (index: number) => ViewProps;
}

function partTextOf({ label, valueLabel }: BreakdownPart): string {
  return `${label}, ${valueLabel}`;
}

function BreakdownRow({
  layout: { drawnParts, joined },
  withTooltips,
  readIndex,
  getPartProps,
}: BreakdownRowProps): ReactNode {
  const styles = breakdownBarVariants({ withTooltips, joined });
  return (
    <View role={withTooltips ? "row" : undefined} className={styles.row()}>
      {drawnParts.map(({ part, share }, index) => (
        <View
          key={part.key}
          {...getPartProps?.(index)}
          className={styles.part()}
          style={{ flexGrow: share }}
        >
          <View
            className={styles.fill({
              withTooltips,
              joined,
              read: index === readIndex,
              class: part.colorClassName,
            })}
          />
          {withTooltips && Platform.OS === "web" ? (
            <Text className="sr-only">{partTextOf(part)}</Text>
          ) : null}
        </View>
      ))}
    </View>
  );
}

interface BreakdownBarBaseProps {
  /** From the start of the bar to its end. */
  parts: readonly BreakdownPart[];
  /**
   * The value of a full bar. Defaults to the sum of the parts; give the largest
   * total to compare several bars.
   */
  max?: number;
  /**
   * `h-[12px]` sets the height of a bar without tooltips. With them the bar
   * keeps the height of a target, and an `h-*` is left out.
   */
  className?: string;
}

interface LabelledBreakdownBarProps extends BreakdownBarBaseProps {
  /** The breakdown in words ("3 of 12 people made half of the reviews"). */
  "aria-label": string;
  "aria-hidden"?: never;
  /**
   * Lets each part be read, name and value, with a pointer, a finger or the
   * keyboard, in a taller bar. For parts the legend does not list one by one.
   */
  withTooltips?: boolean;
}

interface DecorativeBreakdownBarProps extends BreakdownBarBaseProps {
  /** For a bar whose legend, or a text beside it, already gives the values. */
  "aria-hidden": true;
  "aria-label"?: never;
  withTooltips?: never;
}

export type BreakdownBarProps =
  | DecorativeBreakdownBarProps
  | LabelledBreakdownBarProps;

interface ReadableBreakdownBarProps {
  layout: BreakdownLayout<BreakdownPart>;
  "aria-label": string;
  className?: string;
}

function ReadableBreakdownBar({
  layout,
  "aria-label": ariaLabel,
  className,
}: ReadableBreakdownBarProps): ReactNode {
  const { drawnParts, restShare, joined } = layout;
  const { readIndex, surfaceProps, getMarkProps, outputProps } = useMarkReading(
    {
      "aria-label": ariaLabel,
      marks: drawnParts.map(({ part }) => ({
        key: part.key,
        text: partTextOf(part),
      })),
    },
  );
  const styles = breakdownBarVariants({
    withTooltips: true,
    joined,
  });
  return (
    // Its own height would leave the bar out of it.
    <View className={styles.root({ class: [className, "h-auto"] })}>
      <View className={styles.frame()}>
        <View
          {...surfaceProps}
          className={styles.surface()}
          style={{ flexGrow: fullBarShare - restShare }}
        >
          <BreakdownRow
            withTooltips
            layout={layout}
            readIndex={readIndex}
            getPartProps={getMarkProps}
          />
        </View>
        {/* Beside the grid, whose row holds parts only. */}
        <View className={styles.rest()} style={{ flexGrow: restShare }} />
      </View>
      <MarkReadingOutput {...outputProps} />
    </View>
  );
}

/**
 * A total and the parts it is made of, on one bar: storage by type, votes by
 * person. One value in a range is a meter, and values to rank are a list.
 */
export function BreakdownBar({
  parts,
  max,
  withTooltips = false,
  className,
  "aria-label": ariaLabel,
  "aria-hidden": ariaHidden,
}: BreakdownBarProps): ReactNode {
  const layout = layOutBreakdown(parts, max);
  const { drawnParts, restShare, joined } = layout;
  const empty = drawnParts.length === 0;

  if (withTooltips && !empty && ariaLabel !== undefined) {
    return (
      <ReadableBreakdownBar
        layout={layout}
        aria-label={ariaLabel}
        className={className}
      />
    );
  }

  const styles = breakdownBarVariants({ withTooltips, joined });
  return (
    <View
      // Without it, iOS and Android skip a view that holds no text.
      accessible={!ariaHidden}
      role={ariaHidden ? undefined : "img"}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      className={styles.frame({ class: className })}
    >
      {empty ? (
        <View className={styles.empty()} />
      ) : (
        <>
          <View
            className={styles.surface()}
            style={{ flexGrow: fullBarShare - restShare }}
          >
            <BreakdownRow layout={layout} withTooltips={false} />
          </View>
          <View className={styles.rest()} style={{ flexGrow: restShare }} />
        </>
      )}
    </View>
  );
}
