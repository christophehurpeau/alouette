import { CaretLeftRegularIcon } from "alouette-icons/phosphor-icons/CaretLeft";
import { CaretRightRegularIcon } from "alouette-icons/phosphor-icons/CaretRight";
import { DotsThreeRegularIcon } from "alouette-icons/phosphor-icons/DotsThree";
import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { tv } from "../../core/tv";
import { useControllableValue } from "../../core/useControllableValue";
import { IconButton } from "../actions/IconButton";
import { PressableBox } from "../actions/PressableBox";
import { Box } from "../containers/Box";
import { Icon } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { paginationCollapse, paginationItems } from "./paginationItems";

// The pages are `soft` pressables straight on the ground of the page, the
// current one `filled`, as the picked day of a Calendar. Not a SegmentedBar:
// its chips hold a fixed set of options, where the pages shown change with the
// current one, and an ellipsis would be a hole in its track.
// The numbered list and the summary are one tree switched by breakpoint
// classes, so a prerendered page is right at every width.
const paginationVariants = tv({
  slots: {
    frame: "flex-row items-center gap-xxs",
    list: "flex-row items-center gap-xxs",
    page: "flex-center h-control-md min-w-control-md rounded-full px-xs",
    label:
      "select-none text-base tabular-nums transition-[color] duration-fast ease-standard",
    ellipsis: "flex-center h-control-md w-control-md",
    ellipsisIcon: "text-muted",
    // Wraps rather than truncates: a longer wording ends on the numbers.
    summary:
      "shrink px-xs text-center text-base text-sharp tabular-nums web:text-balance",
  },
  variants: {
    current: {
      true: { label: "font-body-bold" },
      false: {},
    },
    disabled: { true: {}, false: {} },
    collapse: {
      none: {},
      sm: { list: "hidden sm:flex", summary: "sm:hidden" },
      md: { list: "hidden md:flex", summary: "md:hidden" },
      lg: { list: "hidden lg:flex", summary: "lg:hidden" },
    },
  },
  compoundVariants: [
    { current: true, disabled: false, class: { label: "text-on-accent" } },
    {
      current: false,
      disabled: false,
      class: {
        label:
          "text-muted group-hover:text-sharp group-focus-visible:text-sharp",
      },
    },
    { current: true, disabled: true, class: { label: "text-disabled-sharp" } },
    {
      current: false,
      disabled: true,
      class: { label: "text-disabled-muted" },
    },
    {
      disabled: true,
      class: {
        ellipsisIcon: "text-disabled-muted",
        summary: "text-disabled-sharp",
      },
    },
  ],
  defaultVariants: { current: false, disabled: false, collapse: "none" },
});

// On web the event is the click: with one of these keys the browser opens the
// link in a new tab or window, which canceling it would prevent.
function opensElsewhere(event: GestureResponderEvent): boolean {
  const { ctrlKey, metaKey, shiftKey } = event as Partial<
    Record<"ctrlKey" | "metaKey" | "shiftKey", boolean>
  >;
  return ctrlKey === true || metaKey === true || shiftKey === true;
}

export interface PaginationProps {
  /** Current page, from 1. */
  page?: number;
  /** Initial page for uncontrolled usage. */
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  pageCount: number;
  /** Pages shown on each side of the current one. */
  siblingCount?: number;
  /**
   * Destination of a page, which makes each one a real `<a href>` on web
   * (native ignores it). `onPageChange` then routes: the press cancels the
   * anchor's own navigation. Without `onPageChange` the anchor navigates on
   * web, and native does nothing.
   */
  getHref?: (page: number) => string;
  /**
   * `numbered` turns into `summary` ("3 of 12" between the two controls) on a
   * screen too narrow for its pages. Pass `summary` where the container is
   * narrow and the screen is not: a side panel, a card in a column.
   */
  variant?: "numbered" | "summary";
  accent?: AccentOrNeutral;
  disabled?: boolean;
  /** Names the navigation. */
  "aria-label"?: string;
  previousLabel?: string;
  nextLabel?: string;
  /** Accessible name of a page. Defaults to "Page 3". */
  pageLabel?: (page: number) => string;
  /** Text of the summary. Defaults to "3 of 12". */
  summaryLabel?: (page: number, pageCount: number) => string;
  className?: string;
}

/**
 * Moves between the pages of a paged list or table: previous, next, and the
 * pages around the current one.
 */
export function Pagination({
  page: controlledPage,
  defaultPage = 1,
  onPageChange,
  pageCount: pageCountProp,
  siblingCount = 1,
  getHref,
  variant = "numbered",
  accent,
  disabled = false,
  "aria-label": ariaLabel = "Pagination",
  previousLabel = "Previous page",
  nextLabel = "Next page",
  pageLabel = (page) => `Page ${page}`,
  summaryLabel = (page, count) => `${page} of ${count}`,
  className,
}: PaginationProps): ReactNode {
  const resolvedAccent = useAccentOrInheritedOrBrand(accent);
  const [value, setValue] = useControllableValue({
    value: controlledPage === undefined ? undefined : String(controlledPage),
    defaultValue: String(defaultPage),
    onValueChange: (next) => onPageChange?.(Number(next)),
  });
  // An empty list is still its first page, and a list that shrank under the
  // current page still has a last one to go back from.
  const pageCount = Math.max(1, pageCountProp);
  const page = Math.min(Math.max(1, Number(value)), pageCount);
  const collapse =
    variant === "summary"
      ? "none"
      : paginationCollapse({ pageCount, siblingCount });
  const styles = paginationVariants({ disabled, collapse });

  const linkProps = (target: number, isDisabled: boolean) => ({
    role: getHref === undefined ? ("button" as const) : ("link" as const),
    // A disabled Pressable never sees the press, so dropping the href is the
    // only thing that stops the browser from following the link anyway.
    href: isDisabled ? undefined : getHref?.(target),
    disabled: isDisabled,
    onPress:
      getHref !== undefined && onPageChange === undefined
        ? undefined
        : (event: GestureResponderEvent) => {
            if (getHref !== undefined) {
              if (opensElsewhere(event)) return;
              event.preventDefault();
            }
            setValue(String(target));
          },
  });

  return (
    <Box
      role="navigation"
      aria-label={ariaLabel}
      accent={resolvedAccent}
      className={styles.frame({ className })}
    >
      <IconButton
        variant="soft"
        icon={<CaretLeftRegularIcon />}
        aria-label={previousLabel}
        {...linkProps(page - 1, disabled || page === 1)}
      />
      {variant === "numbered" ? (
        <View role="list" className={styles.list()}>
          {paginationItems({ page, pageCount, siblingCount }).map((item) =>
            typeof item === "number" ? (
              <View key={item} role="listitem">
                <PressableBox
                  variant={item === page ? "filled" : "soft"}
                  aria-label={pageLabel(item)}
                  aria-current={item === page ? "page" : undefined}
                  // Native has no `aria-current`, and react-native-web ignores
                  // this: `aria-selected` is invalid on a link or a button.
                  accessibilityState={{ selected: item === page }}
                  className={styles.page()}
                  {...linkProps(item, disabled)}
                >
                  <Text className={styles.label({ current: item === page })}>
                    {item}
                  </Text>
                </PressableBox>
              </View>
            ) : (
              <View
                key={item}
                aria-hidden
                role="listitem"
                className={styles.ellipsis()}
              >
                <Icon
                  icon={<DotsThreeRegularIcon />}
                  size={20}
                  className={styles.ellipsisIcon()}
                />
              </View>
            ),
          )}
        </View>
      ) : null}
      {variant === "summary" || collapse !== "none" ? (
        <Text className={styles.summary()}>
          {summaryLabel(page, pageCount)}
        </Text>
      ) : null}
      <IconButton
        variant="soft"
        icon={<CaretRightRegularIcon />}
        aria-label={nextLabel}
        {...linkProps(page + 1, disabled || page === pageCount)}
      />
    </Box>
  );
}
