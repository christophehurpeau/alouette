import type { ReactNode } from "react";
import { Switch as RNSwitch } from "react-native";
import { useColorVariable } from "../../core/useColorToken";
import { useControllableChecked } from "../../core/useControllableChecked";
import type { AccentScopeProps } from "../containers/AccentScope";
import { StableAccentScope } from "../containers/StableAccentScope";

export interface SwitchProps {
  accent?: AccentScopeProps["accent"];
  checked?: boolean;
  disabled?: boolean;
  /**
   * The switch is in error: it takes the danger accent and it is
   * `aria-invalid`. From `FormItem`'s render params, next to `describedBy`.
   */
  invalid?: boolean;
  onValueChange?: (value: boolean) => void;
  /** Accessible name, for a switch no visible label names. */
  "aria-label"?: string;
  /** The visible label naming the switch, `FormItem`'s `labelId`. */
  "aria-labelledby"?: string;
  /**
   * react-native's types have no `aria-describedby` / `aria-required`, but
   * react-native-web forwards both and native ignores unknown props.
   */
  "aria-describedby"?: string;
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
