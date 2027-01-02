import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { View } from "../primitives/View";
import type { SheetTabsSide } from "./SheetWithTabsContext";

/**
 * The light and the shadow of `shadow-s`, around a whole shape rather than each
 * of its boxes. It draws the light outside the edge, where `shadow-s` has it
 * inside. React Native has no such filter on iOS.
 */
export const sheetLightClassName =
  "web:[filter:drop-shadow(0_-1px_0_color-mix(in_srgb,white_20%,var(--color-screen)))_drop-shadow(0_1px_1px_var(--color-dark-shadow))_drop-shadow(0_2px_2px_var(--color-soft-shadow))]";

// clip — the tab with its curves, its shadow, and 2px of the sheet, which cover
// the light and the shadow of the edge the tab is joined to. Its opacity is
// over the filter of `lit`: under it, a tab halfway through would show its own
// shadow through itself, and darken. Its ends fade out past the curves, where
// its shadow is over the one of the sheet.
// edge — the edge of the sheet inside the clip, for the light to follow the
// curves and run on into the one of the sheet.
// outline — the tab. Chosen, it appears where it is, over the body that turns
// to the same ground (`SheetTab`). Left, it goes back behind the edge with the
// body: only then does it move, the translate being no part of the transition
// of the shown one.
// ground — it reaches 1px under the sheet, for no light to come through the
// joint of two antialiased edges.
// curve — the quarter of the hole of a thick ring, cut out by a square: the one
// way to draw a concave corner that native has too. The hole is centered on the
// corner of the square away from both the tab and the sheet.
const sheetTabShapeVariants = tv({
  slots: {
    clip: "absolute overflow-hidden transition-opacity duration-fast ease-standard",
    lit: `absolute inset-0 ${sheetLightClassName}`,
    edge: "absolute bg-screen",
    outline: "absolute",
    ground: "absolute bg-screen",
    curve: "absolute size-[13px] overflow-hidden",
    ring: "absolute size-[48px] rounded-full border-[12px] border-screen",
  },
  variants: {
    shown: {
      true: { clip: "opacity-100" },
      false: {
        clip: "opacity-0",
        outline: "web:transition-transform duration-fast ease-standard",
      },
    },
    side: {
      right: {
        clip: "-inset-y-[16px] -left-[2px] -right-[6px] web:[mask-image:linear-gradient(to_bottom,transparent,black_4px,black_calc(100%-4px),transparent)]",
        edge: "-inset-y-[20px] -left-[18px] w-[20px]",
        outline: "inset-y-[16px] left-[2px] right-[6px]",
        ground: "inset-y-0 right-0 -left-px rounded-r-sm",
        curve: "-left-px",
        ring: "-left-[11px]",
      },
      left: {
        clip: "-inset-y-[16px] -left-[6px] -right-[2px] web:[mask-image:linear-gradient(to_bottom,transparent,black_4px,black_calc(100%-4px),transparent)]",
        edge: "-inset-y-[20px] -right-[18px] w-[20px]",
        outline: "inset-y-[16px] left-[6px] right-[2px]",
        ground: "inset-y-0 left-0 -right-px rounded-l-sm",
        curve: "-right-px",
        ring: "-left-[24px]",
      },
      top: {
        clip: "-inset-x-[16px] -top-[6px] -bottom-[2px] web:[mask-image:linear-gradient(to_right,transparent,black_4px,black_calc(100%-4px),transparent)]",
        edge: "-inset-x-[20px] -bottom-[18px] h-[20px]",
        outline: "inset-x-[16px] top-[6px] bottom-[2px]",
        ground: "inset-x-0 top-0 -bottom-px rounded-t-sm",
        curve: "-bottom-px",
        ring: "-top-[24px]",
      },
    },
    position: { start: {}, end: {} },
  },
  compoundVariants: [
    {
      side: "right",
      shown: false,
      class: { outline: "web:-translate-x-[7px]" },
    },
    { side: "left", shown: false, class: { outline: "web:translate-x-[7px]" } },
    { side: "top", shown: false, class: { outline: "web:translate-y-[7px]" } },
    {
      side: ["left", "right"],
      position: "start",
      class: { curve: "-top-[12px]", ring: "-top-[24px]" },
    },
    {
      side: ["left", "right"],
      position: "end",
      class: { curve: "-bottom-[12px]", ring: "-top-[11px]" },
    },
    {
      side: "top",
      position: "start",
      class: { curve: "-left-[12px]", ring: "-left-[24px]" },
    },
    {
      side: "top",
      position: "end",
      class: { curve: "-right-[12px]", ring: "-left-[11px]" },
    },
  ],
});

export interface SheetTabShapeProps {
  shown: boolean;
  side: SheetTabsSide;
}

/** The shown tab, joined to the sheet on its `side`. */
export function SheetTabShape({ shown, side }: SheetTabShapeProps): ReactNode {
  const styles = sheetTabShapeVariants({ shown, side });
  return (
    <View className={styles.clip()}>
      <View className={styles.lit()}>
        <View className={styles.edge()} />
        <View className={styles.outline()}>
          <View className={styles.ground()} />
          <View className={styles.curve({ position: "start" })}>
            <View className={styles.ring({ position: "start" })} />
          </View>
          <View className={styles.curve({ position: "end" })}>
            <View className={styles.ring({ position: "end" })} />
          </View>
        </View>
      </View>
    </View>
  );
}
