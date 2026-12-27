import type { ComponentRef, RefObject } from "react";
import type { View as RNView } from "react-native";

export type SlidingChipRef = RefObject<ComponentRef<typeof RNView> | null>;

/**
 * Web-only: native cross-fades the chips, react-native-reanimated being an
 * optional peer of alouette. Returns the ref to put on the item's chip.
 */
export function useSlidingChip(_selected: boolean): SlidingChipRef | undefined {
  return undefined;
}
