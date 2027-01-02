import { MinusRegularIcon } from "alouette-icons/phosphor-icons/Minus";
import { PlusRegularIcon } from "alouette-icons/phosphor-icons/Plus";
import { type ReactNode, useMemo, useState } from "react";
import {
  Platform,
  type TextInputProps as RNTextInputProps,
  type TextStyle,
} from "react-native";
import { formatNumber, readDecimalSeparator } from "../../core/formatNumber";
import { useControllableNullable } from "../../core/useControllableNullable";
import { InputNumberStepButton } from "./InputNumberStepButton";
import { InputText, type InputTextProps } from "./InputText";
import {
  clampNumber,
  countDecimals,
  parseNumber,
  stepNumber,
} from "./numberValue";

const isNumber = (value: number | null | undefined): value is number =>
  typeof value === "number" && Number.isFinite(value);

// Not classes: `className` goes to the frame around the slots. The ellipsis,
// which only the web has on a field, keeps a value longer than its field from
// reading as another number.
const inputStyle: TextStyle = {
  textAlign: "center",
  ...(Platform.OS === "web" ? { textOverflow: "ellipsis" } : undefined),
};

interface NumberKeyboardParams {
  min: number | undefined;
  step: number;
}

// iOS has no minus on its number pads, hence the fuller keyboard of a field
// that takes negative numbers. One prop per platform: on native `inputMode`
// would win over `keyboardType`.
function getKeyboardProps({
  min,
  step,
}: NumberKeyboardParams): Pick<RNTextInputProps, "inputMode" | "keyboardType"> {
  const negative = min !== undefined && min < 0;
  const fractional = countDecimals(step) > 0;
  if (Platform.OS === "web") {
    if (negative) return { inputMode: "text" };
    return { inputMode: fractional ? "decimal" : "numeric" };
  }
  if (negative) {
    return {
      keyboardType:
        Platform.OS === "ios" ? "numbers-and-punctuation" : "numeric",
    };
  }
  return { keyboardType: fractional ? "decimal-pad" : "number-pad" };
}

interface Draft {
  text: string;
  /** The value the text was typed over; another one drops the draft. */
  value: number | null;
}

export interface InputNumberProps extends Omit<
  InputTextProps,
  | "defaultValue"
  | "endSlot"
  | "keyboardType"
  | "mode"
  | "multiline"
  | "onChange"
  | "onChangeText"
  | "readOnly"
  | "role"
  | "secureTextEntry"
  | "startSlot"
  | "value"
> {
  /** `null` is an empty field; `undefined` leaves the field uncontrolled. */
  value?: number | null;
  /** Initial value for uncontrolled usage. Empty by default. */
  defaultValue?: number | null;
  /**
   * The value changed: a button or an arrow key stepped it, or the typed text
   * was read, on blur or on Enter.
   */
  onValueChange?: (value: number | null) => void;
  /**
   * BCP 47 tag whose decimal separator the value is written with (`fr-FR`
   * shows `2,5`), the app's own. Defaults to a point. Typed text is read with
   * either separator.
   */
  locale?: string;
  /**
   * The lowest value: a lower one typed is raised to it on blur or Enter. A
   * negative `min` opens a keyboard that has the minus sign.
   */
  min?: number;
  /**
   * The highest value: a higher one typed is lowered to it on blur or Enter.
   */
  max?: number;
  /**
   * What the buttons and the arrow keys add or remove. It does not restrict
   * the typed value. A fractional one opens a keyboard with a decimal
   * separator; pass `inputMode="decimal"` to have it with a whole `step`.
   * Defaults to 1.
   */
  step?: number;
  /** Accessible name of the minus button. Defaults to "Decrease". */
  decrementLabel?: string;
  /** Accessible name of the plus button. Defaults to "Increase". */
  incrementLabel?: string;
}

/**
 * A number, typed or stepped by the minus and plus buttons of the field. The
 * text is free while it is typed; on blur and on Enter it is read and clamped
 * between `min` and `max`, and a text that is no number gives the last value
 * back.
 */
export function InputNumber({
  value: controlledValue,
  defaultValue,
  onValueChange,
  locale,
  min,
  max,
  step = 1,
  decrementLabel = "Decrease",
  incrementLabel = "Increase",
  disabled = false,
  style,
  onBlur,
  onKeyPress,
  onSubmitEditing,
  ...props
}: InputNumberProps): ReactNode {
  const [value, setValue] = useControllableNullable({
    value: controlledValue,
    defaultValue,
    onValueChange,
    isValid: isNumber,
  });
  const decimalSeparator = useMemo(
    () => readDecimalSeparator(locale),
    [locale],
  );
  const [storedDraft, setStoredDraft] = useState<Draft | null>(null);
  const draft = storedDraft?.value === value ? storedDraft : null;
  // Dropped for good, or the text would come back with the value it was typed
  // over.
  if (storedDraft !== null && draft === null) setStoredDraft(null);

  // What the field stands for as typed, which the steps start from: a press on
  // a button does not blur the field.
  const typedValue = ((): number | null => {
    if (draft === null) return value;
    if (draft.text.trim() === "") return null;
    return parseNumber(draft.text) ?? value;
  })();

  const applyValue = (next: number | null): void => {
    setStoredDraft(null);
    setValue(next);
  };

  const commitText = (): void => {
    if (draft === null) return;
    if (typedValue === null) {
      applyValue(null);
    } else if (parseNumber(draft.text) === null) {
      setStoredDraft(null);
    } else {
      applyValue(clampNumber(typedValue, { min, max }));
    }
  };

  const stepBy = (count: number): void => {
    applyValue(stepNumber({ value: typedValue, step, count, min, max }));
  };

  const handleKey = (key: string): boolean => {
    switch (key) {
      case "ArrowUp":
        stepBy(1);
        return true;
      case "ArrowDown":
        stepBy(-1);
        return true;
      case "PageUp":
        stepBy(10);
        return true;
      case "PageDown":
        stepBy(-10);
        return true;
      case "Home":
        if (min === undefined) return false;
        applyValue(min);
        return true;
      case "End":
        if (max === undefined) return false;
        applyValue(max);
        return true;
      default:
        return false;
    }
  };

  // Web only: on native the role would take the place of the text field's own,
  // and the buttons already are its adjustable part.
  const spinButtonProps =
    Platform.OS === "web"
      ? ({
          role: "spinbutton",
          "aria-valuemin": min,
          "aria-valuemax": max,
          "aria-valuenow": typedValue ?? undefined,
        } as const)
      : undefined;

  return (
    <InputText
      autoComplete="off"
      autoCorrect={false}
      {...getKeyboardProps({ min, step })}
      {...spinButtonProps}
      {...props}
      disabled={disabled}
      style={[inputStyle, style]}
      value={
        draft?.text ??
        (value === null ? "" : formatNumber(value, decimalSeparator))
      }
      startSlot={
        <InputNumberStepButton
          icon={<MinusRegularIcon />}
          aria-label={decrementLabel}
          disabled={
            disabled ||
            (min !== undefined && typedValue !== null && typedValue <= min)
          }
          onPress={() => {
            stepBy(-1);
          }}
        />
      }
      endSlot={
        <InputNumberStepButton
          icon={<PlusRegularIcon />}
          aria-label={incrementLabel}
          disabled={
            disabled ||
            (max !== undefined && typedValue !== null && typedValue >= max)
          }
          onPress={() => {
            stepBy(1);
          }}
        />
      }
      onChangeText={(text) => {
        setStoredDraft({ text, value });
      }}
      onBlur={(event) => {
        commitText();
        onBlur?.(event);
      }}
      onSubmitEditing={(event) => {
        commitText();
        onSubmitEditing?.(event);
      }}
      onKeyPress={(event) => {
        onKeyPress?.(event);
        if (event.isDefaultPrevented()) return;
        const { key, altKey, ctrlKey, metaKey, shiftKey } =
          event.nativeEvent as typeof event.nativeEvent &
            Partial<KeyboardEvent>;
        if (altKey || ctrlKey || metaKey || shiftKey) return;
        if (handleKey(key)) event.preventDefault();
      }}
    />
  );
}
