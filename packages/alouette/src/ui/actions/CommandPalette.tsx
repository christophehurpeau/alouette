import { MagnifyingGlassRegularIcon } from "alouette-icons/phosphor-icons/MagnifyingGlass";
import { XRegularIcon } from "alouette-icons/phosphor-icons/X";
import { type ReactNode, useId, useState } from "react";
import { type GestureResponderEvent, Platform } from "react-native";
import type { Accent } from "../../core/AlouetteConfig";
import { useReducedMotion } from "../../core/ReducedMotionContext";
import { tv } from "../../core/tv";
import { useControllableValue } from "../../core/useControllableValue";
import { useSafeAreaInsets } from "../../core/useSafeAreaInsets";
import { DialogOverlay } from "../containers/DialogOverlay";
import { useHoldWhile } from "../containers/ListHoldContext";
import { useDocumentScrollLock } from "../containers/useDocumentScrollLock";
import { IndeterminateCircularProgress } from "../feedback/CircularProgress";
import {
  type ComboboxInputProps,
  type ComboboxItemProps,
  ComboboxListbox,
  type ComboboxMenuProps,
  comboboxInputChangeProps,
  defaultFilterOption,
  noScrollIntoView,
} from "../inputs/ComboboxListbox";
import { InputText } from "../inputs/InputText";
import { listboxSectionsOptions } from "../inputs/selectItems";
import { useCombobox } from "../inputs/useCombobox";
import { Icon } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { TruncatedText } from "../primitives/TruncatedText";
import { View } from "../primitives/View";
import { IconButton } from "./IconButton";
import {
  type CommandPaletteOption,
  filterCommandPaletteSections,
  toCommandPaletteSections,
} from "./commandPaletteOptions";
import { useFocusRestoration } from "./useFocusRestoration";

const isWeb = Platform.OS === "web";

// One ink for a disabled row, which its pressable dims too: any fainter, a hint
// is lost on the dark panel.
const rowVariants = tv({
  slots: {
    icon: "",
    label: "min-w-0 flex-1 text-base",
    hint: "shrink-0 text-sm",
  },
  variants: {
    disabled: {
      true: {
        icon: "text-disabled-sharp",
        label: "text-disabled-sharp",
        hint: "text-disabled-sharp",
      },
      false: { icon: "text-muted", label: "text-sharp", hint: "text-muted" },
    },
  },
});

function optionToString(option: CommandPaletteOption | null): string {
  return option ? option.label : "";
}

function isOptionDisabled(option: CommandPaletteOption): boolean {
  return option.disabled === true;
}

/** A press the browser answers itself on a link, in another tab or window. */
function opensElsewhere(event: GestureResponderEvent): boolean {
  const { metaKey, ctrlKey, shiftKey } =
    event.nativeEvent as unknown as Partial<
      Record<"ctrlKey" | "metaKey" | "shiftKey", boolean>
    >;
  return metaKey === true || ctrlKey === true || shiftKey === true;
}

/** An `id` holds no space, which a key may. */
function toHintId(paletteId: string, option: CommandPaletteOption): string {
  return `${paletteId}${encodeURIComponent(option.value)}`;
}

interface CommandPaletteRowProps {
  option: CommandPaletteOption;
  hintId: string;
}

function CommandPaletteRow({
  option: { label, icon, hint, disabled = false },
  hintId,
}: CommandPaletteRowProps): ReactNode {
  const styles = rowVariants({ disabled });
  return (
    <>
      {icon ? <Icon icon={icon} size={20} className={styles.icon()} /> : null}
      <TruncatedText truncation="end" className={styles.label()}>
        {label}
      </TruncatedText>
      {hint === undefined ? null : (
        <Text nativeID={hintId} className={styles.hint()}>
          {hint}
        </Text>
      )}
    </>
  );
}

export interface CommandPaletteProps {
  visible: boolean;
  /**
   * Called when the user dismisses the palette (a press beside it, the close
   * button, the Android back button, the Escape key on web), and after an
   * item's `onSelect`.
   */
  onClose: () => void;
  /** Names the dialog, its field and its list. */
  "aria-label": string;
  /**
   * `CommandPaletteSection`s and `CommandPaletteItem`s, as direct children:
   * they are read, not rendered, so a component returning some is refused.
   */
  children?: ReactNode;
  placeholder?: string;
  /** Shown in place of the list when nothing matches. */
  emptyMessage?: string;
  /** Controlled text of the field. Uncontrolled, each opening starts empty. */
  query?: string;
  onQueryChange?: (query: string) => void;
  /**
   * `false` shows every item whatever the query, for results the app already
   * filtered (a server search). Otherwise an item stays while its label or one
   * of its `keywords` contains the query, whatever the case.
   */
  filterItems?: boolean;
  /**
   * Results are loading. The items passed meanwhile stay in place: keep the
   * previous ones until the next are there. Set it to `false` rather than
   * leaving it out between two searches, so the spinner keeps its room.
   */
  pending?: boolean;
  /** Shown in place of `emptyMessage` while `pending`. */
  pendingMessage?: string;
  accent?: Accent;
  /** Accessible label for the close button. */
  closeButtonAriaLabel?: string;
}

export interface CommandPalettePanelProps extends Omit<
  CommandPaletteProps,
  "accent" | "visible"
> {
  /** `true` under `CommandPalette`: the panel takes the focus as it mounts. */
  modal?: boolean;
}

interface HighlightedItem {
  value: string;
  query: string;
}

/**
 * The panel of `CommandPalette` without its overlay, so a story can render it
 * in flow: a snapshot never captures the portal an open palette renders into.
 */
export function CommandPalettePanel({
  modal = false,
  onClose,
  "aria-label": ariaLabel,
  children,
  placeholder = "Search",
  emptyMessage = "No results",
  query: controlledQuery,
  onQueryChange,
  filterItems = true,
  pending,
  pendingMessage = "Searching",
  closeButtonAriaLabel = "Close",
}: CommandPalettePanelProps): ReactNode {
  const id = useId();
  const [query = "", setQuery] = useControllableValue({
    value: controlledQuery,
    defaultValue: "",
    onValueChange: onQueryChange,
  });
  const visibleSections = filterCommandPaletteSections(
    toCommandPaletteSections(children),
    filterItems ? query : "",
    defaultFilterOption,
  );
  const options = listboxSectionsOptions(visibleSections);

  // The item rather than its index, and only for the query it was reached in:
  // results loading under the cursor leave it on the same item, and any other
  // change puts it on the first one Enter can run.
  const [highlighted, setHighlighted] = useState<HighlightedItem>();
  const highlightedPosition =
    highlighted?.query === query
      ? options.findIndex(
          (option) =>
            option.value === highlighted.value && !isOptionDisabled(option),
        )
      : -1;
  const highlightedIndex =
    highlightedPosition === -1
      ? options.findIndex((option) => !isOptionDisabled(option))
      : highlightedPosition;

  const select = (option: CommandPaletteOption): void => {
    option.onSelect();
    onClose();
  };

  // Before `useCombobox`, which focuses the field.
  useFocusRestoration(modal);
  const { getInputProps, getMenuProps, getItemProps } =
    useCombobox<CommandPaletteOption>({
      items: options,
      itemToString: optionToString,
      isItemDisabled: isOptionDisabled,
      // The dialog, not downshift, decides when the list goes away.
      isOpen: true,
      inputValue: query,
      selectedItem: null,
      highlightedIndex,
      onHighlightedIndexChange: ({ highlightedIndex: index }) => {
        // None once the pointer has left the list: the cursor stays.
        const option = options[index];
        if (option) setHighlighted({ value: option.value, query });
      },
      // Leaving the field would pick the highlighted item.
      stateReducer: (state, { type, changes }) =>
        type === useCombobox.stateChangeTypes.InputBlur ? state : changes,
      // Enter: a press is `onPress`, below.
      onSelectedItemChange: ({ selectedItem }) => {
        if (selectedItem) select(selectedItem);
      },
      ...(isWeb ? null : { scrollIntoView: noScrollIntoView }),
    });

  const {
    // Web only, where react-native-web calls `onKeyPress` in its place.
    onKeyDown,
    // Toggles the list, which stays open.
    onClick: _onClick,
    ...inputProps
  } = getInputProps({
    ...comboboxInputChangeProps(setQuery),
    "aria-label": ariaLabel,
  }) as unknown as ComboboxInputProps;

  const menuProps = getMenuProps({
    "aria-label": ariaLabel,
    "aria-busy": pending === true,
    // A press on a header or on a disabled row leaves the focus in the field.
    onMouseDown: (event) => {
      event.preventDefault();
    },
  }) as unknown as ComboboxMenuProps;

  return (
    <View
      role="dialog"
      aria-modal={modal}
      aria-label={ariaLabel}
      className="surface-popover w-full shrink gap-xs"
    >
      <View className="flex-row items-center gap-xs">
        <InputText
          {...inputProps}
          // downshift only focuses the field on web.
          autoFocus={isWeb ? false : modal}
          mode="search"
          placeholder={placeholder}
          className="flex-1"
          startSlot={
            <Icon
              icon={<MagnifyingGlassRegularIcon />}
              size={20}
              className="text-muted"
            />
          }
          endSlot={
            pending === undefined ? undefined : (
              <IndeterminateCircularProgress
                aria-hidden
                loading={pending}
                size="xs"
                // A search as you type answers fast, or is not one.
                expectedDurationMs={100}
              />
            )
          }
          onKeyPress={isWeb ? onKeyDown : undefined}
          onSubmitEditing={
            isWeb
              ? undefined
              : () => {
                  const option = options[highlightedIndex];
                  if (option) select(option);
                }
          }
        />
        <IconButton
          icon={<XRegularIcon />}
          accent="neutral"
          variant="soft"
          aria-label={closeButtonAriaLabel}
          onPress={onClose}
        />
      </View>
      {/* One child of the column: its gap would otherwise fall between the
          empty message and the listbox left without a row. */}
      <View className="shrink">
        <ComboboxListbox
          visibleSections={visibleSections}
          selectedValues={[]}
          highlightedIndex={highlightedIndex}
          menuProps={menuProps}
          renderOption={(option) => (
            <CommandPaletteRow option={option} hintId={toHintId(id, option)} />
          )}
          getItemProps={({ item, index }) =>
            ({
              ...getItemProps({ item, index }),
              // The field keeps the focus: the rows are not tab stops.
              tabIndex: -1,
              "aria-describedby":
                item.hint === undefined ? undefined : toHintId(id, item),
              // A disabled Pressable never sees the press, so dropping the href
              // is the only thing that stops the browser from following it.
              href: isOptionDisabled(item) ? undefined : item.href,
              onPress: (event: GestureResponderEvent) => {
                if (item.href !== undefined) {
                  if (opensElsewhere(event)) return;
                  event.preventDefault();
                }
                select(item);
              },
            }) as unknown as ComboboxItemProps
          }
          emptyLabel={pending ? pendingMessage : emptyMessage}
          scrollClassName="max-h-[400px]"
        />
      </View>
    </View>
  );
}

/**
 * Keeps the panel off the status bar, the notch and the home indicator. A
 * component rather than a hook in `CommandPalette`: on native the insets throw
 * without a `SafeAreaProvider`, which a closed palette does not need.
 */
function CommandPaletteFrame({ children }: { children: ReactNode }): ReactNode {
  const { top, right, bottom, left } = useSafeAreaInsets();
  return (
    <View
      pointerEvents="box-none"
      className="z-10 max-h-full w-full max-w-[640px] animate-rise-in"
      style={{
        paddingTop: top,
        paddingRight: right,
        paddingBottom: bottom,
        paddingLeft: left,
      }}
    >
      {children}
    </View>
  );
}

/**
 * A dialog to run a command or reach a place by typing its name: a field over
 * the `CommandPaletteItem`s, which Up and Down move through and Enter runs. It
 * opens near the top of the screen, so it stays put as the results change.
 */
export function CommandPalette({
  visible,
  onClose,
  accent,
  ...panelProps
}: CommandPaletteProps): ReactNode {
  const reducedMotion = useReducedMotion();
  useHoldWhile(visible);
  useDocumentScrollLock(visible);
  return (
    <DialogOverlay
      visible={visible}
      animationType={reducedMotion ? "none" : "fade"}
      accent={accent}
      className="flex-1 items-center p-m md:pt-[96px]"
      onClose={onClose}
    >
      <CommandPaletteFrame>
        <CommandPalettePanel {...panelProps} modal onClose={onClose} />
      </CommandPaletteFrame>
    </DialogOverlay>
  );
}
