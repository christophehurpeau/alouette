import { type ComponentRef, type Ref, type RefObject, useRef } from "react";
import type { PressableProps, View as RNView } from "react-native";
import type { EdgeRect } from "../containers/placePanel";

export interface ContextMenuTargetParams {
  /**
   * Web: the element listening for the right click. Native: what the press is
   * located in the window from.
   */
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
  const targetRef = useRef<ComponentRef<typeof RNView>>(null);
  if (disabled) return {};
  return {
    ref: targetRef,
    onLongPress: (event) => {
      // Relative to the React root, which an app embedding React Native may
      // place away from the window's origin, where the panel's `Modal` starts.
      const { pageX, pageY } = event.nativeEvent;
      // Not `event.currentTarget`: React clears it before the long press timer.
      const target = targetRef.current;
      if (!target) {
        onOpen({ left: pageX, top: pageY, right: pageX, bottom: pageY });
        return;
      }
      target.measure((_x, _y, _width, _height, targetPageX, targetPageY) => {
        target.measureInWindow((windowX, windowY) => {
          const x = pageX + windowX - targetPageX;
          const y = pageY + windowY - targetPageY;
          onOpen({ left: x, top: y, right: x, bottom: y });
        });
      });
    },
  };
}
