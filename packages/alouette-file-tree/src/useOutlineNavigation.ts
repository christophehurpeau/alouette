import type { ComponentRef, RefCallback } from "react";
import type { View as RNView } from "react-native";

export type OutlineRef = RefCallback<ComponentRef<typeof RNView>>;

/** Native has no keyboard to move with, and the app's scroll view is its own. */
export function useOutlineNavigation(
  _selectedPath: string | null,
): OutlineRef | undefined {
  return undefined;
}
