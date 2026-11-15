import { MagnifyingGlassRegularIcon } from "alouette-icons/phosphor-icons/MagnifyingGlass";
import {
  type ComponentRef,
  type ReactNode,
  type RefObject,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import type { View as RNView } from "react-native";
import { useControllableValue } from "../../core/useControllableValue";
import { Box, InteractiveBox } from "../containers/Box";
import { Popover } from "../containers/Popover";
import { usePopoverAvailableHeight } from "../containers/PopoverAvailableHeight";
import { StableAccentScope } from "../containers/StableAccentScope";
import { Icon } from "../primitives/Icon";
import { View } from "../primitives/View";
import {
  type ComboboxInputProps,
  type ComboboxItemProps,
  ComboboxListbox,
  type ComboboxMenuProps,
} from "./ComboboxListbox";
import { InputText } from "./InputText";
import { defaultFilterOption } from "./InputTextAutocomplete.shared";
import {
  type SelectOption,
  type SelectProps,
  SelectTriggerContent,
  selectTriggerVariants,
} from "./Select.shared";
import { useCombobox } from "./useCombobox";
import {
  type FilterableSelectKeyboard,
  useFilterInputProps,
  useFilterableSelectKeyboard,
} from "./useFilterableSelectKeyboard";

export interface FilterableSelectProps extends SelectProps {
  /**
   * Keeps an option in the list for the current filter. Defaults to a
   * case-insensitive substring match on the label.
   */
  filterOption?: (option: SelectOption, filter: string) => boolean;
  /** In the filter input, which is named after the select. Defaults to "Filter". */
  filterPlaceholder?: string;
  /** Shown in place of the list when nothing matches. Defaults to "No result". */
  emptyLabel?: string;
}

function optionToString(option: SelectOption | null): string {
  return option ? option.label : "";
}

function isOptionDisabled(option: SelectOption): boolean {
  return option.disabled === true;
}

const { stateChangeTypes } = useCombobox;

// Escape closes the combobox too, with the current value still selected.
const pickTypes = new Set<string>([
  stateChangeTypes.ItemClick,
  stateChangeTypes.InputKeyDownEnter,
]);

interface FilterableSelectPanelProps extends Required<
  Pick<FilterableSelectProps, "emptyLabel" | "filterOption" | "options">
> {
  panelId: string;
  selectedOption: SelectOption | undefined;
  filterPlaceholder: string;
  triggerRef: RefObject<ComponentRef<typeof RNView> | null>;
  comboboxOptions: FilterableSelectKeyboard["comboboxOptions"];
  "aria-label": string | undefined;
  "aria-labelledby": string | undefined;
  onSelect: (value: string) => void;
  onClose: () => void;
}

// Mounted while the panel is open only, so each opening starts on an empty
// filter with the current value highlighted. The combobox stays open for as
// long as it is mounted: the panel, not downshift, decides when it closes.
function FilterableSelectPanel({
  panelId,
  options,
  selectedOption,
  filterOption,
  filterPlaceholder,
  emptyLabel,
  triggerRef,
  comboboxOptions,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  onSelect,
  onClose,
}: FilterableSelectPanelProps): ReactNode {
  const availableHeight = usePopoverAvailableHeight();
  const [filter, setFilter] = useState("");
  const visibleOptions = useMemo(
    () =>
      filter === ""
        ? options
        : options.filter((option) => filterOption(option, filter)),
    [options, filter, filterOption],
  );
  const selectedIndex =
    selectedOption === undefined ? -1 : options.indexOf(selectedOption);

  const { highlightedIndex, getInputProps, getMenuProps, getItemProps } =
    useCombobox<SelectOption>({
      items: visibleOptions,
      itemToString: optionToString,
      isItemDisabled: isOptionDisabled,
      isOpen: true,
      inputValue: filter,
      selectedItem: selectedOption ?? null,
      initialHighlightedIndex: selectedIndex === -1 ? 0 : selectedIndex,
      // The first match, as the filter changes: Enter picks it.
      defaultHighlightedIndex: 0,
      stateReducer: (state, { type, changes }) => {
        // A blur is a press on the panel's own padding, or the panel closing:
        // it picks nothing. Outside presses and Escape close the panel
        // through `Popover`.
        if (type === stateChangeTypes.InputBlur) return state;
        // Enter with no row under the cursor keeps the panel open. The
        // cursor stays on index 0 when the filter empties the list.
        if (
          type === stateChangeTypes.InputKeyDownEnter &&
          visibleOptions[state.highlightedIndex] === undefined
        ) {
          return state;
        }
        return changes;
      },
      onInputValueChange: ({ type, inputValue }) => {
        // A pick writes the label into the input too; the filter only
        // follows what is typed.
        if (type === stateChangeTypes.InputChange) setFilter(inputValue);
      },
      // Not `onSelectedItemChange`: picking the current value again closes
      // the panel as well.
      onIsOpenChange: ({ type, isOpen, selectedItem }) => {
        if (isOpen) return;
        if (selectedItem && pickTypes.has(type)) onSelect(selectedItem.value);
        onClose();
      },
      ...comboboxOptions,
    });

  const filterInputProps = useFilterInputProps({
    inputProps: getInputProps({
      "aria-label": ariaLabel,
      // Overrides the id downshift points at by default: this combobox
      // renders no label element of its own, so that id would dangle.
      "aria-labelledby": ariaLabelledby,
    }) as unknown as ComboboxInputProps,
    triggerRef,
    onDismiss: onClose,
  });

  return (
    // Capped to the height the popover leaves on its side: the options
    // scroll, the filter stays in place.
    <View
      className="pt-xxs"
      style={
        availableHeight === undefined
          ? undefined
          : { maxHeight: availableHeight }
      }
    >
      <Box
        id={panelId}
        role="dialog"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        // A fixed width on web: sized to its rows, the panel would resize as
        // the filter narrows them. Native's overlay is already full width.
        className="surface-popover web:w-[320px] shrink gap-xs"
      >
        <InputText
          // The panel exists only to type in, and downshift's own focus
          // effect is a no-op on native (it needs `environment.document`).
          autoFocus
          mode="search"
          placeholder={filterPlaceholder}
          startSlot={
            <Icon
              icon={<MagnifyingGlassRegularIcon />}
              size={20}
              className="text-muted"
            />
          }
          {...filterInputProps}
        />
        <ComboboxListbox
          visibleOptions={visibleOptions}
          currentValue={selectedOption?.value}
          highlightedIndex={highlightedIndex}
          menuProps={
            getMenuProps({
              // Same override as the input's.
              "aria-labelledby": ariaLabelledby,
            }) as unknown as ComboboxMenuProps
          }
          getItemProps={(params) =>
            getItemProps(params) as unknown as ComboboxItemProps
          }
          emptyLabel={emptyLabel}
          scrollClassName="max-h-[320px]"
        />
      </Box>
    </View>
  );
}

/**
 * A `Select` whose panel opens on a filter input: for a list too long to scan,
 * narrowed by typing. The trigger is `Select`'s, `outlined` or `tonal`; the
 * panel is anchored under it on web and an overlay on native.
 */
export function FilterableSelect({
  options,
  value,
  defaultValue,
  onValueChange,
  filterOption = defaultFilterOption,
  filterPlaceholder = "Filter",
  emptyLabel = "No result",
  placeholder,
  icon,
  variant,
  disabled,
  invalid,
  accent,
  testID,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  "aria-required": ariaRequired,
}: FilterableSelectProps): ReactNode {
  const [current, setValue] = useControllableValue({
    value,
    defaultValue,
    onValueChange,
  });
  const selectedOption = options.find((option) => option.value === current);
  const triggerRef = useRef<ComponentRef<typeof RNView>>(null);
  const panelId = useId();
  const [open, setOpen] = useState(false);

  const openPanel = useCallback(() => {
    setOpen(true);
  }, []);
  const closePanel = useCallback(() => {
    setOpen(false);
  }, []);
  const keyboard = useFilterableSelectKeyboard(openPanel);

  // Untyped by react-native, which ignores them; react-native-web forwards
  // them to the trigger.
  const webAriaProps = {
    "aria-haspopup": "dialog",
    "aria-controls": open ? panelId : undefined,
    "aria-invalid": invalid === true,
    "aria-describedby": ariaDescribedby,
    "aria-required": ariaRequired,
  };

  return (
    <>
      {/* Stable: `invalid` toggles while the form is edited, and a plain
          AccentScope would remount the trigger it anchors to. */}
      <StableAccentScope accent={invalid ? "danger" : accent}>
        <InteractiveBox
          ref={triggerRef}
          // A field, like web `Select`: ringed from `selectTriggerVariants`,
          // and pressed without moving.
          withFocusVisibleOutline={false}
          withPressEffect={false}
          // oxlint-disable-next-line jsx-a11y/role-has-required-aria-props -- aria-controls is in webAriaProps, and only names the panel while it is open
          role="combobox"
          aria-expanded={open}
          aria-disabled={disabled === true}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          {...webAriaProps}
          {...keyboard.triggerProps}
          disabled={disabled}
          testID={testID}
          className={selectTriggerVariants({
            variant,
            disabled: disabled === true,
          })}
          onPress={openPanel}
        >
          <SelectTriggerContent
            label={selectedOption?.label}
            placeholder={placeholder}
            icon={icon}
            variant={variant}
            disabled={disabled}
          />
        </InteractiveBox>
      </StableAccentScope>
      <Popover
        open={open}
        anchorRef={triggerRef}
        width="content"
        placement="top"
        accent="neutral"
        onClose={closePanel}
      >
        <FilterableSelectPanel
          panelId={panelId}
          options={options}
          selectedOption={selectedOption}
          filterOption={filterOption}
          filterPlaceholder={filterPlaceholder}
          emptyLabel={emptyLabel}
          triggerRef={triggerRef}
          comboboxOptions={keyboard.comboboxOptions}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          onSelect={setValue}
          onClose={closePanel}
        />
      </Popover>
    </>
  );
}
