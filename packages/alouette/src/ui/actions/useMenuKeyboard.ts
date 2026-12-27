import type { ComponentRef, RefObject } from "react";
import type { View as RNView } from "react-native";

export interface UseMenuKeyboardParams {
  /**
   * The open menu's element, or null while it is closed. A node rather than a
   * ref: the anchored panel mounts a commit after the menu opens, so an effect
   * keyed on the open state would run before there is anything to focus.
   */
  menuNode: ComponentRef<typeof RNView> | null;
  /** The panel around the menu, holding its header's controls. */
  panelRef: RefObject<ComponentRef<typeof RNView> | null>;
  triggerRef: RefObject<ComponentRef<typeof RNView> | null>;
  /** Closes the menu: Tab leaves it for the control after the trigger. */
  close: () => void;
}

/** Web-only: native has no keyboard to rove with. */
export function useMenuKeyboard(_params: UseMenuKeyboardParams): void {
  // Intentionally empty.
}
