import {
  type ComponentRef,
  type ReactNode,
  type Ref,
  useEffect,
  useId,
  useRef,
} from "react";
import {
  Platform,
  type PointerEvent,
  type ScrollView as RNScrollView,
  type TextInput as RNTextInput,
  type TextInputKeyPressEvent,
} from "react-native";
import { twMerge } from "../../core/twMerge";
import { useControllableValue } from "../../core/useControllableValue";
import { ScrollView } from "../primitives/ScrollView";
import { Text } from "../primitives/Text";
import {
  type TextTruncation,
  TruncatedText,
} from "../primitives/TruncatedText";
import { View, type ViewProps } from "../primitives/View";
import { defaultFilterOption } from "./ComboboxListbox";
import { InputSearch, type InputSearchLabelProps } from "./InputSearch";
import { ListboxOption } from "./ListboxOption";
import { ListboxSections } from "./ListboxSections";
import { SearchListOptionEnd } from "./SearchListOptionEnd";
import type { SelectItem, SelectOption } from "./Select.shared";
import { isComposingKey } from "./isComposingKey";
import {
  filterListboxSections,
  listboxSectionsOptions,
  toListboxSections,
} from "./selectItems";
import { useSearchHighlight } from "./useSearchHighlight";

const isWeb = Platform.OS === "web";

// `listbox` is missing from react-native's `Role`; native ignores it.
const listboxRole = "listbox" as string as ViewProps["role"];

export interface SearchListProps<
  TOption extends SelectOption = SelectOption,
> extends Pick<
  InputSearchLabelProps,
  "autoFocus" | "clearLabel" | "expectedDurationMs" | "pending" | "placeholder"
> {
  /** Names the field and its list. */
  "aria-label": string;
  /**
   * Options, and groups of options under a header, as `Select` takes them. An
   * option may carry more than a `SelectOption`: `renderOption`,
   * `filterOption` and `onSelect` receive it whole.
   */
  options: SelectItem<TOption>[];
  /** Called with the option pressed, or highlighted when Enter is. */
  onSelect: (option: TOption) => void;
  /** Controlled query. */
  query?: string;
  /** Initial query, for uncontrolled usage. */
  defaultQuery?: string;
  /** Called as the query is typed, and with `""` when it is cleared. */
  onQueryChange?: (query: string) => void;
  /**
   * Called on Enter when there is no option to choose: a path or a URL typed
   * in full.
   */
  onSubmit?: (query: string) => void;
  /**
   * More options of this same query are on their way: the same spinner as
   * `pending`, and those already shown can be chosen. `pending` is for options
   * left from the previous query, which Enter does not choose.
   */
  pendingMore?: boolean;
  /**
   * Defaults to a case-insensitive substring of the label. Return `true` for
   * options the app already filtered (a server search).
   */
  filterOption?: (option: TOption, query: string) => boolean;
  /**
   * Draws an option in place of its label, as children of a horizontal row.
   * The label stays the option's accessible name.
   */
  renderOption?: (option: TOption) => ReactNode;
  /**
   * Drawn at the end of an option: a date, a count. The spinner of
   * `selectingValue` takes its place without moving the row, where it would sit
   * beside one drawn by `renderOption`. It is not part of the accessible name.
   */
  renderTrailing?: (option: TOption) => ReactNode;
  /** Where a label too long for its line is cut. Defaults to its `end`. */
  labelTruncation?: TextTruncation;
  /**
   * Position, across the options shown, where the highlight starts, and starts
   * again when the query changes. Defaults to the first. Web only, as the
   * highlight.
   */
  defaultHighlightedIndex?: number;
  /**
   * Value of the option whose choice is under way: it shows a spinner, and
   * nothing else can be chosen until it is `null` again, the other options
   * being dimmed.
   */
  selectingValue?: string | null;
  /**
   * The order of magnitude, in ms, `selectingValue` is expected to last on a fast
   * network, which paces its spinner. Defaults to 100, as on `Button`.
   */
  selectingExpectedDurationMs?: number;
  /** Shown in place of the options when there are none. Defaults to "No result". */
  emptyLabel?: string;
  /** In place of `emptyLabel`: an `EmptyState`, skeletons, a failed load. */
  emptyContent?: ReactNode;
  /** Between the field and the list: filters, the directory being listed. */
  children?: ReactNode;
  /** On the column of the field and its list, which shrinks to its parent. */
  className?: string;
  /** On what scrolls: a height that stays the same while typing. */
  listClassName?: string;
  ref?: Ref<ComponentRef<typeof RNTextInput>>;
}

interface PointerPosition {
  x: number;
  y: number;
}

function findRow(id: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
}

/**
 * Scrolls the list alone: `scrollIntoView` would move the page too, to a list
 * the user is not in.
 */
function revealInScroller(scroller: HTMLElement, row: HTMLElement): void {
  const frame = scroller.getBoundingClientRect();
  const { top, bottom } = row.getBoundingClientRect();
  if (top < frame.top) scroller.scrollTop -= frame.top - top;
  else if (bottom > frame.bottom) scroller.scrollTop += bottom - frame.bottom;
}

/**
 * An `InputSearch` above the options it filters, always in view: a project to
 * open, a session to switch to. Choosing acts, it holds no value. The field
 * keeps the focus on web, Up and Down moving a highlight that Enter chooses.
 */
export function SearchList<TOption extends SelectOption = SelectOption>({
  "aria-label": ariaLabel,
  options,
  onSelect,
  query: controlledQuery,
  defaultQuery = "",
  onQueryChange,
  onSubmit,
  filterOption = defaultFilterOption,
  renderOption,
  renderTrailing,
  labelTruncation = "end",
  defaultHighlightedIndex = 0,
  selectingValue = null,
  selectingExpectedDurationMs = 100,
  emptyLabel = "No result",
  emptyContent,
  children,
  className,
  listClassName,
  pending = false,
  pendingMore = false,
  ...inputProps
}: SearchListProps<TOption>): ReactNode {
  const listId = useId();
  const optionId = (index: number): string => `${listId}-option-${index}`;
  const [query = "", setQuery] = useControllableValue({
    value: controlledQuery,
    defaultValue: defaultQuery,
    onValueChange: onQueryChange,
  });
  const sections = filterListboxSections(toListboxSections(options), (option) =>
    filterOption(option, query),
  );
  const shownOptions = listboxSectionsOptions(sections);
  const hasOptions = shownOptions.length > 0;

  const { highlightedIndex, highlightedOption, settled, moveHighlight } =
    useSearchHighlight({
      options: shownOptions,
      query,
      pending,
      defaultIndex: defaultHighlightedIndex,
    });
  const highlightedId = highlightedOption
    ? optionId(highlightedIndex)
    : undefined;

  const scrollerRef = useRef<ComponentRef<typeof RNScrollView>>(null);
  useEffect(() => {
    if (!isWeb || highlightedId === undefined) return;
    const scroller = scrollerRef.current as unknown as HTMLElement | null;
    const row = findRow(highlightedId);
    // Under the pointer, a row cut by the edge would slide away from it.
    if (!scroller || !row || row.matches(":hover")) return;
    revealInScroller(scroller, row);
  }, [highlightedId, highlightedOption?.value]);

  const selecting = selectingValue !== null;
  const choose = (option: TOption): void => {
    if (!selecting) onSelect(option);
  };

  const submit = (submitted: string): void => {
    // The options of this query are still to come.
    if (!settled) return;
    // Native shows no highlight: its submit key takes the first option.
    const option = isWeb
      ? highlightedOption
      : shownOptions.find(({ disabled }) => !disabled);
    if (option) choose(option);
    else if (!hasOptions && !selecting && !pendingMore) onSubmit?.(submitted);
  };

  // react-native-web calls `onKeyPress` on keydown. Enter is `onSubmit`, which
  // native has too.
  const onKeyPress = (event: TextInputKeyPressEvent): void => {
    const { key, altKey, ctrlKey, metaKey, shiftKey } =
      event.nativeEvent as unknown as KeyboardEvent;
    if (key !== "ArrowDown" && key !== "ArrowUp") return;
    if (altKey || ctrlKey || metaKey || shiftKey) return;
    // An input method moves through its own candidates.
    if (isComposingKey(event.nativeEvent)) return;
    const enabledOptions = shownOptions.filter((option) => !option.disabled);
    const current = enabledOptions.findIndex(
      (option) => option.value === highlightedOption?.value,
    );
    if (current === -1) return;
    event.preventDefault();
    const step = key === "ArrowDown" ? 1 : enabledOptions.length - 1;
    const next = enabledOptions[(current + step) % enabledOptions.length];
    if (!next) return;
    moveHighlight(next);
    // The page too, for a list taller than it.
    findRow(optionId(shownOptions.indexOf(next)))?.scrollIntoView({
      block: "nearest",
    });
  };

  // The arrows scroll the rows under a still pointer, which browsers report as
  // a move: it would take the highlight back.
  const pointerRef = useRef<PointerPosition>(null);
  const onOptionPointerMove = (option: TOption, event: PointerEvent): void => {
    const { clientX: x, clientY: y } = event.nativeEvent;
    const last = pointerRef.current;
    pointerRef.current = { x, y };
    if (last === null || (last.x === x && last.y === y)) return;
    // The option being selected cannot be chosen again.
    if (selecting) return;
    if (!option.disabled && option.value !== highlightedOption?.value) {
      moveHighlight(option);
    }
  };

  const scrollerProps = {
    ref: scrollerRef,
    // A browser makes a scroller a Tab stop when nothing in it is one.
    tabIndex: -1,
  } as const;

  // Web only in effect, and mostly untyped by react-native.
  const comboboxProps = {
    role: "combobox",
    "aria-autocomplete": "list",
    "aria-haspopup": "listbox",
    "aria-expanded": hasOptions,
    "aria-controls": hasOptions ? listId : undefined,
    "aria-activedescendant": highlightedId,
  } as const;

  // A press leaves the focus in the field, on a header or a disabled row too.
  const listWebProps = {
    onMouseDown: (event: Pick<Event, "preventDefault">) => {
      event.preventDefault();
    },
  };

  const blockedState = (
    option: TOption,
  ): "selecting" | "dimmed" | undefined => {
    if (!selecting) return undefined;
    return option.value === selectingValue ? "selecting" : "dimmed";
  };

  const renderContent = (option: TOption): ReactNode => {
    const optionSelecting = option.value === selectingValue;
    const content = renderOption?.(option);
    const trailing = renderTrailing?.(option);
    if (!optionSelecting && !trailing) return content;
    return (
      <>
        {content ?? (
          <TruncatedText
            truncation={labelTruncation}
            className="min-w-0 flex-1 text-base text-sharp"
          >
            {option.label}
          </TruncatedText>
        )}
        <SearchListOptionEnd
          trailing={trailing}
          selecting={optionSelecting}
          expectedDurationMs={selectingExpectedDurationMs}
        />
      </>
    );
  };

  return (
    <View className={twMerge("min-h-0 shrink gap-sm", className)}>
      <InputSearch
        {...inputProps}
        {...comboboxProps}
        aria-label={ariaLabel}
        pending={pending || pendingMore}
        value={query}
        onValueChange={setQuery}
        onKeyPress={isWeb ? onKeyPress : undefined}
        onSubmit={submit}
      />
      {children}
      <ScrollView
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        className={twMerge("min-h-0 shrink", listClassName)}
        {...scrollerProps}
      >
        {hasOptions ? (
          <View
            role={listboxRole}
            nativeID={listId}
            aria-label={ariaLabel}
            // The dimmed options let the pointer through to it.
            className={twMerge("gap-xxs", selecting && "cursor-not-allowed")}
            {...listWebProps}
          >
            <ListboxSections
              sections={sections}
              renderOption={(option, index) => (
                <ListboxOption
                  key={option.value}
                  nativeID={optionId(index)}
                  tabIndex={-1}
                  option={option}
                  selected={false}
                  // Native has no keyboard to move it.
                  highlighted={isWeb ? index === highlightedIndex : false}
                  highlightTone="strong"
                  labelTruncation={labelTruncation}
                  blocked={blockedState(option)}
                  onPointerMove={(event) => {
                    onOptionPointerMove(option, event);
                  }}
                  onPress={() => {
                    choose(option);
                  }}
                >
                  {renderContent(option)}
                </ListboxOption>
              )}
            />
          </View>
        ) : (
          (emptyContent ?? (
            <Text role="status" className="px-m py-xs text-base text-muted">
              {emptyLabel}
            </Text>
          ))
        )}
      </ScrollView>
    </View>
  );
}
