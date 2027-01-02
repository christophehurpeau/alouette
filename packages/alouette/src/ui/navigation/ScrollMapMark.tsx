import type { ReactNode } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { tv } from "../../core/tv";
import { AccentScope } from "../containers/AccentScope";
import { View } from "../primitives/View";
import { useScrollMapTotal } from "./ScrollMapContext";
import { getPosition } from "./scrollMapGeometry";

// A single line of a long content is less than a pixel tall. `border-sharp`, the
// step of each accent that keeps its hue in both modes while clearing 3:1 on the
// bar: in dark mode the `accent` ink of danger is a pink.
const scrollMapMarkVariants = tv({
  base: "absolute min-h-[3px] rounded-[2px] bg-border-sharp",
  variants: {
    lane: {
      left: "left-0 w-[4px]",
      right: "right-0 w-[4px]",
      full: "inset-x-0",
    },
  },
});

export interface ScrollMapMarkProps {
  /** Where it starts in the content, in the unit of the map's `total`. */
  start: number;
  /** How much of the content it covers, in the same unit. */
  size?: number;
  /** Color of the mark. Defaults to the inherited accent. */
  accent?: AccentOrNeutral;
  /**
   * Half of the bar it is drawn on, all of it by default. Two kinds of marks
   * told apart by their color need one each: red and green look alike to some.
   */
  lane?: "left" | "right";
}

/** One place of the content of a `ScrollMap`. */
export function ScrollMapMark({
  start,
  size = 1,
  accent,
  lane,
}: ScrollMapMarkProps): ReactNode {
  const total = useScrollMapTotal();
  const share = size / total;
  const position = getPosition({ start: start / total, size: share }) * 100;

  return (
    <AccentScope accent={accent}>
      <View
        className={scrollMapMarkVariants({ lane: lane ?? "full" })}
        style={{
          top: `${position}%`,
          height: `${share * 100}%`,
          transform: [{ translateY: `-${position}%` }],
        }}
      />
    </AccentScope>
  );
}
