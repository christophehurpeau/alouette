import { ArrowUpRegularIcon } from "alouette-icons/phosphor-icons/ArrowUp";
import { CaretUpDownRegularIcon } from "alouette-icons/phosphor-icons/CaretUpDown";
import type { ReactNode } from "react";
import { Platform } from "react-native";
import { reportListGesture } from "../../core/listGesture";
import { tv } from "../../core/tv";
import { InteractiveBox } from "../containers/Box";
import { Icon } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { useTableColumn } from "./TableContext";
import {
  type TableColumnLayoutProps,
  type TableSortDirection,
  nextSortDirection,
} from "./tableColumns";

const tableColumnHeaderVariants = tv({
  slots: {
    // The full height of the row, around the shorter chip that shows the states.
    pressable: "group flex-1 py-xxs",
    chip: "rounded-xs bg-interactive-soft-pressable group-hover:bg-interactive-soft-hover group-active:bg-interactive-soft-active group-focus-visible:focus-ring-inset transition-[background-color] duration-fast ease-standard",
    content: "flex-1 items-center gap-xxs px-s",
    label: "shrink font-body-bold text-sm",
    icon: "shrink-0 transition-transform duration-fast ease-standard",
  },
  variants: {
    align: {
      start: { content: "flex-row" },
      // Reversed: the label ends where the numbers under it do, and the sort
      // icon stands before it.
      end: { content: "flex-row-reverse", label: "text-right" },
    },
    sorted: {
      true: { label: "text-sharp" },
      false: { label: "text-muted" },
    },
    descending: {
      true: { icon: "rotate-180" },
      false: { icon: "rotate-0" },
    },
  },
});

export interface TableColumnHeaderProps extends TableColumnLayoutProps {
  children?: string;
  /** Names a column whose header shows no text, such as a column of buttons. */
  "aria-label"?: string;
  /** The direction the rows are sorted in by this column, if they are. */
  sortDirection?: TableSortDirection;
  /**
   * Makes the header a button, and receives the direction to sort in. The
   * table sorts nothing: the app orders the rows it renders.
   */
  onSortChange?: (direction: TableSortDirection) => void;
  /** Read by native screen readers, which have no `aria-sort`. */
  ascendingLabel?: string;
  /** Read by native screen readers, which have no `aria-sort`. */
  descendingLabel?: string;
}

function getAriaSort(
  sortDirection: TableSortDirection | undefined,
  sortable: boolean,
): TableSortDirection | "none" | undefined {
  if (sortDirection !== undefined) return sortDirection;
  return sortable ? "none" : undefined;
}

/**
 * The header of one column, which sizes and aligns it. `width`, `flex`,
 * `minWidth` and `align` are read by `Table`, which hands them to every cell of
 * the column: a component wrapping this one takes them as its own props.
 */
export function TableColumnHeader({
  children,
  "aria-label": ariaLabel,
  sortDirection,
  onSortChange,
  ascendingLabel = "Sorted ascending",
  descendingLabel = "Sorted descending",
}: TableColumnHeaderProps): ReactNode {
  const { style, align } = useTableColumn();
  const styles = tableColumnHeaderVariants({
    align,
    sorted: sortDirection !== undefined,
    descending: sortDirection === "descending",
  });
  const content = (
    <>
      {children === undefined ? null : (
        <Text numberOfLines={1} className={styles.label()}>
          {children}
        </Text>
      )}
      {onSortChange === undefined && sortDirection === undefined ? null : (
        <View className={styles.icon()}>
          <Icon
            icon={
              sortDirection === undefined ? (
                <CaretUpDownRegularIcon />
              ) : (
                <ArrowUpRegularIcon />
              )
            }
            size={14}
            className={
              sortDirection === undefined ? "text-muted" : "text-sharp"
            }
          />
        </View>
      )}
    </>
  );
  const sortedLabel =
    sortDirection === "descending" ? descendingLabel : ascendingLabel;

  return (
    <View
      role="columnheader"
      aria-label={ariaLabel}
      style={style}
      // Untyped by react-native, web only in effect.
      {...{
        "aria-sort": getAriaSort(sortDirection, onSortChange !== undefined),
      }}
    >
      {onSortChange === undefined ? (
        <View className={styles.content()}>{content}</View>
      ) : (
        <InteractiveBox
          role="button"
          withFocusVisibleOutline={false}
          className={styles.pressable()}
          accessibilityValue={
            Platform.OS === "web" || sortDirection === undefined
              ? undefined
              : { text: sortedLabel }
          }
          onPress={() => {
            reportListGesture();
            onSortChange(nextSortDirection(sortDirection));
          }}
        >
          <View className={styles.chip({ className: styles.content() })}>
            {content}
          </View>
        </InteractiveBox>
      )}
    </View>
  );
}
