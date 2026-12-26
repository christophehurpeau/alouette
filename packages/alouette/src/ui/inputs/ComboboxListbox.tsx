import type { UseComboboxGetInputPropsOptions } from "downshift";
import type { ComponentRef, ReactNode, Ref } from "react";
import type {
  PressableProps,
  TextInput as RNTextInput,
  View as RNView,
  TextInputChangeEvent,
} from "react-native";
import { twMerge } from "../../core/twMerge";
import { ScrollView } from "../primitives/ScrollView";
import { Text } from "../primitives/Text";
import type { TextTruncation } from "../primitives/TruncatedText";
import { View, type ViewProps } from "../primitives/View";
import type { InputTextProps } from "./InputText";
import { ListboxOption } from "./ListboxOption";
import { ListboxSections } from "./ListboxSections";
import type { SelectOption } from "./Select.shared";
import type { ListboxSection } from "./selectItems";

// downshift's prop getters are typed against the DOM, while its `react-native`
// build returns RN handlers (`onChangeText`, `onPress`) from those same getters.
// Both shapes are re-typed here, at the single boundary where they are read, and
// attached to the alouette components explicitly.
export interface ComboboxInputProps extends Omit<
  InputTextProps,
  "onKeyDown" | "onKeyPress"
> {
  ref: Ref<ComponentRef<typeof RNTextInput>>;
  /**
   * Web only. Typed as the `onKeyPress` handler rather than as a DOM one
   * because that is the prop it ends up on — react-native-web hands it the same
   * React keyboard event downshift expects.
   */
  onKeyDown?: InputTextProps["onKeyPress"];
  /** Web only; the native build opens the menu from `onPressIn` instead. */
  onClick?: () => void;
}

export interface ComboboxMenuProps extends ViewProps {
  ref: Ref<ComponentRef<typeof RNView>>;
}

export interface ComboboxItemProps extends Omit<PressableProps, "onPress"> {
  ref: Ref<ComponentRef<typeof RNView>>;
  onClick?: () => void;
  onPress?: () => void;
  /** Web only: how downshift moves its cursor with the pointer. */
  onMouseMove?: () => void;
}

export interface ComboboxItemParams<
  TOption extends SelectOption = SelectOption,
> {
  item: TOption;
  index: number;
}

export function defaultFilterOption(
  option: SelectOption,
  inputValue: string,
): boolean {
  return option.label.toLowerCase().includes(inputValue.toLowerCase());
}

// The menu scrolls itself, and on native there is no DOM node to scroll into
// view — downshift's default implementation is `compute-scroll-into-view`.
export function noScrollIntoView(): void {
  /* no-op */
}

/**
 * The input's `onChange`, for `getInputProps`: a typed text has to be stored
 * in the keystroke's own event. downshift calls `onInputValueChange` after the
 * render, which puts the previous text back in a controlled field first,
 * sending the caret to the end, and a key pressed in between applies to that
 * previous text (downshift-js/downshift#1108). Changes that are not typed (a
 * pick writing its label) still come through `onInputValueChange`.
 */
export function comboboxInputChangeProps(
  onInputChange: (text: string) => void,
): Pick<UseComboboxGetInputPropsOptions, "onChange"> {
  // react-native-web sets `nativeEvent.text` as native does.
  const onChange = (event: TextInputChangeEvent): void => {
    onInputChange(event.nativeEvent.text);
  };
  return {
    onChange:
      onChange as unknown as UseComboboxGetInputPropsOptions["onChange"],
  };
}

export interface ComboboxListboxProps<
  TOption extends SelectOption = SelectOption,
> {
  visibleSections: ListboxSection<TOption>[];
  selectedValues: readonly string[];
  /** Several options can be selected: each row shows a checkbox. */
  multiple?: boolean;
  highlightedIndex: number;
  menuProps: ComboboxMenuProps;
  getItemProps: (params: ComboboxItemParams<TOption>) => ComboboxItemProps;
  /** Draws an option in place of its label. */
  renderOption?: (option: TOption) => ReactNode;
  emptyLabel: string;
  labelTruncation?: TextTruncation;
  /** On the scroller, merged over its `max-h-[240px]`. */
  scrollClassName?: string;
}

/**
 * The listbox of a downshift combobox, without the panel around it: the
 * `role="status"` message when nothing matches, then the scrolling options.
 * `getItemProps` takes an option's index across all sections.
 * Shared by `InputTextAutocomplete` and `FilterableSelect`.
 */
export function ComboboxListbox<TOption extends SelectOption>({
  visibleSections,
  selectedValues,
  multiple,
  highlightedIndex,
  menuProps,
  getItemProps,
  renderOption,
  emptyLabel,
  labelTruncation,
  scrollClassName,
}: ComboboxListboxProps<TOption>): ReactNode {
  const { ref: menuRef, ...restMenuProps } = menuProps;
  return (
    <>
      {/* Sibling of the listbox, not a child of it: a listbox owns options
          only, so a bare text node in there is announced as "0 items" and the
          message itself is skipped. */}
      {visibleSections.length === 0 ? (
        <Text role="status" className="px-m py-xs text-base text-muted">
          {emptyLabel}
        </Text>
      ) : null}
      {/* The scroller stays inside the menu element: downshift scrolls the
          highlighted row into view with the menu as the boundary, so the
          scrollable box has to be a descendant of it. `shrink`, so a panel
          capped to the available height squeezes the list, not its siblings. */}
      <View ref={menuRef} {...restMenuProps} className="shrink">
        <ScrollView
          className={twMerge("max-h-[240px] pr-xs", scrollClassName)}
          contentContainerClassName="gap-xxs"
          keyboardShouldPersistTaps="handled"
        >
          <ListboxSections
            sections={visibleSections}
            renderOption={(option, index) => {
              const {
                ref: itemRef,
                onClick: onItemClick,
                onPress: onItemPress,
                onMouseMove: onItemMouseMove,
                ...itemProps
              } = getItemProps({ item: option, index });
              return (
                <ListboxOption
                  key={option.value}
                  ref={itemRef}
                  {...itemProps}
                  option={option}
                  selected={selectedValues.includes(option.value)}
                  multiple={multiple}
                  highlighted={index === highlightedIndex}
                  labelTruncation={labelTruncation}
                  // The web build returns `onClick`, the react-native one
                  // `onPress`; react-native-web's Pressable overwrites any
                  // `onClick` it is handed with its own press responder.
                  onPress={onItemPress ?? onItemClick}
                  // Same for the cursor: the row paints from downshift's
                  // `highlightedIndex`, and its `onMouseMove` is the only thing
                  // that moves it with the pointer — a DOM handler a
                  // react-native-web Pressable drops, hence `onHoverIn`.
                  onHoverIn={onItemMouseMove}
                >
                  {renderOption?.(option)}
                </ListboxOption>
              );
            }}
          />
        </ScrollView>
      </View>
    </>
  );
}
