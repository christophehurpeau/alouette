import type { ComponentRef, RefCallback } from "react";
import type { View as RNView } from "react-native";

/** The role of the group's items: `radio` in a radiogroup, `tab` in a tablist. */
export type RovingFocusItemRole = "radio" | "tab";

export type RovingFocusGroupRef = RefCallback<ComponentRef<typeof RNView>>;

/**
 * Web-only: native has no Tab key to rove with, and its screen readers move
 * between the items themselves. Returns the ref to put on the group element.
 */
export function useRovingFocus(
  _itemRole: RovingFocusItemRole,
): RovingFocusGroupRef | undefined {
  return undefined;
}
