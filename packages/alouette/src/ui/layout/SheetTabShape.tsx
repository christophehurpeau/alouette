import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { View } from "../primitives/View";
import { useSlidingChip } from "../selection/useSlidingChip";
import type { SheetTabsSide } from "./SheetWithTabsContext";

// The ground reaches 1px under the sheet, for no light to come through the
// joint of two antialiased edges.
// A curve is the quarter of the hole of a thick ring, cut out by a square: the
// one way to draw a concave corner that native has too. The hole is centered
// on the corner of the square away from both the tab and the sheet.
const sheetTabOutlineVariants = tv({
  slots: {
    ground: "absolute bg-screen",
    curve: "absolute size-[13px] overflow-hidden",
    ring: "absolute size-[48px] rounded-full border-[12px] border-screen",
  },
  variants: {
    side: {
      right: {
        ground: "inset-y-0 right-0 -left-px rounded-r-sm",
        curve: "-left-px",
        ring: "-left-[11px]",
      },
      left: {
        ground: "inset-y-0 left-0 -right-px rounded-l-sm",
        curve: "-right-px",
        ring: "-left-[24px]",
      },
      top: {
        ground: "inset-x-0 top-0 -bottom-px rounded-t-sm",
        curve: "-bottom-px",
        ring: "-top-[24px]",
      },
    },
    edge: { start: {}, end: {} },
  },
  compoundVariants: [
    {
      side: ["left", "right"],
      edge: "start",
      class: { curve: "-top-[12px]", ring: "-top-[24px]" },
    },
    {
      side: ["left", "right"],
      edge: "end",
      class: { curve: "-bottom-[12px]", ring: "-top-[11px]" },
    },
    {
      side: "top",
      edge: "start",
      class: { curve: "-left-[12px]", ring: "-left-[24px]" },
    },
    {
      side: "top",
      edge: "end",
      class: { curve: "-right-[12px]", ring: "-left-[11px]" },
    },
  ],
});

export interface SheetTabOutlineProps {
  side: SheetTabsSide;
}

/** A tab joined to the sheet on its `side`, filling the element it is in. */
export function SheetTabOutline({ side }: SheetTabOutlineProps): ReactNode {
  const styles = sheetTabOutlineVariants({ side });
  return (
    <>
      <View className={styles.ground()} />
      <View className={styles.curve({ edge: "start" })}>
        <View className={styles.ring({ edge: "start" })} />
      </View>
      <View className={styles.curve({ edge: "end" })}>
        <View className={styles.ring({ edge: "end" })} />
      </View>
    </>
  );
}

const sheetTabShapeVariants = tv({
  base: "absolute inset-0 native:transition-opacity web:transition-[inset,opacity] duration-fast ease-standard",
  variants: {
    shown: { true: "opacity-100", false: "opacity-0" },
  },
});

export interface SheetTabShapeProps extends SheetTabOutlineProps {
  shown: boolean;
}

/**
 * The shown tab in the shape of the sheet. On web it slides there from the tab
 * shown before.
 */
export function SheetTabShape({ shown, side }: SheetTabShapeProps): ReactNode {
  const shapeRef = useSlidingChip(shown);
  return (
    <View ref={shapeRef} className={sheetTabShapeVariants({ shown })}>
      <SheetTabOutline side={side} />
    </View>
  );
}
