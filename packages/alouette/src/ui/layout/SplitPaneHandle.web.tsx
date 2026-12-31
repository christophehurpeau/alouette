import { type ReactNode, useRef } from "react";
import type { PointerEvent as NativePointerEvent } from "react-native";
import { View } from "../primitives/View";
import type { SplitPaneHandleProps } from "./SplitPaneHandle.shared";

/**
 * The WAI-ARIA window splitter. The pointer is captured for the drag, so
 * nothing in the panes gets it, an iframe included, and the resize cursor stays
 * wherever the pointer goes.
 */
export function SplitPaneHandle({
  orientation,
  "aria-label": ariaLabel,
  controls,
  size,
  min,
  max,
  onDragStart,
  onDragMove,
  onDragEnd,
  onKey,
  className,
  children,
}: SplitPaneHandleProps): ReactNode {
  // A second finger on the divider is not part of the drag.
  const pointerIdRef = useRef<number>(undefined);

  const readPosition = ({ nativeEvent }: NativePointerEvent): number =>
    orientation === "horizontal" ? nativeEvent.clientX : nativeEvent.clientY;

  // Also on a lost capture, which ends a drag without any `pointerup`.
  const end = ({ nativeEvent }: NativePointerEvent): void => {
    if (nativeEvent.pointerId !== pointerIdRef.current) return;
    pointerIdRef.current = undefined;
    onDragEnd();
  };
  // Spread, not written as props: react-native's types have none of them,
  // which react-native-web forwards.
  const webProps = {
    "aria-controls": controls,
    onLostPointerCapture: end,
  };

  return (
    <View
      role="separator"
      tabIndex={0}
      aria-label={ariaLabel}
      // The divider's own orientation, across the axis it resizes.
      aria-orientation={
        orientation === "horizontal" ? "vertical" : "horizontal"
      }
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={Math.round(size)}
      className={className}
      onKeyDown={(event) => {
        const { altKey, ctrlKey, metaKey, key } =
          event.nativeEvent as unknown as KeyboardEvent;
        if (altKey || ctrlKey || metaKey) return;
        if (onKey(key)) event.preventDefault();
      }}
      onPointerDown={(event) => {
        const { button, pointerId } = event.nativeEvent;
        if (button !== 0 || pointerIdRef.current !== undefined) return;
        pointerIdRef.current = pointerId;
        (event.currentTarget as unknown as Element).setPointerCapture(
          pointerId,
        );
        onDragStart(readPosition(event));
      }}
      onPointerMove={(event) => {
        if (event.nativeEvent.pointerId !== pointerIdRef.current) return;
        onDragMove(readPosition(event));
      }}
      onPointerUp={end}
      onPointerCancel={end}
      {...webProps}
    >
      {children}
    </View>
  );
}
