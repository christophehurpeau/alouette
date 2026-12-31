import type { ComponentRef, RefObject } from "react";
import type { ScrollView } from "react-native";

/** Web only: native has no element to look up in the list. */
export function useCurrentItemInView(
  _scrollerRef: RefObject<ComponentRef<typeof ScrollView> | null>,
  _value: string | undefined,
): void {
  // Intentionally empty.
}
