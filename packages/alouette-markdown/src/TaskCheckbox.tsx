import { CheckboxIndicator, InteractiveBox, View } from "alouette";
import type { ReactNode } from "react";
import type { ViewProps } from "react-native";

export interface TaskCheckboxProps {
  checked: boolean;
  label: string;
  /** Absent, the task is only read. */
  onToggle?: () => void;
}

/**
 * The box of a task. alouette's `Checkbox` has a label in plain text, and the
 * one of a task can hold a link.
 */
export function TaskCheckbox({
  checked,
  label,
  onToggle,
}: TaskCheckboxProps): ReactNode {
  if (onToggle === undefined) {
    // untyped by react-native, forwarded by react-native-web
    const webProps: ViewProps & { "aria-readonly": boolean } = {
      "aria-readonly": true,
    };
    return (
      <View
        role="checkbox"
        aria-checked={checked}
        aria-label={label}
        {...webProps}
      >
        <CheckboxIndicator selected={checked} />
      </View>
    );
  }
  return (
    <InteractiveBox
      withFocusVisibleOutline
      withPressEffect={false}
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      hitSlop={11}
      className="group rounded-[6px]"
      onPress={onToggle}
    >
      <CheckboxIndicator withPressEffect selected={checked} />
    </InteractiveBox>
  );
}
