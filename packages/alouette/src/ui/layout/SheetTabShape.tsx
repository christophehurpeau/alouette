import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { View } from "../primitives/View";
import { useSlidingChip } from "../selection/useSlidingChip";

// The ground reaches 1px under the sheet, for no light to come through the
// joint of two antialiased edges.
// A curve is the quarter of the hole of a thick ring, cut out by a square: the
// one way to draw a concave corner that native has too.
const sheetTabShapeVariants = tv({
  slots: {
    place: "h-control-md",
    shape:
      "absolute inset-0 native:transition-opacity web:transition-[inset,opacity] duration-fast ease-standard",
    ground: "absolute inset-y-0 right-0 -left-px rounded-r-sm bg-screen",
    curve: "absolute -left-px size-[13px] overflow-hidden",
    ring: "absolute -left-[11px] size-[48px] rounded-full border-[12px] border-screen",
  },
  variants: {
    shown: {
      true: { shape: "opacity-100" },
      false: { shape: "opacity-0" },
    },
    edge: {
      top: { curve: "-top-[12px]", ring: "-top-[24px]" },
      bottom: { curve: "-bottom-[12px]", ring: "-top-[11px]" },
    },
  },
});

export interface SheetTabShapeProps {
  shown: boolean;
}

/**
 * The place of a tab in the shape of the sheet, filled once the tab is shown.
 * On web it slides there from the tab shown before.
 */
export function SheetTabShape({ shown }: SheetTabShapeProps): ReactNode {
  const shapeRef = useSlidingChip(shown);
  const styles = sheetTabShapeVariants({ shown });
  return (
    <View className={styles.place()}>
      <View ref={shapeRef} className={styles.shape()}>
        <View className={styles.ground()} />
        <View className={styles.curve({ edge: "top" })}>
          <View className={styles.ring({ edge: "top" })} />
        </View>
        <View className={styles.curve({ edge: "bottom" })}>
          <View className={styles.ring({ edge: "bottom" })} />
        </View>
      </View>
    </View>
  );
}
