import { MagnifyingGlassRegularIcon } from "alouette-icons/phosphor-icons/MagnifyingGlass";
import {
  type ComponentRef,
  type ReactNode,
  type Ref,
  type RefObject,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import type { View as RNView } from "react-native";
import { useControllableValue } from "../../core/useControllableValue";
import { useControllableValues } from "../../core/useControllableValues";
import { TooltipIconButton } from "../actions/TooltipIconButton";
import { Box, InteractiveBox } from "../containers/Box";
import { Popover, type PopoverProps } from "../containers/Popover";
import { usePopoverAvailableHeight } from "../containers/PopoverAvailableHeight";
import { StableAccentScope } from "../containers/StableAccentScope";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { View } from "../primitives/View";
import {
  type ComboboxInputProps,
  type ComboboxItemProps,
  ComboboxListbox,
  type ComboboxMenuProps,
  comboboxInputChangeProps,
  defaultFilterOption,
} from "./ComboboxListbox";
import { InputText } from "./InputText";
import {
  type SelectItem,
  type SelectOption,
  type SelectProps,
  SelectTriggerContent,
  selectTriggerVariants,
} from "./Select.shared";
import {
  type ListboxSection,
  filterListboxSections,
  listboxSectionsOptions,
  toListboxSections,
} from "./selectItems";
import {
  applySelectionDraft,
  emptySelectionDraft,
  selectionDraftChanges,
  toggleInSelectionDraft,
} from "./selectionDraft";
import { useCombobox } from "./useCombobox";
import {
  type FilterableSelectKeyboard,
  filterActionKeyProps,
  useFilterInputProps,
  useFilterableSelectKeyboard,
} from "./useFilterableSelectKeyboard";

/** An icon button beside the filter: to create the option not found, say. */
export interface FilterableSelectAction {
  icon: SVGIconElement;
  activeIcon?: SVGIconElement;
  /** Its accessible name, shown in a tooltip on web. */
  label: string;
  /** Called with what the filter holds, once the panel has closed. */
  onPress: (filter: string) => void;
}

export interface FilterableSelectTriggerParams {
  ref: Ref<ComponentRef<typeof RNView>>;
  onPress: () => void;
  "aria-haspopup": "dialog";
  "aria-expanded": boolean;
}

interface FilterableSelectBaseProps<TOption extends SelectOption> extends Omit<
  SelectProps,
  "defaultValue" | "onValueChange" | "options" | "value"
> {
  /**
   * Options, and groups of options under a header. An option may carry more
   * than a `SelectOption`: `renderOption` and `filterOption` receive it whole.
   */
  options: SelectItem<TOption>[];
  /**
   * Draws an option in place of its label (an avatar beside a name), as
   * children of a horizontal row. The label stays the option's accessible name
   * and what the trigger shows; the row, its cursor and its selection
   * indicator stay the listbox's.
   */
  renderOption?: (option: TOption) => ReactNode;
  /**
   * Keeps an option in the list for the current filter. Defaults to a
   * case-insensitive substring match on the label.
   */
  filterOption?: (option: TOption, filter: string) => boolean;
  /** In the filter input, which is named after the select. Defaults to "Filter". */
  filterPlaceholder?: string;
  /** Shown in place of the list when nothing matches. Defaults to "No result". */
  emptyLabel?: string;
  /**
   * An icon button beside the filter input, given what it holds: to create what
   * the list does not have.
   */
  filterAction?: FilterableSelectAction;
  /**
   * Renders the pressable that opens the panel in place of the field, for a
   * selection shown elsewhere; spread the params onto it. `placeholder`,
   * `icon`, `variant` and the field's states are then unused.
   */
  render?: (params: FilterableSelectTriggerParams) => ReactNode;
  /**
   * Which edge of the trigger the panel lines up with: `start` (the default)
   * or `end`, for a small trigger at the end of a row. Anchored web only.
   */
  align?: PopoverProps["align"];
}

/** One value, picked by a press that closes the panel. */
export interface FilterableSelectProps<
  TOption extends SelectOption = SelectOption,
>
  extends
    FilterableSelectBaseProps<TOption>,
    Pick<SelectProps, "defaultValue" | "onValueChange" | "value"> {
  multiple?: false;
}

/** Several values: the panel stays open while they are checked. */
export interface FilterableMultipleSelectProps<
  TOption extends SelectOption = SelectOption,
> extends FilterableSelectBaseProps<TOption> {
  /**
   * Selects several values: `values`, `defaultValues` and `onValuesChange`
   * replace `value`, `defaultValue` and `onValueChange`.
   */
  multiple: true;
  /** Controlled selected values. */
  values?: readonly string[];
  /** Initial selected values for uncontrolled usage. */
  defaultValues?: readonly string[];
  /** Called with all the selected values, when `applyOn` says. */
  onValuesChange?: (values: string[]) => void;
  /**
   * When `onValuesChange` is called. `change` (the default) is at each press,
   * for a selection applied as it is made (the filters of a list). `close` is
   * once, as the panel closes and only if the selection changed, for one
   * written in a single request; Escape, or Android's back gesture, then
   * discards it.
   */
  applyOn?: "change" | "close";
}

function optionToString(option: SelectOption | null): string {
  return option ? option.label : "";
}

function isOptionDisabled(option: SelectOption): boolean {
  return option.disabled === true;
}

function firstEnabledIndex(options: SelectOption[]): number {
  return options.findIndex((option) => !isOptionDisabled(option));
}

function filterSections<TOption extends SelectOption>(
  sections: ListboxSection<TOption>[],
  filter: string,
  filterOption: (option: TOption, filter: string) => boolean,
): ListboxSection<TOption>[] {
  if (filter === "") return sections;
  return filterListboxSections(sections, (option) =>
    filterOption(option, filter),
  );
}

const { stateChangeTypes } = useCombobox;

// Escape closes the combobox too, with the current value still selected.
const pickTypes = new Set<string>([
  stateChangeTypes.ItemClick,
  stateChangeTypes.InputKeyDownEnter,
]);

/** `cancel` is Escape or Android's back gesture; anything else is `done`. */
type PanelCloseReason = "cancel" | "done";

interface FilterableSelectPanelProps<TOption extends SelectOption> extends Pick<
  FilterableSelectBaseProps<TOption>,
  | "aria-label"
  | "aria-labelledby"
  | "filterAction"
  | "labelTruncation"
  | "renderOption"
> {
  sections: ListboxSection<TOption>[];
  options: TOption[];
  filterOption: (option: TOption, filter: string) => boolean;
  emptyLabel: string;
  panelId: string;
  multiple: boolean;
  selectedValues: readonly string[];
  filterPlaceholder: string;
  triggerRef: RefObject<ComponentRef<typeof RNView> | null>;
  comboboxOptions: FilterableSelectKeyboard["comboboxOptions"];
  onPick: (value: string) => void;
  onClose: (reason: PanelCloseReason) => void;
}

// Mounted while the panel is open only, so each opening starts on an empty
// filter with the current value highlighted (the first option when several
// can be selected). The combobox stays open for as
// long as it is mounted: the panel, not downshift, decides when it closes.
function FilterableSelectPanel<TOption extends SelectOption>({
  panelId,
  multiple,
  sections,
  options,
  selectedValues,
  renderOption,
  filterOption,
  filterPlaceholder,
  emptyLabel,
  labelTruncation,
  filterAction,
  triggerRef,
  comboboxOptions,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  onPick,
  onClose,
}: FilterableSelectPanelProps<TOption>): ReactNode {
  const availableHeight = usePopoverAvailableHeight();
  const [filter, setFilter] = useState("");
  const visibleSections = useMemo(
    () => filterSections(sections, filter, filterOption),
    [sections, filter, filterOption],
  );
  const visibleOptions = useMemo(
    () => listboxSectionsOptions(visibleSections),
    [visibleSections],
  );
  const selectedIndex = multiple
    ? -1
    : options.findIndex((option) => selectedValues.includes(option.value));

  const { highlightedIndex, getInputProps, getMenuProps, getItemProps } =
    useCombobox<TOption>({
      items: visibleOptions,
      itemToString: optionToString,
      isItemDisabled: isOptionDisabled,
      isOpen: true,
      inputValue: filter,
      selectedItem: options[selectedIndex] ?? null,
      initialHighlightedIndex:
        selectedIndex === -1 ? firstEnabledIndex(options) : selectedIndex,
      stateReducer: (state, { type, changes }) => {
        // A blur is a press on the panel's own padding, or the panel closing:
        // it picks nothing. Outside presses and Escape close the panel
        // through `Popover`.
        if (type === stateChangeTypes.InputBlur) return state;
        // downshift places the cursor against the list of the previous
        // filter, the new one rendering only after this change: it goes on
        // the first enabled match of the new filter, which Enter then picks.
        if (type === stateChangeTypes.InputChange) {
          return {
            ...changes,
            highlightedIndex: firstEnabledIndex(
              listboxSectionsOptions(
                filterSections(
                  sections,
                  changes.inputValue ?? "",
                  filterOption,
                ),
              ),
            ),
          };
        }
        // downshift's Enter picks the row under the cursor even when it is
        // disabled, or missing once the filter has emptied the list.
        if (type === stateChangeTypes.InputKeyDownEnter) {
          const option = visibleOptions[state.highlightedIndex];
          if (option === undefined || isOptionDisabled(option)) return state;
        }
        // The next value is picked from where this one was.
        if (multiple && pickTypes.has(type)) {
          return {
            ...changes,
            isOpen: true,
            highlightedIndex: state.highlightedIndex,
          };
        }
        return changes;
      },
      // With several values downshift holds none, so each pick is a change,
      // the same option twice in a row included.
      onSelectedItemChange: ({ selectedItem }) => {
        if (multiple && selectedItem) onPick(selectedItem.value);
      },
      // Not `onSelectedItemChange` for a single value: picking the current
      // one again closes the panel as well.
      onIsOpenChange: ({ type, isOpen, selectedItem }) => {
        if (isOpen) return;
        if (selectedItem && pickTypes.has(type)) onPick(selectedItem.value);
        onClose(
          type === stateChangeTypes.InputKeyDownEscape ? "cancel" : "done",
        );
      },
      ...comboboxOptions,
    });

  const closeDone = (): void => {
    onClose("done");
  };

  const filterInputProps = useFilterInputProps({
    inputProps: getInputProps({
      // Only what is typed: a pick writes the label into the input too.
      ...comboboxInputChangeProps(setFilter),
      "aria-label": ariaLabel,
      // Overrides the id downshift points at by default: this combobox
      // renders no label element of its own, so that id would dangle.
      "aria-labelledby": ariaLabelledby,
    }) as unknown as ComboboxInputProps,
    triggerRef,
    tabsToAction: filterAction !== undefined,
    onDismiss: closeDone,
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
        className="surface-popover web:w-[320px] web:max-w-full shrink gap-xs"
      >
        <View className="flex-row items-center gap-xs">
          <InputText
            autoFocus
            mode="search"
            placeholder={filterPlaceholder}
            className="flex-1"
            startSlot={
              <Icon
                icon={<MagnifyingGlassRegularIcon />}
                size={20}
                className="text-muted"
              />
            }
            {...filterInputProps}
          />
          {filterAction ? (
            // `soft`: an icon-only control inside the panel's own frame.
            <TooltipIconButton
              variant="soft"
              icon={filterAction.icon}
              activeIcon={filterAction.activeIcon}
              aria-label={filterAction.label}
              {...filterActionKeyProps(closeDone)}
              onPress={() => {
                closeDone();
                filterAction.onPress(filter);
              }}
            />
          ) : null}
        </View>
        <ComboboxListbox
          visibleSections={visibleSections}
          multiple={multiple}
          selectedValues={selectedValues}
          renderOption={renderOption}
          highlightedIndex={highlightedIndex}
          menuProps={
            getMenuProps({
              // Same override as the input's.
              "aria-labelledby": ariaLabelledby,
              "aria-multiselectable": multiple ? true : undefined,
            }) as unknown as ComboboxMenuProps
          }
          getItemProps={(params) =>
            getItemProps(params) as unknown as ComboboxItemProps
          }
          emptyLabel={emptyLabel}
          labelTruncation={labelTruncation}
          scrollClassName="max-h-[320px]"
        />
      </Box>
    </View>
  );
}

interface FilterableSelectFieldProps<
  TOption extends SelectOption,
> extends FilterableSelectBaseProps<TOption> {
  multiple: boolean;
  /** On the trigger. */
  appliedValues: readonly string[];
  /** In the panel. */
  selectedValues: readonly string[];
  onPick: (value: string) => void;
  onClose?: (reason: PanelCloseReason) => void;
}

function FilterableSelectField<TOption extends SelectOption>({
  options,
  multiple,
  appliedValues,
  selectedValues,
  onPick,
  onClose,
  renderOption,
  filterOption = defaultFilterOption,
  filterPlaceholder = "Filter",
  emptyLabel = "No result",
  filterAction,
  render,
  align,
  placeholder,
  icon,
  variant,
  labelTruncation,
  disabled,
  invalid,
  accent,
  testID,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  "aria-required": ariaRequired,
}: FilterableSelectFieldProps<TOption>): ReactNode {
  const sections = useMemo(() => toListboxSections(options), [options]);
  const allOptions = useMemo(
    () => listboxSectionsOptions(sections),
    [sections],
  );
  const appliedLabels = allOptions
    .filter((option) => appliedValues.includes(option.value))
    .map((option) => option.label);
  const triggerRef = useRef<ComponentRef<typeof RNView>>(null);
  const panelId = useId();
  const [open, setOpen] = useState(false);

  const openPanel = useCallback(() => {
    setOpen(true);
  }, []);
  const closePanel = useCallback(
    (reason: PanelCloseReason) => {
      setOpen(false);
      onClose?.(reason);
    },
    [onClose],
  );
  // Popover leaves a press on its anchor to the trigger: it toggles, as a
  // Menu's does.
  const togglePanel = useCallback(() => {
    if (open) closePanel("done");
    else openPanel();
  }, [open, closePanel, openPanel]);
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
      {render ? (
        render({
          ref: triggerRef,
          onPress: togglePanel,
          "aria-haspopup": "dialog",
          "aria-expanded": open,
        })
      ) : (
        // Stable: `invalid` toggles while the form is edited, and a plain
        // AccentScope would remount the trigger it anchors to.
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
            onPress={togglePanel}
          >
            <SelectTriggerContent
              label={
                appliedLabels.length === 0
                  ? undefined
                  : appliedLabels.join(", ")
              }
              placeholder={placeholder}
              icon={icon}
              variant={variant}
              labelTruncation={labelTruncation}
              disabled={disabled}
              open={open}
            />
          </InteractiveBox>
        </StableAccentScope>
      )}
      <Popover
        open={open}
        anchorRef={triggerRef}
        align={align}
        width="content"
        placement="top"
        accent="neutral"
        onClose={(reason) => {
          closePanel(reason === "escape" ? "cancel" : "done");
        }}
      >
        <FilterableSelectPanel
          panelId={panelId}
          sections={sections}
          options={allOptions}
          multiple={multiple}
          selectedValues={selectedValues}
          renderOption={renderOption}
          filterOption={filterOption}
          filterPlaceholder={filterPlaceholder}
          emptyLabel={emptyLabel}
          labelTruncation={labelTruncation}
          filterAction={filterAction}
          triggerRef={triggerRef}
          comboboxOptions={keyboard.comboboxOptions}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          onPick={onPick}
          onClose={closePanel}
        />
      </Popover>
    </>
  );
}

function SingleFilterableSelect<TOption extends SelectOption>({
  value,
  defaultValue,
  onValueChange,
  multiple: _multiple,
  ...props
}: FilterableSelectProps<TOption>): ReactNode {
  const [current, setValue] = useControllableValue({
    value,
    defaultValue,
    onValueChange,
  });
  const values = current === undefined ? [] : [current];
  return (
    <FilterableSelectField
      {...props}
      multiple={false}
      appliedValues={values}
      selectedValues={values}
      onPick={setValue}
    />
  );
}

function MultipleFilterableSelect<TOption extends SelectOption>({
  values: controlledValues,
  defaultValues,
  onValuesChange,
  applyOn = "change",
  ...props
}: FilterableMultipleSelectProps<TOption>): ReactNode {
  const [values, toggle, setValues] = useControllableValues({
    values: controlledValues,
    defaultValues,
    onValuesChange,
  });
  const [draft, setDraft] = useState(emptySelectionDraft);

  if (applyOn === "change") {
    return (
      <FilterableSelectField
        {...props}
        appliedValues={values}
        selectedValues={values}
        onPick={toggle}
      />
    );
  }

  return (
    <FilterableSelectField
      {...props}
      appliedValues={values}
      selectedValues={applySelectionDraft(values, draft)}
      onPick={(value) => {
        setDraft((current) => toggleInSelectionDraft(values, current, value));
      }}
      onClose={(reason) => {
        setDraft(emptySelectionDraft);
        if (reason === "done" && selectionDraftChanges(values, draft)) {
          setValues(applySelectionDraft(values, draft));
        }
      }}
    />
  );
}

/**
 * A `Select` whose panel opens on a filter input: for a list too long to scan,
 * narrowed by typing. The trigger is `Select`'s, `outlined` or `tonal`, or the
 * pressable `render` returns; the panel is anchored under it on web and an
 * overlay on native. `multiple` selects several values, at each press or as
 * the panel closes (`applyOn`).
 */
export function FilterableSelect<TOption extends SelectOption = SelectOption>(
  props:
    | FilterableMultipleSelectProps<TOption>
    | FilterableSelectProps<TOption>,
): ReactNode {
  return props.multiple ? (
    <MultipleFilterableSelect {...props} />
  ) : (
    <SingleFilterableSelect {...props} />
  );
}
