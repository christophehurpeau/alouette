import type { ComponentRef, RefObject } from "react";
import type { View as RNView } from "react-native";

export type AriaDisabledRef = RefObject<ComponentRef<typeof RNView> | null>;

/**
 * Web-only: announces a button whose press does nothing for now as
 * `aria-disabled`, while it keeps the focus. Native has no focus to keep, and
 * would call the header of the content being read "dimmed".
 */
export function useAriaDisabledRef(
  _ariaDisabled: boolean,
): AriaDisabledRef | undefined {
  return undefined;
}
