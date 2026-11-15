import type { ReactNode } from "react";
import { Text, type TextProps } from "./Text";

/**
 * Where a single line too long for its box is cut, or `none`: the text wraps
 * over as many lines as it needs.
 */
export type TextTruncation = "end" | "middle" | "none" | "start";

export interface TruncatedTextProps extends Omit<
  TextProps,
  "children" | "ellipsizeMode" | "numberOfLines"
> {
  children: string;
  truncation: TextTruncation;
}

function ellipsizeModeFor(
  truncation: Exclude<TextTruncation, "none">,
): NonNullable<TextProps["ellipsizeMode"]> {
  if (truncation === "start") return "head";
  if (truncation === "middle") return "middle";
  return "tail";
}

/** A `Text` cut at its start, middle or end, or wrapping. */
export function TruncatedText({
  truncation,
  children,
  ...props
}: TruncatedTextProps): ReactNode {
  if (truncation === "none") return <Text {...props}>{children}</Text>;
  return (
    <Text
      numberOfLines={1}
      ellipsizeMode={ellipsizeModeFor(truncation)}
      {...props}
    >
      {children}
    </Text>
  );
}
