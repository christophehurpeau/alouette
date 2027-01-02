import {
  type ComponentRef,
  type ReactNode,
  type Ref,
  type RefObject,
  useMemo,
} from "react";
import type { TextInput as RNTextInput } from "react-native";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { useControllableValue } from "../../core/useControllableValue";
import { Box } from "../containers/Box";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import {
  type ComboboxInputProps,
  type ComboboxItemParams,
  type ComboboxItemProps,
  ComboboxListbox,
  type ComboboxListboxProps,
  type ComboboxMenuProps,
  comboboxInputChangeProps,
  noScrollIntoView,
} from "./ComboboxListbox";
import type { InputTextMode } from "./InputText";
import type { SelectOption } from "./Select.shared";
import { useCombobox } from "./useCombobox";

export type AutocompleteOption = SelectOption;

const { stateChangeTypes } = useCombobox;

export interface InputTextAutocompleteHandle {
  /** On native, where the field is typed in from a sheet, opens that sheet. */
  focus: () => void;
}

export interface InputTextAutocompleteProps {
  ref?: Ref<InputTextAutocompleteHandle>;
  /** The suggestions. The text typed is free: it does not have to match one. */
  options: AutocompleteOption[];
  /** Controlled selected value. */
  value?: string;
  /** Initial selected value, for uncontrolled usage. */
  defaultValue?: string;
  /** Called with the newly selected value, or `""` when the selection is cleared. */
  onValueChange?: (value: string) => void;
  /** Controlled input text. */
  inputValue?: string;
  /** Initial input text; defaults to the label of `defaultValue`. */
  defaultInputValue?: string;
  /** Called with the text as it is typed, and when an option fills it. */
  onInputValueChange?: (inputValue: string) => void;
  /**
   * Called with the text on Enter while no option is highlighted, or on the
   * keyboard's submit key on native. The list closes, and the selection is left
   * as it is.
   */
  onSubmit?: (inputValue: string) => void;
  /**
   * Called when the field is left: the input's blur on web, the sheet closing
   * on native, where the field is typed in from that sheet. For a form's
   * `field.onBlur`, so a validation on touch runs.
   */
  onBlur?: () => void;
  /**
   * Keeps an option in the menu for the current text. Defaults to a
   * case-insensitive substring match on the label.
   */
  filterOption?: (option: AutocompleteOption, inputValue: string) => boolean;
  /** Shown in place of the list when nothing matches. */
  emptyLabel?: string;
  /** Leading glyph of the field (a magnifying glass on a search bar). */
  icon?: SVGIconElement;
  placeholder?: string;
  disabled?: boolean;
  /** As on `InputText`: danger border and `aria-invalid` on the field. */
  invalid?: boolean;
  /**
   * Accent of the field; the list is neutral. Defaults to the inherited one.
   */
  accent?: AccentOrNeutral;
  /** The kind of value, as on `InputText`. */
  mode?: InputTextMode;
  className?: string;
  testID?: string;
  /** Accessible name, for a field no visible label names. */
  "aria-label"?: string;
  /** Id of the visible label naming the field, `FormItem`'s `labelId`. */
  "aria-labelledby"?: string;
  /**
   * Ids of the texts describing the field, `FormItem`'s `describedBy`. Untyped
   * by react-native; web only in effect.
   */
  "aria-describedby"?: string;
  /** From `FormItem`'s render params. Web only in effect. */
  "aria-required"?: boolean;
}

function optionToString(option: AutocompleteOption | null): string {
  return option ? option.label : "";
}

interface UseAutocompleteParams extends Pick<
  InputTextAutocompleteProps,
  | "aria-label"
  | "aria-labelledby"
  | "defaultInputValue"
  | "defaultValue"
  | "disabled"
  | "inputValue"
  | "onInputValueChange"
  | "onSubmit"
  | "onValueChange"
  | "options"
  | "value"
> {
  filterOption: (option: AutocompleteOption, inputValue: string) => boolean;
  onInputBlur?: () => void;
  onMenuClose?: () => void;
  /** Native has no DOM node to scroll to, and its menu scrolls itself. */
  scrollIntoView: boolean;
  /**
   * Native renders the editable input inside the overlay, so it only exists
   * while the menu is open — downshift has no ref to hold in between.
   */
  inputInPopover: boolean;
  inputRef?: RefObject<ComponentRef<typeof RNTextInput> | null>;
}

export interface UseAutocompleteResult {
  isOpen: boolean;
  visibleOptions: AutocompleteOption[];
  currentValue: string | undefined;
  currentInputValue: string;
  highlightedIndex: number;
  hasHighlightedOption: boolean;
  inputProps: ComboboxInputProps;
  menuProps: ComboboxMenuProps;
  getItemProps: (params: ComboboxItemParams) => ComboboxItemProps;
  openMenu: () => void;
  closeMenu: () => void;
  /** Unset without an `onSubmit`, which leaves the key to the platform. */
  submitInputValue: (() => void) | undefined;
}

export function useAutocomplete({
  options,
  value,
  defaultValue,
  onValueChange,
  inputValue,
  defaultInputValue,
  onInputValueChange,
  onSubmit,
  disabled,
  filterOption,
  onInputBlur,
  onMenuClose,
  scrollIntoView,
  inputInPopover,
  inputRef,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: UseAutocompleteParams): UseAutocompleteResult {
  const [currentValue, setCurrentValue] = useControllableValue({
    value,
    defaultValue,
    onValueChange,
  });
  const selectedOption =
    options.find((option) => option.value === currentValue) ?? null;

  const [currentInputValue = "", setCurrentInputValue] = useControllableValue({
    value: inputValue,
    defaultValue:
      defaultInputValue ??
      // `value` as well as `defaultValue`: a caller controlling the selection
      // without controlling the text still expects the field to start on the
      // selected label rather than empty.
      options.find((option) => option.value === (defaultValue ?? value))?.label,
    onValueChange: onInputValueChange,
  });

  const selectedLabel = selectedOption?.label;
  const visibleOptions = useMemo(() => {
    // Right after a selection the text *is* the selected label; filtering on it
    // would reopen the menu on a single-item list.
    if (currentInputValue === "" || currentInputValue === selectedLabel) {
      return options;
    }
    return options.filter((option) => filterOption(option, currentInputValue));
  }, [options, currentInputValue, selectedLabel, filterOption]);

  const {
    isOpen,
    highlightedIndex,
    getInputProps,
    getMenuProps,
    getItemProps,
    openMenu,
    closeMenu,
  } = useCombobox<AutocompleteOption>({
    items: visibleOptions,
    itemToString: optionToString,
    inputValue: currentInputValue,
    selectedItem: selectedOption,
    isItemDisabled: (option) => option.disabled === true,
    onInputValueChange: ({ type, inputValue: nextInputValue }) => {
      if (type !== stateChangeTypes.InputChange) {
        setCurrentInputValue(nextInputValue);
      }
    },
    onSelectedItemChange: ({ selectedItem }) => {
      setCurrentValue(selectedItem ? selectedItem.value : "");
    },
    onIsOpenChange: ({ isOpen: nextIsOpen }) => {
      if (!nextIsOpen) onMenuClose?.();
    },
    ...(scrollIntoView ? null : { scrollIntoView: noScrollIntoView }),
  });

  return {
    isOpen,
    visibleOptions,
    currentValue,
    currentInputValue,
    highlightedIndex,
    // Options loaded from a server can be replaced by a shorter list under the
    // cursor, which downshift leaves where it was.
    hasHighlightedOption:
      isOpen && visibleOptions[highlightedIndex] !== undefined,
    inputProps: getInputProps(
      {
        ref: inputRef as unknown as
          | RefObject<HTMLInputElement | null>
          | undefined,
        disabled,
        onBlur: onInputBlur,
        ...comboboxInputChangeProps(setCurrentInputValue),
        "aria-label": ariaLabel,
        // Overrides the id downshift points at by default: this combobox
        // renders no label element of its own, so that id would dangle.
        "aria-labelledby": ariaLabelledby,
      },
      { suppressRefError: inputInPopover && !isOpen },
    ) as unknown as ComboboxInputProps,
    menuProps: getMenuProps(
      {
        // Same override as the input: without a label element of our own,
        // downshift's default `aria-labelledby` would point at nothing. The
        // listbox is left unnamed unless the caller supplies a real label.
        "aria-labelledby": ariaLabelledby,
      },
      // The menu only exists while open — it lives in a Popover, which renders
      // nothing until then, so downshift has no ref to hold in between.
      { suppressRefError: !isOpen },
    ) as unknown as ComboboxMenuProps,
    getItemProps: (params) =>
      getItemProps(params) as unknown as ComboboxItemProps,
    openMenu,
    closeMenu,
    submitInputValue: onSubmit
      ? () => {
          closeMenu();
          onSubmit(currentInputValue);
        }
      : undefined,
  };
}

export interface AutocompleteIconProps {
  icon: SVGIconElement;
  disabled?: boolean;
}

export function AutocompleteIcon({
  icon,
  disabled,
}: AutocompleteIconProps): ReactNode {
  return (
    <Icon
      icon={icon}
      size={20}
      className={disabled ? "text-form-disabled-text" : "text-muted"}
    />
  );
}

export interface AutocompleteMenuProps extends Omit<
  ComboboxListboxProps,
  "multiple" | "renderOption" | "selectedValues" | "visibleSections"
> {
  visibleOptions: AutocompleteOption[];
  currentValue: string | undefined;
}

export function AutocompleteMenu({
  visibleOptions,
  currentValue,
  ...props
}: AutocompleteMenuProps): ReactNode {
  return (
    <Box className="surface-popover">
      <ComboboxListbox
        visibleSections={
          visibleOptions.length === 0
            ? []
            : [{ index: 0, group: undefined, options: visibleOptions }]
        }
        selectedValues={currentValue === undefined ? [] : [currentValue]}
        {...props}
      />
    </Box>
  );
}
