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
}

/** A count whose new value rises into place when it grows, drops when it shrinks. */
export function CountText({
  count,
  className,
  ...textProps
}: CountTextProps): ReactNode {
  const change = useChangeDirection(count);
  return (
    // Keyed by the count: each change is a new element, which replays the
    // keyframes even when it goes the same way twice.
    <Text
      key={count}
      className={countTextVariants({ change, className })}
      {...textProps}
    >
      {count}
    </Text>
  );
}
