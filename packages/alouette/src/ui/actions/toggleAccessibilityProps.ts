import type { PressableProps } from "react-native";

export type ToggleAccessibilityProps = Pick<
  PressableProps,
  "role" | "accessibilityRole" | "aria-checked"
>;

/**
 * Native: react-native has no `aria-pressed` (its `accessibilityState` has no
 * pressed), so a toggle is a `togglebutton` whose `checked` state carries it.
 * The role goes in `accessibilityRole`: the `role` type has no `togglebutton`.
 */
export function toggleAccessibilityProps(
  pressed: boolean,
): ToggleAccessibilityProps {
  return { accessibilityRole: "togglebutton", "aria-checked": pressed };
}
