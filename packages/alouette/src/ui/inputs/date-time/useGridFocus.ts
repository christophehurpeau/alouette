import type { ComponentRef, RefCallback } from "react";
import type { View as RNView } from "react-native";

export type GridKey =
  | "ArrowDown"
  | "ArrowLeft"
  | "ArrowRight"
  | "ArrowUp"
  | "End"
  | "Home"
  | "PageDown"
  | "PageUp";

export interface UseGridFocusParams {
  /** Identifies the item that holds the only Tab stop of the grid. */
  tabStop: number | string;
  /** Focuses the Tab stop on mount. */
  focusOnMount: boolean;
  /** Moves the Tab stop; returns whether it did. */
  onMoveKey: (key: GridKey, shiftKey: boolean) => boolean;
}

export interface GridFocus {
  gridRef: RefCallback<ComponentRef<typeof RNView>> | undefined;
  getTabIndex: (item: number | string) => -1 | 0 | undefined;
}

/** Native has no keyboard to move with. */
export function useGridFocus(_params: UseGridFocusParams): GridFocus {
  return { gridRef: undefined, getTabIndex: () => undefined };
}
