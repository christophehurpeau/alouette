import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { View } from "../primitives/View";
import { SelectionIndicatorAccentScope } from "./SelectionAccentScope";

const radioIndicatorVariants = tv({
  slots: {
    ring: "size-[22px] rounded-full border-2 items-center justify-center transition-[border-color] duration-fast ease-standard",
    dot: "size-[10px] rounded-full transition-[transform,background-color] duration-fast ease-standard",
  },
  variants: {
    selected: {
      true: { dot: "scale-100" },
      false: { dot: "scale-0" },
    },
    disabled: {
      // The ink is `disabledInk`'s.
      true: {},
      // The accent's interactive foreground, selected or not, reacting to the
      // `group` on the pressable around it. Not `interactive-filled-*`: those
      // are grounds, and in dark mode the filled hover is the tonal hover
      // ground itself.
      false: {
        ring: "border-interactive-pressable group-hover:border-interactive-hover group-focus-visible:border-interactive-hover group-active:border-interactive-active",
        dot: "bg-interactive-pressable group-hover:bg-interactive-hover group-focus-visible:bg-interactive-hover group-active:bg-interactive-active",
      },
    },
    withPressEffect: {
      true: {},
      false: {},
    },
    disabledInk: { muted: {}, sharp: {} },
  },
  compoundVariants: [
    // The row's disabled ink, not `interactive-outlined-disabled`: that token
    // is also the disabled tonal card's ground, where the ring would vanish.
    {
      disabled: true,
      disabledInk: "muted",
      class: { ring: "border-disabled-muted", dot: "bg-disabled-muted" },
    },
    // `disabled-muted` is lost on a card's grounds in dark mode: the ring takes
    // the ink of the label.
    {
      disabled: true,
      disabledInk: "sharp",
      class: { ring: "border-disabled-sharp", dot: "bg-disabled-sharp" },
    },
    {
      withPressEffect: true,
      disabled: false,
      class: { ring: "group-active:translate-y-px" },
    },
  ],
  defaultVariants: {
    disabled: false,
    withPressEffect: false,
    disabledInk: "muted",
  },
});

export interface RadioIndicatorProps {
  selected: boolean;
  /** The disabled look, from the pressable's own `disabled`. */
  disabled?: boolean;
  /** Takes the row's press on the ring alone, for a row that does not move. */
  withPressEffect?: boolean;
  /**
   * The ink of the disabled ring, `muted` by default. `sharp` on the ground of
   * a card, which hides a muted ring in dark mode.
   */
  disabledInk?: "muted" | "sharp";
}

/**
 * Circle-dot indicator shared by Radio and RadioCard. Prefer those: compose
 * it only for a row they cannot render. Display-only: its hover/focus/active colors are
 * driven by the `group` on the pressable that contains it, which owns
 * `role="radio"` and `aria-checked`.
 */
export function RadioIndicator({
  selected,
  disabled,
  withPressEffect,
  disabledInk,
}: RadioIndicatorProps): ReactNode {
  const styles = radioIndicatorVariants({
    selected,
    disabled,
    withPressEffect,
    disabledInk,
  });
  return (
    <SelectionIndicatorAccentScope>
      <View className={styles.ring()}>
        <View className={styles.dot()} />
      </View>
    </SelectionIndicatorAccentScope>
  );
}
