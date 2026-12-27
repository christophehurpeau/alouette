import type { ComponentRef, RefCallback, RefObject } from "react";
import type { View as RNView } from "react-native";

export interface Focusable {
  focus: () => void;
}

/** Native presents the panel as a modal, which holds the focus by itself. */
export function usePanelFocus(
  _openerRef: RefObject<Focusable | null>,
): RefCallback<ComponentRef<typeof RNView>> | undefined {
  return undefined;
}
