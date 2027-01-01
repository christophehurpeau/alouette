import { type ReactNode, useMemo } from "react";
import { formatNumber, readDecimalSeparator } from "../../core/formatNumber";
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
  /** BCP 47 tag whose decimal separator the count is written with. */
  locale?: string;
}

/** A count whose new value rises into place when it grows, drops when it shrinks. */
export function CountText({
  count,
  locale,
  className,
  ...textProps
}: CountTextProps): ReactNode {
  const change = useChangeDirection(count);
  const decimalSeparator = useMemo(
    () => readDecimalSeparator(locale),
    [locale],
  );
  return (
    // Keyed by the count: each change is a new element, which replays the
    // keyframes even when it goes the same way twice.
    <Text
      key={count}
      className={countTextVariants({ change, className })}
      {...textProps}
    >
      {locale === undefined ? count : formatNumber(count, decimalSeparator)}
    </Text>
  );
}
