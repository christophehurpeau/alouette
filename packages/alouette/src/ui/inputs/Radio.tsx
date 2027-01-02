import type { ReactNode } from "react";
import { InteractiveBox } from "../containers/Box";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { RadioIndicator } from "../selection/RadioIndicator";
import { selectionRowVariants } from "../selection/selectionRowVariants";
import { useRadioContext } from "./RadioContext";

export interface RadioProps {
  /** The group's `value` once this option is selected. */
  value: string;
  /** The visible text, and the accessible name. */
  label: string;
  disabled?: boolean;
  /**
   * Describes this option. The field's own error and required state go on
   * the `RadioGroup`, which ARIA lets carry them. Untyped by react-native:
   * react-native-web forwards it, native ignores it.
   */
  "aria-describedby"?: string;
}

export function Radio({
  value,
  label,
  disabled,
  "aria-describedby": ariaDescribedby,
}: RadioProps): ReactNode {
  const {
    value: selectedValue,
    onSelect,
    disabled: groupDisabled,
  } = useRadioContext();
  const selected = selectedValue === value;
  const isDisabled = disabled === true || groupDisabled === true;
  const styles = selectionRowVariants({
    standalone: false,
    disabled: isDisabled,
  });
  const describedByProps = { "aria-describedby": ariaDescribedby };

  return (
    <InteractiveBox
      withFocusVisibleOutline="inset"
      withPressEffect={false}
      role="radio"
      aria-checked={selected}
      aria-disabled={isDisabled}
      aria-label={label}
      {...describedByProps}
      disabled={isDisabled}
      className={styles.row()}
      onPress={() => {
        onSelect(value);
      }}
    >
      <View className={styles.content()}>
        <RadioIndicator
          withPressEffect
          selected={selected}
          disabled={isDisabled}
        />
        <Text className={styles.label()}>{label}</Text>
      </View>
    </InteractiveBox>
  );
}
