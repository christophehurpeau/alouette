import type { ComponentRef, RefCallback } from "react";
import type { View as RNView } from "react-native";

export interface UseTreeKeyboardParams {
  /** Expands or collapses the item holding this value. */
  onToggle: (value: string) => void;
}

export type TreeRef = RefCallback<ComponentRef<typeof RNView>>;

/**
 * Web-only: native has no keyboard, and its screen readers move between the
 * rows themselves. Returns the ref to put on the tree element.
 */
export function useTreeKeyboard(
  _params: UseTreeKeyboardParams,
): TreeRef | undefined {
  return undefined;
}
