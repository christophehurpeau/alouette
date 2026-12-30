import { MagnifyingGlassRegularIcon } from "alouette-icons/phosphor-icons/MagnifyingGlass";
import { XRegularIcon } from "alouette-icons/phosphor-icons/X";
import {
  type ComponentRef,
  type ReactNode,
  useImperativeHandle,
  useRef,
} from "react";
import { Platform, type TextInput as RNTextInput } from "react-native";
import { controlHeightsPx } from "../../controlSizes";
import { useDensity } from "../../core/DensityContext";
import { twMerge } from "../../core/twMerge";
import { useControllableValue } from "../../core/useControllableValue";
import { ActionStateSlot } from "../actions/ButtonStateOverlay";
import { IconButton } from "../actions/IconButton";
import { swallowNextEscapeKeyUp } from "../containers/swallowNextEscapeKeyUp";
import { Icon } from "../primitives/Icon";
import { View } from "../primitives/View";
import { InputText, type InputTextProps } from "./InputText";

interface InputSearchBaseProps extends Omit<
  InputTextProps,
  | "aria-busy"
  | "aria-label"
  | "aria-labelledby"
  | "blurOnSubmit"
  | "clearButtonMode"
  | "defaultValue"
  | "endSlot"
  | "enterKeyHint"
  | "inputMode"
  | "keyboardType"
  | "mode"
  | "multiline"
  | "onChangeText"
  | "onSubmitEditing"
  | "returnKeyType"
  | "role"
  | "secureTextEntry"
  | "startSlot"
  | "submitBehavior"
  | "value"
> {
  /** Controlled query. */
  value?: string;
  /** Initial query, for uncontrolled usage. */
  defaultValue?: string;
  /** Called as the query is typed, and with `""` when it is cleared. */
  onValueChange?: (value: string) => void;
  /**
   * Called with the query, which may be empty, on Enter or on the keyboard's
   * search key. The field keeps the focus on web; native folds its keyboard.
   */
  onSubmit?: (query: string) => void;
  /**
   * Results are on their way: a spinner takes the place of the magnifier and
   * the field is `aria-busy`. The query can still be edited.
   */
  pending?: boolean;
  /**
   * The order of magnitude, in ms, `pending` is expected to last on a fast
   * network, which paces the spinner's fill. Defaults to 100, as on `Button`.
   */
  expectedDurationMs?: number;
  /** Accessible name of the clear button. Defaults to "Clear". */
  clearLabel?: string;
}

export interface InputSearchLabelProps extends InputSearchBaseProps {
  "aria-label": string;
  "aria-labelledby"?: never;
}

export interface InputSearchLabelledbyProps extends InputSearchBaseProps {
  "aria-label"?: never;
  "aria-labelledby": string;
}

// A search field rarely has a visible label, and its placeholder is not a name.
export type InputSearchProps =
  | InputSearchLabelledbyProps
  | InputSearchLabelProps;

// While an input method composes, Escape is its own, to drop the composition.
// Safari ends it before the key, which only its 229 key code then tells apart.
function isEscapeKey(nativeEvent: object): boolean {
  // oxlint-disable-next-line typescript/no-deprecated -- no other signal in Safari
  const { key, isComposing, keyCode } = nativeEvent as KeyboardEvent;
  return key === "Escape" && !isComposing && keyCode !== 229;
}

/**
 * An `InputText` for a query: a magnifier that turns into a spinner while
 * `pending`, and a button clearing the query once there is one, as Escape does
 * on web.
 */
export function InputSearch({
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  onSubmit,
  pending = false,
  expectedDurationMs,
  clearLabel = "Clear",
  className,
  disabled,
  readOnly,
  onKeyPress,
  ref,
  ...props
}: InputSearchProps): ReactNode {
  const inputRef = useRef<ComponentRef<typeof RNTextInput>>(null);
  // oxlint-disable-next-line typescript/no-non-null-assertion -- the input is always rendered, and attached before the handle
  useImperativeHandle(ref, () => inputRef.current!, []);
  const [query = "", setQuery] = useControllableValue({
    value: controlledValue,
    defaultValue,
    onValueChange,
  });
  const { md, sm } = controlHeightsPx[useDensity()];
  const canClear = query !== "" && !disabled && !readOnly;

  return (
    <InputText
      ref={inputRef}
      // Not `mode="search"`: react-native-web renders it as `type="search"`,
      // to which browsers add a clear button of their own.
      role="searchbox"
      returnKeyType="search"
      autoCapitalize="none"
      autoComplete="off"
      autoCorrect={false}
      // `className` is on the frame around the input, which the ellipsis has to
      // reach. Native cuts its text with one already.
      className={twMerge("web:[&_input]:text-ellipsis", className)}
      aria-busy={pending}
      disabled={disabled}
      readOnly={readOnly}
      value={query}
      startSlot={
        <ActionStateSlot
          state={pending ? "loading" : undefined}
          expectedDurationMs={expectedDurationMs}
          className="size-[20px]"
          terminalIconSize={20}
        >
          <Icon
            icon={<MagnifyingGlassRegularIcon />}
            size={20}
            className={disabled ? "text-form-disabled-text" : "text-muted"}
          />
        </ActionStateSlot>
      }
      endSlot={
        canClear ? (
          // The disc is a `sm` button, inside the border; its tap target is the
          // whole slot, as tall as the field: `hitSlop` on native, which
          // react-native-web ignores, and a pseudo-element on web.
          <View
            pointerEvents={Platform.OS === "web" ? undefined : "box-none"}
            className="size-control-md flex-center animate-fade-in"
          >
            <IconButton
              variant="soft"
              size="sm"
              icon={<XRegularIcon />}
              aria-label={clearLabel}
              hitSlop={(md - sm) / 2}
              className="web:overflow-visible web:before:absolute web:before:inset-[calc((var(--spacing-control-sm)-var(--spacing-control-md))/2)]"
              onPress={() => {
                // Before the button goes away with the query, and the focus
                // with it.
                inputRef.current?.focus();
                setQuery("");
              }}
            />
          </View>
        ) : undefined
      }
      // react-native-web knows nothing of `submitBehavior`.
      // oxlint-disable-next-line typescript/no-deprecated
      blurOnSubmit={Platform.OS === "web" ? false : undefined}
      onChangeText={setQuery}
      onSubmitEditing={
        onSubmit
          ? () => {
              onSubmit(query);
            }
          : undefined
      }
      // react-native-web calls `onKeyPress` on keydown, and never an
      // `onKeyDown`.
      onKeyPress={(event) => {
        onKeyPress?.(event);
        if (!canClear || !isEscapeKey(event.nativeEvent)) return;
        event.preventDefault();
        // This Escape is spent: a dialog around the field stays open. With no
        // query to clear, the key is left to it.
        swallowNextEscapeKeyUp();
        setQuery("");
      }}
      {...props}
    />
  );
}
