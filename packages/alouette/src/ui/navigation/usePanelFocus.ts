import type { ComponentRef, RefObject } from "react";
import type { View as RNView } from "react-native";

export interface PanelFocusParams {
  /** A node rather than a ref: the panel mounts a commit after it opens. */
  panelNode: ComponentRef<typeof RNView> | null;
  triggerRef: RefObject<ComponentRef<typeof RNView> | null>;
  /** Opened by a press: a panel only hovered leaves the focus where it is. */
  pinned: boolean;
  close: () => void;
}

/** Web only: native presents the panel as a modal, which holds the focus. */
export function usePanelFocus(_params: PanelFocusParams): void {
  // Intentionally empty.
}
