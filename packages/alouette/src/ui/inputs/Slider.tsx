import type { ComponentRef, ReactNode, Ref } from "react";
import type { View as RNView } from "react-native";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { tv } from "../../core/tv";
import { StableAccentScope } from "../containers/StableAccentScope";
import { View } from "../primitives/View";
import { SliderThumb, SliderTrack } from "./SliderTrack";
import { type SliderRange, ratioOfValue } from "./sliderValue";
import { useSliderInput } from "./useSliderInput";
import { useSliderValue } from "./useSliderValue";

// The tap target, of the control height, around the thinner track. It holds
// the focus, whose ring is on the thumb.
const sliderVariants = tv({
  base: "group h-control-md w-full shrink justify-center select-none outline-solid outline-0 web:touch-pan-y",
  variants: {
    disabled: {
      true: "cursor-not-allowed opacity-70",
      false: "cursor-pointer",
    },
  },
});

export interface SliderProps {
  accent?: AccentOrNeutral;
  value?: number;
  /** `min` when unset. */
  defaultValue?: number;
  /** Called at each value the thumb goes through. */
  onValueChange?: (value: number) => void;
  /**
   * Called with the last value once the drag or the key press ends, if it
   * changed: for a change that costs something (a request, a new render).
   */
  onValueCommit?: (value: number) => void;
  min?: number;
  /** Always reachable, even when the steps from `min` miss it. */
  max?: number;
  /** Greater than 0; may be a decimal. */
  step?: number;
  disabled?: boolean;
  /**
   * The slider is in error: it takes the danger accent and it is
   * `aria-invalid`. From `FormItem`'s render params, next to `describedBy`.
   */
  invalid?: boolean;
  /** What a screen reader says for a value that is not a bare number: "20 GB". */
  formatValue?: (value: number) => string;
  /** For the layout around the slider, which fills its row: a `max-w-*`. */
  className?: string;
  forceStyle?: "focus" | "hover" | "press";
  /** Accessible name, for a slider no visible label names. */
  "aria-label"?: string;
  /** The visible label naming the slider, `FormItem`'s `labelId`. */
  "aria-labelledby"?: string;
  /**
   * Untyped by react-native, forwarded by react-native-web, ignored by native.
   */
  "aria-describedby"?: string;
  ref?: Ref<ComponentRef<typeof RNView>>;
  testID?: string;
}

function SliderInner({
  value: controlledValue,
  defaultValue,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  invalid,
  formatValue,
  className,
  forceStyle,
  ...props
}: Omit<SliderProps, "accent">): ReactNode {
  const range: SliderRange = { min, max, step };
  const controller = useSliderValue({
    value: controlledValue,
    defaultValue,
    onValueChange,
    onValueCommit,
    range,
  });
  const { value, isDragging } = controller;
  const { sliderProps, railProps } = useSliderInput({
    controller,
    range,
    valueText: formatValue?.(value),
    disabled,
  });
  const state = isDragging ? "press" : (forceStyle ?? "rest");
  const ratio = ratioOfValue(value, range);
  const ariaInvalidProps = { "aria-invalid": invalid === true };

  return (
    <View
      aria-disabled={disabled}
      className={sliderVariants({ disabled, className })}
      {...ariaInvalidProps}
      {...sliderProps}
      {...props}
    >
      <SliderTrack
        ratio={ratio}
        disabled={disabled}
        state={state}
        railProps={railProps}
      >
        <SliderThumb ratio={ratio} disabled={disabled} state={state} />
      </SliderTrack>
    </View>
  );
}

/** Picks one number on a track. */
export function Slider({ accent, ...rest }: SliderProps): ReactNode {
  const resolvedAccent = useAccentOrInheritedOrBrand(accent);
  // Stable: `invalid` toggles while the form is edited, and a plain
  // AccentScope would remount the slider (and drop its focus) with it.
  return (
    <StableAccentScope accent={rest.invalid ? "danger" : resolvedAccent}>
      <SliderInner {...rest} />
    </StableAccentScope>
  );
}
