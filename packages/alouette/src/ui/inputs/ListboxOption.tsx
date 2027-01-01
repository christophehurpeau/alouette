import { CheckRegularIcon } from "alouette-icons/phosphor-icons/Check";
import type { ComponentRef, ReactNode, Ref } from "react";
import {
  Pressable,
  type PressableProps,
  type View as RNView,
} from "react-native";
import { tv } from "../../core/tv";
import { Icon } from "../primitives/Icon";
import {
  type TextTruncation,
  TruncatedText,
} from "../primitives/TruncatedText";
import { View } from "../primitives/View";
import { CheckboxIndicator } from "../selection/CheckboxIndicator";
import type { SelectOption } from "./Select.shared";

// The background carries the cursor only: a row has no ground at rest and takes
// a fill as the cursor lands on it. That fill comes from the `interactive-soft-*`
// family — a tone of the popover's own surface rather than the accent — so the
// label keeps its color instead of flipping onto an accent ground, and an
// untouched list reads as rows on the surface. Selection shows as the check icon,
// so hovering the selected row never swaps its fill from one step to another.
const optionVariants = tv({
  slots: {
    row: [
      // `group` drives the checkbox of a multi-select row.
      "group flex-row items-center justify-between rounded-xs px-m py-control-inset min-h-control-md",
      "active:bg-interactive-soft-active",
      // The row's fill is the cursor, and the combobox input keeps the focus:
      // an outline here would ring a row the keyboard never lands on. A
      // zero-width one, because react-native-css drops `outline-style: none`
      // (`outline-none`) and leaves the browser's own ring in place.
      "outline-solid outline-0",
    ].join(" "),
    label: "flex-1 text-base text-sharp",
    check: "text-accent",
  },
  variants: {
    cursor: {
      // A listbox driving its cursor from JS owns both the pointer and the
      // keyboard position, so leaving CSS hover on would light a second row
      // while the arrow keys move elsewhere.
      rest: {},
      highlighted: { row: "bg-interactive-soft-hover" },
      // On the page itself, whose color the hover tone is in light mode.
      strongHighlighted: { row: "bg-interactive-soft-active" },
      hover: {
        row: "bg-interactive-soft-pressable hover:bg-interactive-soft-hover",
      },
    },
    // As a disabled `MenuItem`: the pressable's dimmed row, its ink on the
    // disabled tokens.
    disabled: {
      true: {
        row: "cursor-not-allowed opacity-70",
        label: "text-disabled-sharp",
        check: "text-disabled-muted",
      },
      false: {},
    },
    // The look of a pending `PressableBox`. The row being selected keeps its
    // ink, so that it stands out of the ones it holds back.
    blocked: {
      selecting: { row: "cursor-not-allowed" },
      dimmed: { row: "opacity-70" },
    },
    multiple: {
      true: { row: "gap-xs" },
      false: { row: "gap-xxs" },
    },
  },
  compoundVariants: [
    {
      cursor: "rest",
      blocked: "selecting",
      className: { row: "active:bg-transparent" },
    },
  ],
  defaultVariants: { cursor: "hover", disabled: false, multiple: false },
});

export type ListboxHighlightTone = "default" | "strong";

export interface ListboxOptionProps extends Omit<
  PressableProps,
  "children" | "disabled"
> {
  option: SelectOption;
  selected: boolean;
  /**
   * The row is one of several that can be selected: a checkbox takes the place
   * of the trailing check, so an unselected row shows it can be added.
   */
  multiple?: boolean;
  /** Drawn in place of the label, which stays the row's accessible name. */
  children?: ReactNode;
  /**
   * Position of a JS-driven cursor (downshift's `highlightedIndex`), which
   * replaces CSS hover. Left undefined, the row lights on hover.
   */
  highlighted?: boolean;
  /**
   * `strong` for a list that may sit on the page rather than in a panel, where
   * the default tone does not show.
   */
  highlightTone?: ListboxHighlightTone;
  /**
   * A choice is under way, and no other can be made: on this row
   * (`selecting`), or on another one (`dimmed`), which ignores the pointer.
   */
  blocked?: "selecting" | "dimmed";
  labelTruncation?: TextTruncation;
  ref?: Ref<ComponentRef<typeof RNView>>;
}

function cursorState(
  highlighted: boolean | undefined,
  tone: ListboxHighlightTone,
): "highlighted" | "hover" | "rest" | "strongHighlighted" {
  if (highlighted === undefined) return "hover";
  if (!highlighted) return "rest";
  return tone === "strong" ? "strongHighlighted" : "highlighted";
}

/** One `role="option"` row of a listbox, shared by `Select`, `FilterableSelect`, `InputTextAutocomplete` and `SearchList`. */
export function ListboxOption({
  option,
  selected,
  multiple = false,
  highlighted,
  highlightTone = "default",
  blocked,
  labelTruncation = "end",
  children,
  ...props
}: ListboxOptionProps): ReactNode {
  const disabled = option.disabled === true;
  const inert = disabled || blocked === "dimmed";
  const styles = optionVariants({
    cursor: cursorState(highlighted, highlightTone),
    disabled,
    blocked,
    multiple,
  });
  return (
    <Pressable
      role="option"
      // Custom content may hold more text than the label (an avatar's
      // initials), which would all run into the name.
      aria-label={children === undefined ? undefined : option.label}
      aria-busy={blocked === "selecting" ? true : undefined}
      {...props}
      // react-native-web's Pressable re-declares `aria-disabled` from its own
      // `disabled` prop, after the props it is spread, so it has to be
      // restated here — as does downshift's, which the spread carries.
      aria-disabled={inert}
      // downshift's `getItemProps` reports the *highlighted* row as
      // `aria-selected`; the cursor is already carried by
      // `aria-activedescendant`, so the actual selection wins here — otherwise
      // it would only be conveyed by the unlabelled check icon.
      aria-selected={selected}
      disabled={inert}
      className={styles.row()}
    >
      {children === undefined ? (
        <TruncatedText truncation={labelTruncation} className={styles.label()}>
          {option.label}
        </TruncatedText>
      ) : (
        <View className="min-w-0 flex-1 flex-row items-center gap-xs">
          {children}
        </View>
      )}
      {multiple ? (
        <CheckboxIndicator selected={selected} disabled={disabled} />
      ) : null}
      {selected && !multiple ? (
        <Icon
          icon={<CheckRegularIcon />}
          size={18}
          className={styles.check()}
        />
      ) : null}
    </Pressable>
  );
}
