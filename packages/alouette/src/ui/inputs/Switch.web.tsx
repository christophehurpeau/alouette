import type { ReactNode } from "react";
import { View } from "react-native";
import type { Accent } from "../../core/AlouetteConfig";
import { tv } from "../../core/tv";
import { useControllableChecked } from "../../core/useControllableChecked";
import { InteractiveBoxHitSlop } from "../containers/Box";
import { StableAccentScope } from "../containers/StableAccentScope";

// The 58x36 track sits in a pressable of the control height, which a compact
// scope shrinks to the track. Its thumb is 80% of the track (28.8px), inset by
// 10% (3.6px), and travels the rest of the width: 58 - 28.8 - 2 * 3.6 = 22px.
const switchVariants = tv({
  slots: {
    pressable: "h-control-md w-[58px]",
    track:
      "relative h-[36px] w-[58px] rounded-full overflow-hidden shadow-lowered pointer-events-auto transition-[background-color] duration-fast ease-standard",
    thumb:
      "absolute left-[3.6px] top-[3.6px] size-[28.8px] rounded-full transition-transform duration-fast ease-standard",
  },
  variants: {
    checked: {
      false: {},
      true: { thumb: "translate-x-[22px]" },
    },
    // One disabled track whatever the state: the thumb's position tells it.
    disabled: {
      false: { thumb: "bg-highlight shadow-s" },
      true: {
        track: "bg-disabled-interactive-muted",
        thumb: "bg-disabled-interactive",
      },
    },
    // The track has no hover or press material; a forced focus is the
    // keyboard focus, the ring `InteractiveBoxHitSlop` draws on focus-visible.
    forceStyle: process.env.EXPO_PUBLIC_STORYBOOK_ENABLED
      ? { hover: {}, focus: { track: "focus-ring" }, press: {} }
      : { hover: {}, focus: {}, press: {} },
  },
  compoundVariants: [
    { disabled: false, checked: false, class: { track: "bg-lowered" } },
    { disabled: false, checked: true, class: { track: "bg-enabled" } },
  ],
  defaultVariants: { checked: false, disabled: false },
});

export interface SwitchProps {
  /** Accent of the track while it is on. Defaults to the inherited one. */
  accent?: Accent;
  /** Controlled state. Without it, the switch starts off and keeps its own. */
  checked?: boolean;
  disabled?: boolean;
  /**
   * The switch is in error: it takes the danger accent and it is
   * `aria-invalid`. From `FormItem`'s render params, next to `describedBy`.
   */
  invalid?: boolean;
  forceStyle?: "focus" | "hover" | "press";
  /** Called with the state the press asks for. */
  onValueChange?: (value: boolean) => void;
  /** Accessible name, for a switch no visible label names. */
  "aria-label"?: string;
  /** The visible label naming the switch, `FormItem`'s `labelId`. */
  "aria-labelledby"?: string;
  /**
   * Ids of the texts describing the field, `FormItem`'s `describedBy`. Untyped
   * by react-native; web only in effect.
   */
  "aria-describedby"?: string;
  /** From `FormItem`'s render params. Web only in effect. */
  "aria-required"?: boolean;
  testID?: string;
}

function SwitchInner({
  checked,
  disabled,
  invalid,
  forceStyle,
  onValueChange,
  ...props
}: Omit<SwitchProps, "accent">): ReactNode {
  const [value, setValue] = useControllableChecked({ checked, onValueChange });
  const styles = switchVariants({
    checked: value,
    disabled: disabled === true,
    forceStyle,
  });
  const ariaInvalidProps = { "aria-invalid": invalid === true };

  // react-native-web renders role="switch" as a div, which has no `:disabled`.
  return (
    <InteractiveBoxHitSlop
      withFocusVisibleOutline
      role="switch"
      aria-checked={value}
      aria-disabled={disabled === true}
      disabled={disabled}
      className={styles.pressable()}
      onPress={() => {
        setValue(!value);
      }}
      {...ariaInvalidProps}
      {...props}
    >
      {/* The hit slop styles its child as the interactive box: the dimmed,
          not-allowed state comes from its `aria-disabled:` classes. */}
      <View aria-disabled={disabled === true} className={styles.track()}>
        <View className={styles.thumb()} />
      </View>
    </InteractiveBoxHitSlop>
  );
}

export function Switch({ accent, ...rest }: SwitchProps): ReactNode {
  // Stable: `invalid` toggles while the form is edited, and a plain
  // AccentScope would remount the switch (and drop its focus) with it.
  return (
    <StableAccentScope accent={rest.invalid ? "danger" : accent}>
      <SwitchInner {...rest} />
    </StableAccentScope>
  );
}
