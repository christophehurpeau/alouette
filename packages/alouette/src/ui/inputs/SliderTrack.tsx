import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { View } from "../primitives/View";
import type { SliderRailProps } from "./useSliderInput";

/** Diameter (px) of the thumb, the `24px` and `12px` of the classes below. */
export const sliderThumbSize = 24;

// The rail is the line the center of the thumb travels on: the track minus
// half a thumb at each end, so a thumb at an end stays inside the track.
const sliderTrackVariants = tv({
  slots: {
    track: "h-[8px] rounded-full shadow-lowered",
    rail: "absolute inset-y-0 inset-x-[12px]",
    fill: "absolute -left-[12px] top-1/2 -mt-[4px] h-[8px] rounded-full shadow-lowered transition-[background-color] duration-fast ease-standard",
    thumb:
      "absolute top-1/2 -mt-[12px] -ml-[12px] size-[24px] rounded-full border-2 transition-[border-color] duration-fast ease-standard",
  },
  variants: {
    disabled: {
      false: {
        track: "bg-lowered",
        thumb: "bg-highlight shadow-s group-focus-visible:focus-ring",
      },
      true: {
        track: "bg-disabled-interactive-muted",
        fill: "bg-disabled-interactive",
        thumb: "border-disabled-sharp bg-disabled-interactive",
      },
    },
    state: {
      rest: {},
      hover: {},
      focus: {},
      press: {},
    },
  },
  // The fill and the thumb's edge share the indicator ink of a radio or a
  // checkbox, driven by the slider's `group`. Not `enabled`: a ground, which in
  // dark mode nearly meets the track and an accented surface. A drag holds its
  // color wherever the pointer goes.
  compoundVariants: [
    {
      disabled: false,
      state: "rest",
      class: {
        fill: "bg-interactive-pressable group-hover:bg-interactive-hover group-focus-visible:bg-interactive-hover",
        thumb:
          "border-interactive-pressable group-hover:border-interactive-hover group-focus-visible:border-interactive-hover",
      },
    },
    {
      disabled: false,
      state: "hover",
      class: {
        fill: "bg-interactive-hover",
        thumb: "border-interactive-hover",
      },
    },
    {
      disabled: false,
      state: "focus",
      class: {
        fill: "bg-interactive-hover",
        thumb: "border-interactive-hover focus-ring",
      },
    },
    {
      disabled: false,
      state: "press",
      class: {
        fill: "bg-interactive-active",
        thumb: "border-interactive-active",
      },
    },
  ],
  defaultVariants: { disabled: false, state: "rest" },
});

export type SliderState = "focus" | "hover" | "press" | "rest";

export interface SliderThumbProps {
  /** Where the thumb is on the track, from 0 to 1. */
  ratio: number;
  disabled: boolean;
  state: SliderState;
}

/** Rendered in a `SliderTrack`, inside the `group` that owns the role. */
export function SliderThumb({
  ratio,
  disabled,
  state,
}: SliderThumbProps): ReactNode {
  return (
    <View
      className={sliderTrackVariants({ disabled, state }).thumb()}
      style={{ left: `${ratio * 100}%` }}
    />
  );
}

export interface SliderTrackProps {
  /** Where the filled part ends, from 0 to 1. */
  ratio: number;
  disabled: boolean;
  state: SliderState;
  railProps: SliderRailProps;
  /** The `SliderThumb`. */
  children: ReactNode;
}

/** The lowered track, filled up to `ratio`, of the height of its parent. */
export function SliderTrack({
  ratio,
  disabled,
  state,
  railProps,
  children,
}: SliderTrackProps): ReactNode {
  const styles = sliderTrackVariants({ disabled, state });
  return (
    <>
      <View className={styles.track()} />
      <View className={styles.rail()} {...railProps}>
        <View
          className={styles.fill()}
          style={{ right: `${(1 - ratio) * 100}%` }}
        />
        {children}
      </View>
    </>
  );
}
