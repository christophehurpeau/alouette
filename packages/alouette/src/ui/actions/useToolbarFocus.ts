import type { ComponentRef, RefCallback } from "react";
import type { View as RNView } from "react-native";
import type { ToolbarOrientation } from "./toolbarKeys";

export type ToolbarRef = RefCallback<ComponentRef<typeof RNView>>;

/**
 * Web-only: native has no Tab key to rove with, and its screen readers move
 * between the controls themselves. Returns the ref to put on the toolbar.
 */
export function useToolbarFocus(
  _orientation: ToolbarOrientation,
): ToolbarRef | undefined {
  return undefined;
}
