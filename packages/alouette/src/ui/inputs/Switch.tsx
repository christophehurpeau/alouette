import type { ReactNode } from "react";
import { Switch as RNSwitch } from "react-native";
import { useColorVariable } from "../../core/useColorToken";
import { useControllableChecked } from "../../core/useControllableChecked";
import type { AccentScopeProps } from "../containers/AccentScope";
import { StableAccentScope } from "../containers/StableAccentScope";

export interface SwitchProps {
  /** Accent of the track while it is on. Defaults to the inherited one. */
  accent?: AccentScopeProps["accent"];
  /** Controlled state. Without it, the switch starts off and keeps its own. */
  checked?: boolean;
  disabled?: boolean;
  /**
   * The switch is in error: it takes the danger accent and it is
   * `aria-invalid`. From `FormItem`'s render params, next to `describedBy`.
   */
  invalid?: boolean;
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
  onValueChange,
  ...props
}: Omit<SwitchProps, "accent">): ReactNode {
  const [value, setValue] = useControllableChecked({ checked, onValueChange });
  // Read inside the accent scope: the checked track is the accent's fill.
  const offTrack = useColorVariable("--color-lowered");
  const onTrack = useColorVariable("--color-enabled");
  const thumb = useColorVariable("--color-highlight");
  // As on web, a disabled switch has one track whatever its state, the thumb's
  // position telling it.
  const disabledTrack = useColorVariable("--color-disabled-interactive-muted");
  const disabledThumb = useColorVariable("--color-disabled-interactive");
  const ariaInvalidProps = { "aria-invalid": invalid === true };
  return (
    <RNSwitch
      value={value}
      disabled={disabled}
      ios_backgroundColor={disabled ? disabledTrack : offTrack}
      trackColor={
        disabled
          ? { false: disabledTrack, true: disabledTrack }
          : { false: offTrack, true: onTrack }
      }
      thumbColor={disabled ? disabledThumb : thumb}
      onValueChange={setValue}
      {...ariaInvalidProps}
      {...props}
    />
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
