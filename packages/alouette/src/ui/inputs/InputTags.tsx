import {
  type ComponentRef,
  type ReactNode,
  type Ref,
  useCallback,
  useRef,
  useState,
} from "react";
import {
  Platform,
  TextInput as RNTextInput,
  type TextInputProps as RNTextInputProps,
} from "react-native";
import type { TextInputProps as WebTextInputProps } from "react-native-web";
import { reportListGesture } from "../../core/listGesture";
import { tv } from "../../core/tv";
import { useColorVariable } from "../../core/useColorToken";
import { useControllableValues } from "../../core/useControllableValues";
import { StableAccentScope } from "../containers/StableAccentScope";
import { View } from "../primitives/View";
import { InputTag } from "./InputTag";
import { InputTagsFrame } from "./InputTagsFrame";
import { addsSeparator, commitTags } from "./inputTagsDraft";
import { useInputTagsKeyboard } from "./useInputTagsKeyboard";

// The frame is the field, with the border and the states of an `InputText`:
// the tags and the input flow in it as one wrapping row. `focused` comes from
// JS, native having no `focus-within`, and web's would also light the field for
// a remove button, which has its own ring. Its radius is half a control, the pill
// of a one-line `InputText`: `rounded-md` would open up as the field grows, and
// cut into the corner of the first tag.
const inputTagsVariants = tv({
  slots: {
    frame: [
      "relative flex-row flex-wrap items-center gap-x-xs min-h-control-md rounded-[22px] border px-xs",
      "transition-[border-color,background-color,outline-color] duration-fast ease-standard",
      "outline-interactive-outlined-pressable", // to have proper outline color transition
    ].join(" "),
    // No box of its own: the tags wrap in the frame, with the input.
    list: "contents",
    // As in `InputText`, a single line is centered without a line-height. The
    // margins are the borders of the frame, as on the tags.
    input: [
      "font-body text-sharp text-base-size-only android:align-middle",
      "bg-transparent min-h-control-md -my-px py-0 pr-xs",
      "outline-solid outline-0",
      "placeholder:text-form-placeholder",
    ].join(" "),
  },
  variants: {
    state: {
      rest: {
        frame: [
          "bg-highlight border-interactive-outlined-pressable web:cursor-text",
          "hover:border-interactive-outlined-hover",
          "active:border-interactive-outlined-active",
        ].join(" "),
      },
      hover: { frame: "bg-highlight border-interactive-outlined-hover" },
      focus: {
        frame:
          "bg-highlight border-interactive-outlined-focus outline-1 outline-interactive-outlined-focus outline-offset-0 web:cursor-text",
      },
      press: { frame: "bg-highlight border-interactive-outlined-active" },
      disabled: {
        frame:
          "bg-disabled-interactive-muted border-interactive-outlined-disabled web:cursor-not-allowed",
        input: "text-form-disabled-text web:cursor-not-allowed",
      },
    },
    room: {
      // The frame's padding and its own: the text of an `InputText`.
      placeholder: { input: "pl-xs min-w-[120px] flex-1" },
      // On the line of the last tag as long as the caret fits, or a field at
      // rest would end with an empty line.
      caret: { input: "pl-sm min-w-[32px] flex-1" },
      text: { input: "pl-sm min-w-[120px] flex-1" },
      // There is nothing to type in it: it keeps the focus and its name.
      none: { input: "absolute right-0 bottom-0 w-px opacity-0" },
    },
  },
});

interface InputRoomParams {
  empty: boolean;
  locked: boolean;
  draft: string;
}

function inputRoom({
  empty,
  locked,
  draft,
}: InputRoomParams): "caret" | "none" | "placeholder" | "text" {
  if (empty) return "placeholder";
  if (locked) return "none";
  return draft === "" ? "caret" : "text";
}

export interface InputTagsProps extends Pick<
  RNTextInputProps,
  | "autoCapitalize"
  | "autoComplete"
  | "autoCorrect"
  | "autoFocus"
  | "inputMode"
  | "onBlur"
  | "testID"
> {
  /** Controlled values. */
  values?: readonly string[];
  /** Initial values for uncontrolled usage. */
  defaultValues?: readonly string[];
  onValuesChange?: (values: string[]) => void;
  /** Shown while there is no value. */
  placeholder?: string;
  /** The field takes no more text once it holds that many values. */
  maxValues?: number;
  /**
   * Whether a value typed or pasted can be added to the `values`. A rejected
   * one stays in the input, the field showing itself invalid until it is
   * edited. The values passed in are not checked.
   */
  validate?: (value: string, values: readonly string[]) => boolean;
  /** Accepts a value the field already holds. */
  allowDuplicates?: boolean;
  /**
   * Accessible name of a value's remove button. Defaults to
   * `Remove ${value}`.
   */
  removeLabel?: (value: string) => string;
  disabled?: boolean;
  /**
   * The field is in error, as on `InputText`. From `FormItem`'s render params,
   * next to `describedBy`.
   */
  invalid?: boolean;
  /** On the field the parent lays out; the values and the input are in it. */
  className?: string;
  /** Forces a state's look, for a story. */
  forceStyle?: "focus" | "hover" | "press";
  ref?: Ref<ComponentRef<typeof RNTextInput>>;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** Web only in effect, like on `InputText`. */
  "aria-describedby"?: string;
  "aria-required"?: boolean;
}

/**
 * A field holding several free texts as chips: keywords, recipients, labels.
 * Enter, a comma or leaving the field adds what is typed, and a pasted list
 * adds each of its values. To pick among known options, use
 * `FilterableSelect` with `multiple`.
 */
export function InputTags({
  values: controlledValues,
  defaultValues,
  onValuesChange,
  placeholder,
  maxValues,
  validate,
  allowDuplicates = false,
  removeLabel = (value) => `Remove ${value}`,
  disabled = false,
  invalid = false,
  className,
  forceStyle,
  ref,
  onBlur,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  ...textInputProps
}: InputTagsProps): ReactNode {
  const placeholderColor =
    Platform.OS === "web"
      ? undefined
      : // oxlint-disable-next-line react/rules-of-hooks -- native only, web is set via css.
        useColorVariable("--color-form-placeholder");
  const [values, , setValues] = useControllableValues({
    values: controlledValues,
    defaultValues,
    onValuesChange,
  });
  const [draft, setDraft] = useState("");
  const [rejected, setRejected] = useState(false);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<ComponentRef<typeof RNTextInput> | null>(null);
  const setInputRef = useCallback(
    (node: ComponentRef<typeof RNTextInput> | null) => {
      inputRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  const commit = (text: string): void => {
    const committed = commitTags({
      text,
      values,
      maxValues,
      allowDuplicates,
      validate,
    });
    setDraft(committed.rejectedText);
    setRejected(committed.rejectedText !== "");
    if (committed.values.length > values.length) setValues(committed.values);
  };

  const remove = (index: number): void => {
    // It may have been refused for the value that goes, or for the room.
    setRejected(false);
    setValues(values.filter((_, current) => current !== index));
  };

  const { listProps, inputProps, removeTag } = useInputTagsKeyboard({
    inputRef,
    draft,
    values,
    onRemove: remove,
    onPasteLines: commit,
  });

  const empty = values.length === 0;
  const full = maxValues !== undefined && values.length >= maxValues;
  // A text refused for the room stays editable.
  const locked = disabled || (full && draft === "");
  const isInvalid = invalid || rejected;
  const styles = inputTagsVariants({
    state: disabled ? "disabled" : (forceStyle ?? (focused ? "focus" : "rest")),
    room: inputRoom({ empty, locked, draft }),
  });
  const labelProps = {
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
  };
  // Untyped by react-native, rendered by react-native-web.
  const ariaInvalidProps = { "aria-invalid": isInvalid };
  // Enter keeps the focus for the next value: react-native-web reads the prop
  // that `submitBehavior` replaces.
  const webProps: Pick<WebTextInputProps, "blurOnSubmit" | "disabled"> = {
    blurOnSubmit: false,
    disabled,
  };
  const occurrences = new Map<string, number>();

  // Stable: `invalid` toggles while the field is being edited, and a plain
  // AccentScope would remount the input (and drop its focus) with it.
  return (
    <StableAccentScope accent={isInvalid ? "danger" : undefined}>
      <InputTagsFrame
        disabled={disabled}
        className={styles.frame({ className })}
        onFramePress={() => {
          inputRef.current?.focus();
        }}
      >
        <View
          {...listProps}
          {...(empty ? undefined : { role: "list", ...labelProps })}
          // Says what was added while the user types, and only then: not the
          // values a form loads.
          aria-live={focused ? "polite" : "off"}
          className={styles.list()}
        >
          {values.map((value, index) => {
            // `allowDuplicates`: the same text may be there several times.
            const occurrence = occurrences.get(value) ?? 0;
            occurrences.set(value, occurrence + 1);
            return (
              <InputTag
                key={`${occurrence}:${value}`}
                label={value}
                disabled={disabled}
                removeLabel={removeLabel}
                onRemove={() => {
                  removeTag(index);
                }}
              />
            );
          })}
        </View>
        <RNTextInput
          ref={setInputRef}
          autoComplete="off"
          {...textInputProps}
          {...labelProps}
          {...ariaInvalidProps}
          {...webProps}
          {...inputProps}
          aria-disabled={disabled}
          editable={!locked}
          value={draft}
          placeholder={empty ? placeholder : undefined}
          placeholderTextColor={placeholderColor}
          submitBehavior="submit"
          className={styles.input()}
          onChangeText={(text) => {
            reportListGesture();
            if (addsSeparator(draft, text)) {
              commit(text);
              return;
            }
            setDraft(text);
            setRejected(false);
          }}
          onSubmitEditing={() => {
            commit(draft);
          }}
          onFocus={() => {
            setFocused(true);
          }}
          onBlur={(event) => {
            setFocused(false);
            commit(draft);
            onBlur?.(event);
          }}
        />
      </InputTagsFrame>
    </StableAccentScope>
  );
}
