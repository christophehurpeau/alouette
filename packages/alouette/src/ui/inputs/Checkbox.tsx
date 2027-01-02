import type { ReactNode } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { useControllableChecked } from "../../core/useControllableChecked";
import { InteractiveBox } from "../containers/Box";
import { StableAccentScope } from "../containers/StableAccentScope";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { CheckboxIndicator } from "../selection/CheckboxIndicator";
import { selectionRowVariants } from "../selection/selectionRowVariants";
import { useOptionalCheckboxContext } from "./CheckboxContext";

export interface CheckboxProps {
  /** The visible text, and the accessible name. */
  label: string;
  /** Required inside a CheckboxGroup: the value toggled in the group's `values`. */
  value?: string;
  /** Standalone only: controlled checked state. */
  checked?: boolean;
  /** Standalone only: initial checked state for uncontrolled usage. */
  defaultChecked?: boolean;
  /** Standalone only: in a group, its `onValuesChange` is called instead. */
  onValueChange?: (checked: boolean) => void;
  /**
   * Standalone only: a grouped checkbox takes the group's accent. Defaults to
   * the inherited accent, or `brand` outside an accent scope.
   */
  accent?: Accent;
  disabled?: boolean;
  /**
   * The checkbox is in error: its box takes the danger accent and it is
   * `aria-invalid`. From `FormItem`'s render params, next to `describedBy`.
   */
  invalid?: boolean;
  /** Names the checkbox in place of `label`. */
  "aria-labelledby"?: string;
  /**
   * Ids of the texts describing the field, `FormItem`'s `describedBy`. Untyped
   * by react-native; web only in effect.
   */
  "aria-describedby"?: string;
  /** From `FormItem`'s render params. Web only in effect. */
  "aria-required"?: boolean;
}

export function Checkbox({
  label,
  value,
  checked,
  defaultChecked,
  onValueChange,
  accent,
  disabled,
  invalid,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  "aria-required": ariaRequired,
}: CheckboxProps): ReactNode {
  const group = useOptionalCheckboxContext();
  const [standaloneChecked, setStandaloneChecked] = useControllableChecked({
    checked,
    defaultChecked,
    onValueChange,
  });

  if (group && value === undefined) {
    throw new Error("Checkbox inside a CheckboxGroup requires a `value`.");
  }

  const selected =
    group && value !== undefined
      ? group.values.includes(value)
      : standaloneChecked;
  const isDisabled = disabled === true || group?.disabled === true;
  const styles = selectionRowVariants({
    standalone: !group,
    disabled: isDisabled,
  });
  const fieldAriaProps = {
    "aria-invalid": invalid === true,
    "aria-describedby": ariaDescribedby,
    "aria-required": ariaRequired,
  };
  const ownAccent = group ? undefined : accent;

  // Stable: `invalid` toggles while the form is edited, and a plain
  // AccentScope would remount the row (and drop its focus) with it.
  return (
    <StableAccentScope accent={invalid ? "danger" : ownAccent}>
      <InteractiveBox
        withFocusVisibleOutline="inset"
        withPressEffect={false}
        role="checkbox"
        aria-checked={selected}
        aria-disabled={isDisabled}
        aria-label={label}
        aria-labelledby={ariaLabelledby}
        {...fieldAriaProps}
        disabled={isDisabled}
        className={styles.row()}
        onPress={() => {
          if (group && value !== undefined) {
            group.onToggle(value);
          } else {
            setStandaloneChecked(!standaloneChecked);
          }
        }}
      >
        <View className={styles.content()}>
          <CheckboxIndicator
            withPressEffect
            selected={selected}
            disabled={isDisabled}
          />
          <Text className={styles.label()}>{label}</Text>
        </View>
      </InteractiveBox>
    </StableAccentScope>
  );
}
