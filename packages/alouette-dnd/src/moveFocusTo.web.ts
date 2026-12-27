import type { ComponentRef } from "react";
import type { View } from "react-native";

export type PressableElement = ComponentRef<typeof View>;

export function moveFocusTo(element: PressableElement): void {
  element.focus();
}
