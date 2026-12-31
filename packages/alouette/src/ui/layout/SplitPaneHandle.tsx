import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import { View } from "../primitives/View";
import type { SplitPaneHandleProps } from "./SplitPaneHandle.shared";

/**
 * The divider under a finger. Native has no splitter role: it is announced as
 * an adjustable control, which VoiceOver and TalkBack resize with their own
 * increment and decrement gestures.
 */
export function SplitPaneHandle({
  orientation,
  "aria-label": ariaLabel,
  size,
  min,
  max,
  onDragStart,
  onDragMove,
  onDragEnd,
  onStep,
  className,
  children,
}: SplitPaneHandleProps): ReactNode {
  const readPosition = ({ nativeEvent }: GestureResponderEvent): number =>
    orientation === "horizontal" ? nativeEvent.pageX : nativeEvent.pageY;

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      aria-label={ariaLabel}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={Math.round(size)}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      className={className}
      onAccessibilityAction={({ nativeEvent }) => {
        onStep(nativeEvent.actionName === "increment" ? 1 : -1);
      }}
      onStartShouldSetResponder={() => true}
      // A scroll around the panes never takes the drag over: refused here to a
      // JS responder, and by the `true` below to a native one.
      onResponderTerminationRequest={() => false}
      onResponderGrant={(event) => {
        onDragStart(readPosition(event));
        return true;
      }}
      onResponderMove={(event) => {
        onDragMove(readPosition(event));
      }}
      onResponderRelease={onDragEnd}
      onResponderTerminate={onDragEnd}
    >
      {children}
    </View>
  );
}
