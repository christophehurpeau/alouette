import { CheckFatFillIcon } from "alouette-icons/phosphor-icons/CheckFat";
import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { Icon } from "../primitives/Icon";
import { View } from "../primitives/View";
import { SelectionIndicatorAccentScope } from "./SelectionAccentScope";

// `rounded-[6px]` is off the radius scale on purpose: its smallest step
// (`rounded-xs`, 8px) bends 73% of each half-side of a 22px box, close to the
// radio ring's circle, and the corners are what tells the two apart by shape.
const checkboxIndicatorVariants = tv({
  slots: {
    box: "size-[22px] rounded-[6px] border-2 items-center justify-center transition-[border-color,background-color] duration-fast ease-standard",
    check: "transition-transform duration-fast ease-standard",
    glyph: "",
  },
  variants: {
    selected: {
      true: { check: "scale-100" },
      false: { box: "bg-transparent", check: "scale-0" },
    },
    disabled: {
      // Same shapes as enabled, in the row's disabled ink: a checked box stays
      // filled, so it cannot be mistaken for an unchecked one. Not
      // `interactive-outlined-disabled`: that token is also the disabled tonal
      // card's ground, where the box would vanish.
      true: {
        glyph: "text-highlight",
      },
      // Same foreground as RadioIndicator. The check is cut out of the fill
      // in the accent's ground: `on-accent` is white, lost on the pale
      // dark-mode foreground.
      false: {
        box: "border-interactive-pressable group-hover:border-interactive-hover group-focus-visible:border-interactive-hover group-active:border-interactive-active",
        glyph: "text-surface",
      },
    },
    withPressEffect: {
      true: {},
      false: {},
    },
    disabledInk: { muted: {}, sharp: {} },
  },
  compoundVariants: [
    {
      selected: true,
      disabled: false,
      class: {
        box: "bg-interactive-pressable group-hover:bg-interactive-hover group-focus-visible:bg-interactive-hover group-active:bg-interactive-active",
      },
    },
    {
      disabled: true,
      disabledInk: "muted",
      class: { box: "border-disabled-muted" },
    },
    {
      selected: true,
      disabled: true,
      disabledInk: "muted",
      class: { box: "bg-disabled-muted" },
    },
    // `disabled-muted` is lost on a button's grounds in dark mode: the box takes
    // the ink of the label.
    {
      disabled: true,
      disabledInk: "sharp",
      class: { box: "border-disabled-sharp" },
    },
    {
      selected: true,
      disabled: true,
      disabledInk: "sharp",
      class: { box: "bg-disabled-sharp" },
    },
    {
      withPressEffect: true,
      disabled: false,
      class: { box: "group-active:translate-y-px" },
    },
  ],
  defaultVariants: {
    disabled: false,
    withPressEffect: false,
    disabledInk: "muted",
  },
});

export interface CheckboxIndicatorProps {
  selected: boolean;
  /** The disabled look, from the pressable's own `disabled`. */
  disabled?: boolean;
  /** Takes the row's press on the box alone, for a row that does not move. */
  withPressEffect?: boolean;
  /**
   * The ink of the disabled box, `muted` by default. `sharp` on the ground of a
   * button, which hides a muted box in dark mode.
   */
  disabledInk?: "muted" | "sharp";
}

/**
 * Checked-box indicator shared by Checkbox, CheckboxButton and CheckboxCard.
 * Prefer those:
 * compose it only for a row they cannot render (a task list whose content
 * holds a link).
 * Display-only: its hover/focus/active colors are driven by the `group` on the
 * pressable that contains it, which owns `role="checkbox"` and
 * `aria-checked`.
 */
export function CheckboxIndicator({
  selected,
  disabled,
  withPressEffect,
  disabledInk,
}: CheckboxIndicatorProps): ReactNode {
  const styles = checkboxIndicatorVariants({
    selected,
    disabled,
    withPressEffect,
    disabledInk,
  });
  return (
    <SelectionIndicatorAccentScope>
      <View className={styles.box()}>
        <View className={styles.check()}>
          <Icon
            icon={<CheckFatFillIcon />}
            size={14}
            className={styles.glyph()}
          />
        </View>
      </View>
    </SelectionIndicatorAccentScope>
  );
}
