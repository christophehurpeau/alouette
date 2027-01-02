import { type ReactNode, useRef } from "react";
import { tv } from "../../core/tv";
import { useGroundWarningRef } from "../../core/useGroundWarningRef";
import { AccentScope } from "../containers/AccentScope";
import type { BoxProps } from "../containers/Box";
import { View } from "../primitives/View";
import { LeavingChipContext } from "./LeavingChipContext";
import type {
  SegmentedOrientation,
  SegmentedVariant,
} from "./SelectionContext";

// `isolate` keeps the selected item, `-z-1` under its siblings on web, above
// the bar's own ground.
// Horizontal: no vertical padding, so each item's pressable fills the
// `control-md` height. Vertical: the chips stretch to the bar's width, so the
// frame at the two ends is the bar's own `py-xs` — which is also what leaves
// the first and last focus ring room to draw, the bar being overflow-hidden.
// The bar is content-width, so it never spreads across whatever holds it;
// `stretch` opts into the opposite, for a container that is meant to be filled
// (the stacked line of an AppHeader). Where the container is content-sized
// anyway — the `md` line of that same header — stretching changes nothing.
// Nor does it shrink: the bar is overflow-hidden, so a long sibling in the same
// row (a path, a title) would squeeze it under the width of its chips and clip
// the last ones. A `flex-1` passed in `className` still
// wins the merge.
const segmentedBarVariants = tv({
  base: "isolate surface lowered shrink-0 items-stretch px-xs",
  variants: {
    orientation: {
      horizontal: "flex-row py-0 min-h-control-md rounded-full",
      vertical: "flex-col py-xs rounded-md",
    },
    stretch: {
      true: "self-stretch",
      false: "self-start",
    },
    // A bar of square icon chips is a stadium at the control height, so the
    // track takes the same radius as the chips it holds. It drops its gap too:
    // the chip is already inset inside its own tap target, so a gap would add to that
    // slack and leave the icons floating far apart.
    variant: {
      segmented: "gap-xxs",
      icon: "gap-0",
    },
  },
  defaultVariants: {
    orientation: "horizontal",
    stretch: false,
    variant: "segmented",
  },
});

export interface SegmentedBarProps extends Omit<BoxProps, "role"> {
  role: "group" | "navigation" | "radiogroup" | "tablist";
  orientation?: SegmentedOrientation;
  stretch?: boolean;
  variant?: SegmentedVariant;
}

/**
 * Lowered track shared by every segmented group (RadioButtonGroup, NavBar, Tabs).
 * It is a `control-md` lowered surface with no vertical padding, so each item
 * pressable fills the full height (the tap target) while rendering a shorter
 * visible chip inside it.
 *
 * It is not a `Box`, which reports a lowered panel inside a raised one: the track
 * is the control's own material, at its place on a card.
 */
export function SegmentedBar({
  ref,
  accent,
  orientation,
  stretch,
  variant,
  className,
  ...props
}: SegmentedBarProps): ReactNode {
  const leavingChipRef = useRef<HTMLElement | undefined>(undefined);
  const warningRef = useGroundWarningRef(ref, "segmentedTrack");
  return (
    <LeavingChipContext value={leavingChipRef}>
      <AccentScope accent={accent}>
        <View
          ref={warningRef}
          className={segmentedBarVariants({
            orientation,
            stretch,
            variant,
            className,
          })}
          {...props}
        />
      </AccentScope>
    </LeavingChipContext>
  );
}
