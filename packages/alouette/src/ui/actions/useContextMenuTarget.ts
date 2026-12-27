import type { ComponentRef, Ref, RefObject } from "react";
import type { PressableProps, View as RNView } from "react-native";
import type { EdgeRect } from "../containers/placePanel";

export interface ContextMenuTargetParams {
  /** Web: the element listening for the right click. */
  ref?: Ref<ComponentRef<typeof RNView>>;
  /** Native: opens the menu, the target's own press being dropped. */
  onLongPress?: PressableProps["onLongPress"];
}

export interface UseContextMenuTargetParams {
  disabled: boolean;
  /** Web: set to what holds the focus as the menu opens, to give it back. */
  focusReturnRef: RefObject<ComponentRef<typeof RNView> | null>;
  onOpen: (anchorRect: EdgeRect) => void;
}

export function useContextMenuTarget({
  disabled,
  onOpen,
}: UseContextMenuTargetParams): ContextMenuTargetParams {
  if (disabled) return {};
  return {
    onLongPress: (event) => {
      const { pageX, pageY } = event.nativeEvent;
      onOpen({ left: pageX, top: pageY, right: pageX, bottom: pageY });
    },
  };
}
