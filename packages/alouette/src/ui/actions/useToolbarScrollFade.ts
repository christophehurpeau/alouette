import type { ComponentRef, Ref } from "react";
import type { ScrollView as RNScrollView } from "react-native";
import type { ScrollViewProps } from "../primitives/ScrollView";

export interface ToolbarScrollProps extends Pick<
  ScrollViewProps,
  "fadingEdgeLength"
> {
  ref?: Ref<ComponentRef<typeof RNScrollView>>;
}

/**
 * Fades the edge the controls go on past. Android's own fading edge; iOS has
 * none, and flashes its scroll indicator instead.
 */
export function useToolbarScrollFade(): ToolbarScrollProps {
  return { fadingEdgeLength: 32 };
}
