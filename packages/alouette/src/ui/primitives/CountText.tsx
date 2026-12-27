import { type ReactNode, useState } from "react";
import { tv } from "../../core/tv";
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

type CountChange = "decrease" | "increase" | "none";

/** `none` until the count changes: one there from the mount stands still. */
function useCountChange(count: number): CountChange {
  const [previous, setPrevious] = useState(count);
  const [change, setChange] = useState<CountChange>("none");
  if (count !== previous) {
    setPrevious(count);
    setChange(count > previous ? "increase" : "decrease");
  }
  return change;
}

export interface CountTextProps extends Omit<TextProps, "children"> {
  count: number;
}

/** A count whose new value rises into place when it grows, drops when it shrinks. */
export function CountText({
  count,
  className,
  ...textProps
}: CountTextProps): ReactNode {
  const change = useCountChange(count);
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
