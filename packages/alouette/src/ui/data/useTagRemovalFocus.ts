import type { ComponentRef, RefCallback } from "react";
import type { View as RNView } from "react-native";

export type TagRemovalFocusRef = RefCallback<ComponentRef<typeof RNView>>;

/**
 * Web only: a browser drops the focus on the page when the focused element is
 * removed, while the screen readers of iOS and Android move to a neighbor on
 * their own. Returns the ref to put on the list of tags.
 */
export function useTagRemovalFocus(): TagRemovalFocusRef | undefined {
  return undefined;
}
