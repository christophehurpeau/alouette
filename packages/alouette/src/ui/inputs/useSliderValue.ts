import { useRef, useState } from "react";
import { useControllableValue } from "../../core/useControllableValue";
import { sliderThumbSize } from "./SliderTrack";
import {
  type SliderRange,
  clampValue,
  ratioOfValue,
  valueAtRatio,
} from "./sliderValue";

/** A point of the rail, the line the center of the thumb travels on. */
export interface SliderRailPoint {
  /** Pixels from the start of the rail. */
  position: number;
  railWidth: number;
}

export interface UseSliderValueParams {
  value: number | undefined;
  defaultValue: number | undefined;
  onValueChange: ((value: number) => void) | undefined;
  onValueCommit: ((value: number) => void) | undefined;
  range: SliderRange;
}

export interface SliderValueController {
  value: number;
  isDragging: boolean;
  startDrag: (point: SliderRailPoint) => void;
  moveDrag: (point: SliderRailPoint) => void;
  endDrag: () => void;
  /** The system took the pointer (a scroll, a call): the value goes back. */
  cancelDrag: () => void;
  /** A change made without the pointer, held until `commitAdjustment`. */
  adjust: (next: number) => void;
  commitAdjustment: () => void;
}

interface Interaction {
  startValue: number;
  value: number;
  /** From the center of the thumb to where it was grabbed. */
  grabOffset: number;
}

/**
 * The value of a thumb and what is changing it: a drag or a held key reports
 * each value through `onValueChange`, then the last one through
 * `onValueCommit` once it ends, unless it ends where it started.
 */
export function useSliderValue({
  value: controlledValue,
  defaultValue,
  onValueChange,
  onValueCommit,
  range,
}: UseSliderValueParams): SliderValueController {
  const [currentValue, setValue] = useControllableValue<number>({
    value: controlledValue,
    defaultValue,
    onValueChange,
  });
  const value = clampValue(currentValue ?? range.min, range);
  const [isDragging, setIsDragging] = useState(false);
  const interactionRef = useRef<Interaction | null>(null);

  const change = (interaction: Interaction, next: number): void => {
    if (next === interaction.value) return;
    interaction.value = next;
    setValue(next);
  };

  const commit = (): void => {
    const interaction = interactionRef.current;
    interactionRef.current = null;
    if (interaction && interaction.value !== interaction.startValue) {
      onValueCommit?.(interaction.value);
    }
  };

  const moveDrag = ({ position, railWidth }: SliderRailPoint): void => {
    const interaction = interactionRef.current;
    if (!interaction || railWidth <= 0) return;
    change(
      interaction,
      valueAtRatio((position - interaction.grabOffset) / railWidth, range),
    );
  };

  return {
    value,
    isDragging,
    startDrag: (point) => {
      // A key still held hands over to the pointer.
      commit();
      const offset =
        point.position - ratioOfValue(value, range) * point.railWidth;
      const isOnThumb = Math.abs(offset) <= sliderThumbSize / 2;
      interactionRef.current = {
        startValue: value,
        value,
        // Grabbed off its center, the thumb does not jump under the pointer.
        grabOffset: isOnThumb ? offset : 0,
      };
      setIsDragging(true);
      if (!isOnThumb) moveDrag(point);
    },
    moveDrag,
    endDrag: () => {
      setIsDragging(false);
      commit();
    },
    cancelDrag: () => {
      const interaction = interactionRef.current;
      if (interaction) change(interaction, interaction.startValue);
      interactionRef.current = null;
      setIsDragging(false);
    },
    adjust: (next) => {
      if (isDragging) return;
      interactionRef.current ??= { startValue: value, value, grabOffset: 0 };
      change(interactionRef.current, next);
    },
    commitAdjustment: () => {
      if (!isDragging) commit();
    },
  };
}
