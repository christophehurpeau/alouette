import { type ReactNode, useMemo } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { tv } from "../../core/tv";
import { useControllableValue } from "../../core/useControllableValue";
import { useControllableValues } from "../../core/useControllableValues";
import { AccentScope } from "../containers/AccentScope";
import { StableAccentScope } from "../containers/StableAccentScope";
import { ScrollView } from "../primitives/ScrollView";
import type { TextTruncation } from "../primitives/TruncatedText";
import { View, type ViewProps } from "../primitives/View";
import { ListboxOption } from "./ListboxOption";
import { ListboxSections } from "./ListboxSections";
import type { SelectItem, SelectOption } from "./Select.shared";
import { toggleAllListboxValues } from "./listboxNavigation";
import { listboxSectionsOptions, toListboxSections } from "./selectItems";
import { useListboxCursor } from "./useListboxCursor";

// A field, not a panel: it stays in the flow and holds a value, so it takes the
// border of `InputText` (hover, focus and danger included) rather than the
// shadow of `surface-popover`, whose geometry it keeps: rows in `rounded-xs`,
// concentric with `rounded-sm` across `p-xs`. The list holds the focus, so its
// `focus:` is the field's.
const listboxVariants = tv({
  base: "overflow-hidden rounded-sm border p-xs",
  variants: {
    disabled: {
      true: "bg-disabled-interactive-muted border-interactive-outlined-disabled",
      false: [
        "bg-highlight border-interactive-outlined-pressable",
        "outline-interactive-outlined-pressable",
        "transition-[border-color,outline-color] duration-fast ease-standard",
        "web:hover:border-interactive-outlined-hover",
        "web:focus:border-interactive-outlined-focus",
        "web:focus:outline-1 web:focus:outline-interactive-outlined-focus web:focus:outline-offset-0",
      ].join(" "),
    },
  },
});

// `listbox` is missing from react-native's `Role`; native ignores it.
const listboxRole = "listbox" as string as ViewProps["role"];

interface ListboxBaseProps<TOption extends SelectOption> {
  /**
   * Options, and groups of options under a header, as `Select` takes them. An
   * option may carry more than a `SelectOption`: `renderOption` receives it
   * whole.
   */
  options: SelectItem<TOption>[];
  /**
   * Draws an option in place of its label (an avatar beside a name), as
   * children of a horizontal row. The label stays the option's accessible name.
   */
  renderOption?: (option: TOption) => ReactNode;
  /**
   * Where a label too long for its line is cut: at its `end` (the default),
   * `middle` or `start`. `none` wraps it over as many lines as it needs.
   */
  labelTruncation?: TextTruncation;
  disabled?: boolean;
  /**
   * The field is in error: its border takes the danger accent over `accent`
   * and it is `aria-invalid`. From `FormItem`'s render params, next to
   * `describedBy`.
   */
  invalid?: boolean;
  accent?: AccentOrNeutral;
  /**
   * On the frame. The list is as tall as its options until a height
   * (`max-h-[240px]`, `flex-1`) makes them scroll in it.
   */
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** Web only in effect, like on `InputText`. */
  "aria-describedby"?: string;
  "aria-required"?: boolean;
  testID?: string;
}

/** One value. */
export interface ListboxProps<
  TOption extends SelectOption = SelectOption,
> extends ListboxBaseProps<TOption> {
  multiple?: false;
  /** Controlled selected value. */
  value?: string;
  /** Initial value for uncontrolled usage. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

/** Several values: a press checks or unchecks an option. */
export interface MultipleListboxProps<
  TOption extends SelectOption = SelectOption,
> extends ListboxBaseProps<TOption> {
  multiple: true;
  /** Controlled selected values. */
  values?: readonly string[];
  /** Initial selected values for uncontrolled usage. */
  defaultValues?: readonly string[];
  onValuesChange?: (values: string[]) => void;
}

interface ListboxFieldProps<
  TOption extends SelectOption,
> extends ListboxBaseProps<TOption> {
  multiple: boolean;
  selectedValues: readonly string[];
  onPick: (value: string) => void;
  onValuesChange?: (values: string[]) => void;
}

function ListboxField<TOption extends SelectOption>({
  options,
  multiple,
  selectedValues,
  onPick,
  onValuesChange,
  renderOption,
  labelTruncation,
  disabled = false,
  invalid = false,
  accent,
  className,
  testID,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  "aria-required": ariaRequired,
}: ListboxFieldProps<TOption>): ReactNode {
  const sections = useMemo(() => toListboxSections(options), [options]);
  const allOptions = useMemo(
    () => listboxSectionsOptions(sections),
    [sections],
  );
  const { listRef, listProps, scrollerProps, getOptionProps } =
    useListboxCursor({
      options: allOptions,
      selectedValues,
      multiple,
      disabled,
      onPick,
      onToggleAll: () => {
        onValuesChange?.(toggleAllListboxValues(allOptions, selectedValues));
      },
    });

  // Untyped by react-native, which ignores them; react-native-web forwards
  // them.
  const webAriaProps = {
    "aria-multiselectable": multiple ? true : undefined,
    "aria-invalid": invalid,
    "aria-describedby": ariaDescribedby,
    "aria-required": ariaRequired,
  };

  // Stable: `invalid` toggles while the form is edited, and a plain
  // AccentScope would remount the list (and drop its focus) with it.
  return (
    <StableAccentScope accent={invalid ? "danger" : accent}>
      <View
        ref={listRef}
        role={listboxRole}
        aria-disabled={disabled}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        testID={testID}
        {...webAriaProps}
        {...listProps}
        className={listboxVariants({ disabled, className })}
      >
        {/* Neutral, like the panel of a `Select`: the accent (danger while
            invalid) is the field's, not the options'. */}
        <AccentScope accent="neutral">
          <ScrollView
            nestedScrollEnabled
            contentContainerClassName="gap-xxs"
            keyboardShouldPersistTaps="handled"
            {...scrollerProps}
          >
            <ListboxSections
              sections={sections}
              renderOption={(option, index) => (
                <ListboxOption
                  key={option.value}
                  {...getOptionProps?.(index)}
                  option={disabled ? { ...option, disabled } : option}
                  selected={selectedValues.includes(option.value)}
                  multiple={multiple}
                  labelTruncation={labelTruncation}
                  onPress={() => {
                    onPick(option.value);
                  }}
                >
                  {renderOption?.(option)}
                </ListboxOption>
              )}
            />
          </ScrollView>
        </AccentScope>
      </View>
    </StableAccentScope>
  );
}

function SingleListbox<TOption extends SelectOption>({
  value,
  defaultValue,
  onValueChange,
  multiple: _multiple,
  ...props
}: ListboxProps<TOption>): ReactNode {
  const [current, setValue] = useControllableValue({
    value,
    defaultValue,
    onValueChange,
  });
  return (
    <ListboxField
      {...props}
      multiple={false}
      selectedValues={current === undefined ? [] : [current]}
      onPick={setValue}
    />
  );
}

function MultipleListbox<TOption extends SelectOption>({
  values: controlledValues,
  defaultValues,
  onValuesChange,
  ...props
}: MultipleListboxProps<TOption>): ReactNode {
  const [values, toggle, setValues] = useControllableValues({
    values: controlledValues,
    defaultValues,
    onValuesChange,
  });
  return (
    <ListboxField
      {...props}
      selectedValues={values}
      onPick={toggle}
      onValuesChange={setValues}
    />
  );
}

/**
 * The options of a `Select` always in view, without the trigger: a long or
 * scrolling list the user picks one value from, or several with `multiple`. It
 * takes the same `options`. On web it is one Tab stop, the arrows moving a
 * cursor that Space or Enter selects from.
 */
export function Listbox<TOption extends SelectOption = SelectOption>(
  props: ListboxProps<TOption> | MultipleListboxProps<TOption>,
): ReactNode {
  return props.multiple ? (
    <MultipleListbox {...props} />
  ) : (
    <SingleListbox {...props} />
  );
}
