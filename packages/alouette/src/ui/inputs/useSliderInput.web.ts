import { type ComponentRef, useRef } from "react";
import type { View as RNView } from "react-native";
import { valueAfterKey } from "./sliderValue";
import type { SliderInput, UseSliderInputParams } from "./useSliderInput";
import type { SliderRailPoint } from "./useSliderValue";

/**
 * The pointer, captured for the length of the drag, and the keyboard. On a
 * touch screen a vertical move still scrolls the page (`touch-pan-y`): the
 * browser then cancels the pointer, and the value goes back.
 */
export function useSliderInput({
  controller,
  range,
  valueText,
  disabled,
}: UseSliderInputParams): SliderInput {
  const railRef = useRef<ComponentRef<typeof RNView>>(null);
  const pointerIdRef = useRef<number | null>(null);

  const readPoint = (clientX: number): SliderRailPoint => {
    const rail = railRef.current as unknown as HTMLElement;
    const { left, width } = rail.getBoundingClientRect();
    return { position: clientX - left, railWidth: width };
  };

  return {
    sliderProps: {
      role: "slider",
      "aria-valuemin": range.min,
      "aria-valuemax": range.max,
      "aria-valuenow": controller.value,
      "aria-valuetext": valueText,
      tabIndex: disabled ? -1 : 0,
      onPointerDown: ({ currentTarget, nativeEvent }) => {
        if (disabled || nativeEvent.button !== 0) return;
        if (pointerIdRef.current !== null) return;
        pointerIdRef.current = nativeEvent.pointerId;
        (currentTarget as unknown as HTMLElement).setPointerCapture(
          nativeEvent.pointerId,
        );
        controller.startDrag(readPoint(nativeEvent.clientX));
      },
      onPointerMove: ({ nativeEvent }) => {
        if (nativeEvent.pointerId !== pointerIdRef.current) return;
        controller.moveDrag(readPoint(nativeEvent.clientX));
      },
      onPointerUp: ({ nativeEvent }) => {
        if (nativeEvent.pointerId !== pointerIdRef.current) return;
        pointerIdRef.current = null;
        controller.endDrag();
      },
      onPointerCancel: ({ nativeEvent }) => {
        if (nativeEvent.pointerId !== pointerIdRef.current) return;
        pointerIdRef.current = null;
        controller.cancelDrag();
      },
      onKeyDown: (event) => {
        const { key, altKey, ctrlKey, metaKey } =
          event.nativeEvent as KeyboardEvent;
        if (disabled || altKey || ctrlKey || metaKey) return;
        const next = valueAfterKey(key, controller.value, range);
        if (next === undefined) return;
        // The arrows and the page keys scroll the page otherwise.
        event.preventDefault();
        controller.adjust(next);
      },
      onKeyUp: controller.commitAdjustment,
      // A key still held as the focus leaves has its keyup elsewhere.
      onBlur: controller.commitAdjustment,
    },
    railProps: { ref: railRef },
  };
}
