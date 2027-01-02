import type { GestureResponderEvent } from "react-native";

/**
 * Whether the browser opens the pressed link by itself, in another tab or
 * window: the press is not the app's to handle then. Never on native, whose
 * event has no such key.
 */
export function isModifiedPress(event: GestureResponderEvent): boolean {
  const { ctrlKey, metaKey, shiftKey } = event as unknown as Partial<
    Record<"ctrlKey" | "metaKey" | "shiftKey", boolean>
  >;
  return ctrlKey === true || metaKey === true || shiftKey === true;
}
