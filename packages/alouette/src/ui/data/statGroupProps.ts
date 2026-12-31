import type { ViewProps } from "react-native";

export type StatGroupProps = Pick<
  ViewProps,
  "accessible" | "aria-labelledby" | "role"
>;

/**
 * Native: one accessible element, which the screen reader names after the texts
 * and labels it holds, in order. A `group` role says nothing there, and a label
 * of its own would replace the value and the trend.
 */
export function statGroupProps(labelId: string): StatGroupProps {
  return { accessible: true };
}
