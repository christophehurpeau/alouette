import type { ComponentRef } from "react";
import { AccessibilityInfo, type View } from "react-native";

export type PressableElement = ComponentRef<typeof View>;

// `focus()` is a text-input command on native: a screen reader's focus is moved
// by an accessibility event instead.
export function moveFocusTo(element: PressableElement): void {
  AccessibilityInfo.sendAccessibilityEvent(element, "focus");
}
