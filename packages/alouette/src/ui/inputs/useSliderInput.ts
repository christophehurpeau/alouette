import { type ComponentRef, type Ref, useRef } from "react";
import type { View as RNView, ViewProps as RNViewProps } from "react-native";
import { type SliderRange, integerAriaValue, stepValue } from "./sliderValue";
import type { SliderValueController } from "./useSliderValue";

export interface UseSliderInputParams {
  controller: SliderValueController;
  range: SliderRange;
  valueText: string | undefined;
  disabled: boolean;
}

export interface SliderRailProps extends Pick<RNViewProps, "onLayout"> {
  ref?: Ref<ComponentRef<typeof RNView>>;
}

export interface SliderInput {
  /** The role, the value and the input: spread onto the tap target. */
  sliderProps: RNViewProps;
  /** Spread onto the rail, which the pointer is measured against. */
  railProps: SliderRailProps;
}

/**
 * The touch, through the responder system. The slider takes it as it starts
 * and keeps it, the scroll view around it included: a drag that drifts
 * vertically would otherwise scroll the page halfway through.
 */
export function useSliderInput({
  controller,
  range,
  valueText,
  disabled,
}: UseSliderInputParams): SliderInput {
  const railRef = useRef({ x: 0, width: 0 });
  /** From a `pageX` to a position on the rail, for the touch in progress. */
  const railOffsetRef = useRef(0);

  return {
    sliderProps: {
      role: "slider",
      ...integerAriaValue(controller.value, range, valueText),
      accessible: true,
      accessibilityActions: disabled
        ? undefined
        : [{ name: "increment" }, { name: "decrement" }],
      onAccessibilityAction: ({ nativeEvent: { actionName } }) => {
        if (disabled) return;
        if (actionName !== "increment" && actionName !== "decrement") return;
        controller.adjust(
          stepValue(
            controller.value,
            actionName === "increment" ? 1 : -1,
            range,
          ),
        );
        controller.commitAdjustment();
      },
      // `locationX` is relative to the touched view: always the slider.
      pointerEvents: "box-only",
      onStartShouldSetResponder: () => !disabled,
      onResponderGrant: ({ nativeEvent }) => {
        const { x, width } = railRef.current;
        const position = nativeEvent.locationX - x;
        railOffsetRef.current = position - nativeEvent.pageX;
        controller.startDrag({ position, railWidth: width });
        // Keeps the touch from the native scroll views.
        return true;
      },
      onResponderTerminationRequest: () => false,
      onResponderMove: ({ nativeEvent }) => {
        controller.moveDrag({
          position: nativeEvent.pageX + railOffsetRef.current,
          railWidth: railRef.current.width,
        });
      },
      onResponderRelease: controller.endDrag,
      onResponderTerminate: controller.cancelDrag,
    },
    railProps: {
      onLayout: ({ nativeEvent: { layout } }) => {
        railRef.current = { x: layout.x, width: layout.width };
      },
    },
  };
}
