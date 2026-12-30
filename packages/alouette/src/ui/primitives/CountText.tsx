import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { useChangeDirection } from "../../core/useChangeDirection";
import { Text, type TextProps } from "./Text";

const countTextVariants = tv({
  base: "tabular-nums",
  variants: {
    change: {
      none: "",
      increase: "animate-count-up",
      decrease: "animate-count-down",
    },
  },
});

export interface CountTextProps extends Omit<TextProps, "children"> {
  count: number;
  /** Above it, the text is `max` followed by a plus sign. */
  max?: number;
}

/** A count whose new value rises into place when it grows, drops when it shrinks. */
export function CountText({
  count,
  max = Infinity,
  className,
  ...textProps
}: CountTextProps): ReactNode {
  // Every count above `max` reads the same, so moving between two of them is
  // not a change.
  const shown = Math.min(count, max + 1);
  const change = useChangeDirection(shown);
  return (
    // Keyed by the count shown: each change is a new element, which replays the
    // keyframes even when it goes the same way twice.
    <Text
      key={shown}
      className={countTextVariants({ change, className })}
      {...textProps}
    >
      {shown > max ? `${max}+` : shown}
    </Text>
  );
}
