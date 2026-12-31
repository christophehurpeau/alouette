import { PlusRegularIcon } from "alouette-icons/phosphor-icons/Plus";
import {
  type ComponentRef,
  type MouseEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import {
  Platform,
  type TextInputProps as RNTextInputProps,
  type View as RNView,
} from "react-native";
import { useDensity } from "../../core/DensityContext";
import { tv } from "../../core/tv";
import { useControllableValues } from "../../core/useControllableValues";
import { IconButton } from "../actions/IconButton";
import { swallowNextEscapeKeyUp } from "../containers/swallowNextEscapeKeyUp";
import { Tag } from "../data/Tag";
import { TagGroup } from "../data/TagGroup";
import { FormItemError } from "../forms/FormItemError";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { InputTagsAddButton } from "./InputTagsAddButton";
import { InputText, type InputTextProps } from "./InputText";
import {
  type CommittedTags,
  type TagRejection,
  addsSeparator,
  commitTags,
} from "./inputTagsDraft";
import { type TagsInputElement, useTagsPaste } from "./useTagsPaste";

// A tag is as high as its tap target, 6px over and under its chip (4px compact).
// `item` overlaps the targets of two lines by that much and no more, so the
// chips read as one set and none is covered by the target of the next line.
// `row` gives the overlap back at both ends.
const inputTagsVariants = tv({
  slots: {
    row: "gap-x-xxs",
    group: "",
    item: "",
    inlineItem: "min-h-control-md justify-center",
    input: "",
    count: "px-m pt-xxs web:outline-none",
  },
  variants: {
    variant: {
      field: {},
      inline: {
        row: "flex-row flex-wrap items-center",
        // The tags wrap in the row, with the button or the input after them.
        group: "contents",
        input: "min-h-control-chip w-[200px] max-w-full pl-sm pr-sm",
      },
    },
    compact: {
      true: { row: "py-[2px]", item: "-my-[2px]", inlineItem: "-my-[2px]" },
      false: { row: "py-[3px]", item: "-my-[3px]", inlineItem: "-my-[3px]" },
    },
    // The disabled look on a read-only input, which keeps the focus. With a slot
    // `className` is on the frame around it. Native disables it instead.
    full: {
      true: {
        input: [
          "web:[&_input]:bg-disabled-interactive-muted web:[&_input]:border-interactive-outlined-disabled",
          "web:hover:[&_input]:border-interactive-outlined-disabled",
        ].join(" "),
      },
      false: {},
    },
  },
  compoundVariants: [{ variant: "field", class: { group: "gap-x-xxs" } }],
});

export interface InputTagsHandle {
  /** On an `inline` one, opens its input. */
  focus: () => void;
}

export interface InputTagsProps extends Pick<
  RNTextInputProps,
  "autoCapitalize" | "autoComplete" | "autoCorrect" | "inputMode" | "testID"
> {
  /**
   * `field` (the default) is an `InputText` with the tags under it. `inline`
   * is the tags alone, followed by a button that opens a small input: for short
   * values which are read more than edited, as the labels of an item.
   */
  variant?: "field" | "inline";
  /** Controlled values. */
  values?: readonly string[];
  /** Initial values for uncontrolled usage. */
  defaultValues?: readonly string[];
  onValuesChange?: (values: string[]) => void;
  placeholder?: string;
  /** The field takes no more text once it holds that many values. */
  maxValues?: number;
  /**
   * The error of a value typed or pasted that cannot be added to the `values`,
   * `undefined` when it can. A refused one stays in the input, over its error,
   * until it is edited. The values passed in are not checked.
   */
  validate?: (value: string, values: readonly string[]) => string | undefined;
  /** Accepts a value the field already holds. */
  allowDuplicates?: boolean;
  /** Defaults to "Add". */
  addLabel?: string;
  /**
   * Accessible name of a value's remove button. Defaults to
   * `Remove ${value}`.
   */
  removeLabel?: (value: string) => string;
  /** Shown once `maxValues` is reached. Defaults to "3 of 3". */
  countLabel?: (count: number, maxValues: number) => string;
  /** The error of a value already there. */
  duplicateError?: (value: string) => string;
  /** The error of a value over `maxValues`. */
  maxValuesError?: (maxValues: number) => string;
  disabled?: boolean;
  /**
   * The field is in error, as on `InputText`. From `FormItem`'s render params,
   * next to `describedBy`.
   */
  invalid?: boolean;
  /** Called when the input is left. */
  onBlur?: () => void;
  className?: string;
  /** Forces a state's look on the input or the add button, for a story. */
  forceStyle?: "focus" | "hover" | "press";
  ref?: Ref<InputTagsHandle>;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** Web only in effect, like on `InputText`. */
  "aria-describedby"?: string;
  "aria-required"?: boolean;
}

// The input would lose the focus to the button, and commit its text, before the
// press. Untyped by react-native; react-native-web forwards it.
const keepInputFocusProps = {
  onMouseDown: (event: MouseEvent<HTMLElement>): void => {
    event.preventDefault();
  },
};

function rejectionError(
  rejection: TagRejection,
  {
    duplicateError,
    maxValuesError,
  }: Required<Pick<InputTagsProps, "duplicateError" | "maxValuesError">>,
): string {
  if (rejection.reason === "duplicate") return duplicateError(rejection.value);
  if (rejection.reason === "full") return maxValuesError(rejection.maxValues);
  return rejection.error;
}

/**
 * Several free texts, each a removable tag: keywords, recipients, labels.
 * Enter, a comma or leaving the input adds what is typed, and a pasted list
 * adds each of its values. To pick among known options, use
 * `FilterableSelect` with `multiple`.
 */
export function InputTags({
  variant = "field",
  values: controlledValues,
  defaultValues,
  onValuesChange,
  placeholder,
  maxValues,
  validate,
  allowDuplicates = false,
  addLabel = "Add",
  removeLabel,
  countLabel = (count, max) => `${count} of ${max}`,
  duplicateError = (value) => `${value} is already in the list.`,
  maxValuesError = (max) => `The list is limited to ${max}.`,
  disabled = false,
  invalid = false,
  onBlur,
  className,
  forceStyle,
  ref,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  ...textInputProps
}: InputTagsProps): ReactNode {
  const [values, , setValues] = useControllableValues({
    values: controlledValues,
    defaultValues,
    onValuesChange,
  });
  const [draft, setDraft] = useState("");
  const [rejection, setRejection] = useState<TagRejection | null>(null);
  const [focused, setFocused] = useState(false);
  // `inline` only: whether the input is in place of the button.
  const [editing, setEditing] = useState(false);
  const [input, setInput] = useState<TagsInputElement | null>(null);
  const addButtonRef = useRef<ComponentRef<typeof RNView>>(null);
  const countRef = useRef<ComponentRef<typeof RNView>>(null);
  const refocusRef = useRef(false);
  const rejectionId = useId();

  const inline = variant === "inline";
  const empty = values.length === 0;
  // A text refused for the room stays editable.
  const full =
    maxValues !== undefined && values.length >= maxValues && draft === "";
  const showsInput = !inline || (editing && !full && !disabled);

  useImperativeHandle(
    ref,
    () => ({
      focus: () => {
        if (input) input.focus();
        else setEditing(true);
      },
    }),
    [input],
  );

  // What held the focus is gone: the input closed, or the last tag removed.
  // `TagGroup` moves it between the tags.
  useEffect(() => {
    if (!refocusRef.current || Platform.OS !== "web") return;
    refocusRef.current = false;
    if (document.activeElement !== document.body) return;
    // `input` is still the one that closed until its ref is cleared.
    const next = showsInput
      ? input
      : (addButtonRef.current ?? countRef.current);
    next?.focus();
  }, [empty, showsInput, input]);

  const commit = (text: string): CommittedTags => {
    const committed = commitTags({
      text,
      values,
      maxValues,
      allowDuplicates,
      validate,
    });
    setDraft(committed.rejectedText);
    setRejection(committed.rejection);
    if (committed.values.length > values.length) setValues(committed.values);
    return committed;
  };

  // The focus was in it: it goes to what takes its place.
  const closeInput = (): void => {
    refocusRef.current = true;
    setFocused(false);
    setEditing(false);
  };

  const commitAndStay = (text: string): void => {
    const committed = commit(text);
    // The input gives way to the count with the last value there is room for.
    if (
      inline &&
      committed.rejection === null &&
      maxValues !== undefined &&
      committed.values.length >= maxValues
    ) {
      closeInput();
    }
  };

  useTagsPaste(input, commitAndStay);

  const error = rejection
    ? rejectionError(rejection, { duplicateError, maxValuesError })
    : null;
  const describedBy =
    [ariaDescribedby, error === null ? undefined : rejectionId]
      .filter((id) => id !== undefined)
      .join(" ") || undefined;
  const count = full ? countLabel(values.length, maxValues) : undefined;
  const styles = inputTagsVariants({
    variant,
    compact: useDensity() === "compact",
    full,
  });
  const labelProps = {
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
  };

  const inputProps: InputTextProps = {
    autoComplete: "off",
    ...textInputProps,
    ...labelProps,
    ref: setInput,
    "aria-describedby": describedBy,
    invalid: invalid || error !== null,
    disabled: disabled || (full && Platform.OS !== "web"),
    readOnly: full,
    forceStyle,
    value: draft,
    placeholder: count ?? placeholder,
    className: styles.input(),
    // Enter keeps the focus for the next value: react-native-web reads the prop
    // that `submitBehavior` replaces.
    submitBehavior: "submit",
    // oxlint-disable-next-line typescript/no-deprecated -- see above
    blurOnSubmit: Platform.OS === "web" ? false : undefined,
    onChangeText: (text) => {
      if (addsSeparator(draft, text)) {
        commitAndStay(text);
        return;
      }
      setDraft(text);
      setRejection(null);
    },
    onSubmitEditing: () => {
      commitAndStay(draft);
    },
    onFocus: () => {
      setFocused(true);
    },
    onBlur: () => {
      setFocused(false);
      if (commit(draft).rejection === null) setEditing(false);
      onBlur?.();
    },
  };

  const tags = (
    <View
      // Says what was added while the user types, and only then: not the values
      // a form loads.
      aria-live={focused ? "polite" : "off"}
      className={inline ? "contents" : undefined}
    >
      {empty ? null : (
        <TagGroup {...labelProps} className={styles.group()}>
          {values.map((value, index) => (
            <Tag
              // With `allowDuplicates` the value alone is not unique, and a key
              // moving to its twin would take the focus along.
              // oxlint-disable-next-line react/no-array-index-key -- see above
              key={`${index}:${value}`}
              // A value is not in error because the field is.
              accent="neutral"
              label={value}
              disabled={disabled}
              removeLabel={removeLabel}
              className={styles.item()}
              onRemove={() => {
                refocusRef.current = values.length === 1;
                // It may have been refused for the value that goes, or for the
                // room.
                setRejection(null);
                setValues(values.filter((_, current) => current !== index));
              }}
            />
          ))}
        </TagGroup>
      )}
    </View>
  );
  const errorMessage = <FormItemError error={error} errorId={rejectionId} />;

  if (!inline) {
    return (
      <View className={className}>
        <InputText
          {...inputProps}
          endSlot={
            // `null` and not `undefined`: without its slot the input would be
            // remounted, and lose the focus.
            full ? null : (
              <View {...keepInputFocusProps}>
                <IconButton
                  variant="soft"
                  size="sm"
                  // The keyboard has Enter.
                  tabIndex={-1}
                  icon={<PlusRegularIcon />}
                  aria-label={addLabel}
                  disabled={disabled || draft.trim() === ""}
                  onPress={() => {
                    commit(draft);
                    input?.focus();
                  }}
                />
              </View>
            )
          }
        />
        {errorMessage}
        <View className={empty ? undefined : styles.row()}>{tags}</View>
      </View>
    );
  }

  return (
    <View role="group" {...labelProps} className={className}>
      <View className={styles.row()}>
        {tags}
        {showsInput ? (
          <View className={styles.inlineItem({ className: "max-w-full" })}>
            <InputText
              {...inputProps}
              // Opened by a press, to type in it.
              // oxlint-disable-next-line jsx-a11y/no-autofocus -- see above
              autoFocus
              onKeyPress={(event) => {
                if (event.nativeEvent.key !== "Escape") return;
                event.preventDefault();
                // This Escape is spent: a dialog around the field stays open.
                swallowNextEscapeKeyUp();
                setDraft("");
                setRejection(null);
                closeInput();
              }}
            />
          </View>
        ) : null}
        {showsInput || full ? null : (
          <View className={styles.inlineItem()}>
            <InputTagsAddButton
              ref={addButtonRef}
              label={addLabel}
              disabled={disabled}
              forceStyle={forceStyle}
              aria-describedby={describedBy}
              onPress={() => {
                setEditing(true);
              }}
            />
          </View>
        )}
      </View>
      {count === undefined ? null : (
        // Focused once the input has given way to it.
        <View ref={countRef} tabIndex={-1} className={styles.count()}>
          <Text className="text-xs text-muted">{count}</Text>
        </View>
      )}
      {errorMessage}
    </View>
  );
}
