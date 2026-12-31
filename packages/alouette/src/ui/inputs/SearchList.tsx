import {
  type ComponentRef,
  type ReactNode,
  type Ref,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  Platform,
  type PointerEvent,
  type TextInput as RNTextInput,
  type TextInputKeyPressEvent,
} from "react-native";
import { twMerge } from "../../core/twMerge";
import { useControllableValue } from "../../core/useControllableValue";
import { IndeterminateCircularProgress } from "../feedback/CircularProgress";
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
import type { SelectItem, SelectOption } from "./Select.shared";
import {
  filterListboxSections,
  listboxSectionsOptions,
  toListboxSections,
} from "./selectItems";

const isWeb = Platform.OS === "web";

// `listbox` is missing from react-native's `Role`; native ignores it.
const listboxRole = "listbox" as string as ViewProps["role"];

// A browser makes a scroller a Tab stop when nothing in it is one.
const scrollerProps = { tabIndex: -1 } as const;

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
   * Defaults to a case-insensitive substring of the label. Return `true` for
   * options the app already filtered (a server search).
   */
  filterOption?: (option: TOption, query: string) => boolean;
  /**
   * Draws an option in place of its label, as children of a horizontal row.
   * The label stays the option's accessible name.
   */
  renderOption?: (option: TOption) => ReactNode;
  /** Where a label too long for its line is cut. Defaults to its `end`. */
  labelTruncation?: TextTruncation;
  /**
   * Position, across the options shown, where the highlight starts, and starts
   * again when the query changes. Defaults to the first.
   */
  defaultHighlightedIndex?: number;
  /**
   * Value of the option whose choice is under way: it shows a spinner, and
   * nothing else can be chosen until it is `null` again.
   */
  busyValue?: string | null;
  /**
   * The order of magnitude, in ms, `busyValue` is expected to last on a fast
   * network, which paces its spinner. Defaults to 100, as on `Button`.
   */
  busyExpectedDurationMs?: number;
  /** Shown in place of the options when there are none. */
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

interface HighlightedOption {
  value: string;
  query: string;
}

interface PointerPosition {
  x: number;
  y: number;
}

/** The first option at or after `start` that can be chosen, else the first. */
function findStart(options: readonly SelectOption[], start: number): number {
  const index = options.findIndex(
    (option, position) => position >= start && !option.disabled,
  );
  return index === -1 ? options.findIndex((option) => !option.disabled) : index;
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
  labelTruncation = "end",
  defaultHighlightedIndex = 0,
  busyValue = null,
  busyExpectedDurationMs = 100,
  emptyLabel = "No results",
  emptyContent,
  children,
  className,
  listClassName,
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

  // The option rather than its index, and only for the query it was reached
  // in: a list refreshed under the highlight leaves it on the same option.
  const [highlighted, setHighlighted] = useState<HighlightedOption>();
  const highlightedPosition =
    highlighted?.query === query
      ? shownOptions.findIndex(
          (option) => option.value === highlighted.value && !option.disabled,
        )
      : -1;
  const highlightedIndex =
    highlightedPosition === -1
      ? findStart(shownOptions, defaultHighlightedIndex)
      : highlightedPosition;
  const highlightedOption = shownOptions[highlightedIndex];
  const highlightedId = highlightedOption
    ? optionId(highlightedIndex)
    : undefined;

  useEffect(() => {
    if (!isWeb || highlightedId === undefined) return;
    document
      .querySelector(`#${CSS.escape(highlightedId)}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [highlightedId, highlightedOption?.value]);

  const choose = (option: TOption): void => {
    if (busyValue === null) onSelect(option);
  };

  // react-native-web calls `onKeyPress` on keydown. Enter is `onSubmit`, which
  // native has too.
  const onKeyPress = (event: TextInputKeyPressEvent): void => {
    const { key, altKey, ctrlKey, metaKey, shiftKey } =
      event.nativeEvent as unknown as KeyboardEvent;
    if (key !== "ArrowDown" && key !== "ArrowUp") return;
    if (altKey || ctrlKey || metaKey || shiftKey) return;
    const enabledOptions = shownOptions.filter((option) => !option.disabled);
    const current = enabledOptions.findIndex(
      (option) => option.value === highlightedOption?.value,
    );
    if (current === -1) return;
    event.preventDefault();
    const step = key === "ArrowDown" ? 1 : enabledOptions.length - 1;
    const next = enabledOptions[(current + step) % enabledOptions.length];
    if (next) setHighlighted({ value: next.value, query });
  };

  // The arrows scroll the rows under a still pointer, which browsers report as
  // a move: it would take the highlight back.
  const pointerRef = useRef<PointerPosition>(null);
  const onOptionPointerMove = (option: TOption, event: PointerEvent): void => {
    const { clientX: x, clientY: y } = event.nativeEvent;
    const last = pointerRef.current;
    pointerRef.current = { x, y };
    if (last === null || (last.x === x && last.y === y)) return;
    if (!option.disabled && option.value !== highlightedOption?.value) {
      setHighlighted({ value: option.value, query });
    }
  };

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

  const renderContent = (option: TOption): ReactNode => {
    const busy = option.value === busyValue;
    const content = renderOption?.(option);
    if (!busy) return content;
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
        <IndeterminateCircularProgress
          loading
          aria-hidden
          size="xs"
          expectedDurationMs={busyExpectedDurationMs}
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
        value={query}
        onValueChange={setQuery}
        onKeyPress={isWeb ? onKeyPress : undefined}
        onSubmit={(submitted) => {
          if (highlightedOption) choose(highlightedOption);
          else if (busyValue === null) onSubmit?.(submitted);
        }}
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
            className="gap-xxs"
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
                  aria-busy={option.value === busyValue}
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
