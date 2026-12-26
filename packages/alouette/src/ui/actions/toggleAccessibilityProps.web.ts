import type { ToggleAccessibilityProps } from "./toggleAccessibilityProps";

export type { ToggleAccessibilityProps } from "./toggleAccessibilityProps";

/**
 * Web: a `button` with `aria-pressed`. `togglebutton` is no ARIA role and
 * `aria-checked` is invalid on a button, so neither of the native props
 * applies. react-native's types have no `aria-pressed`, but react-native-web
 * forwards it.
 */
export function toggleAccessibilityProps(
  pressed: boolean,
): ToggleAccessibilityProps {
  const props = { role: "button" as const, "aria-pressed": pressed };
  return props;
}
