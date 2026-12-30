import { Children, Fragment, type ReactNode, isValidElement } from "react";
import type { ViewStyle } from "react-native";

export type TableColumnAlign = "end" | "start";
export type TableSortDirection = "ascending" | "descending";

export interface TableColumnLayoutProps {
  /** Fixed width in px, padding included. Without it the column is flexible. */
  width?: number;
  /** Share of the width the fixed columns leave, 1 by default. */
  flex?: number;
  /**
   * Width in px a flexible column never goes under, 120 by default: past it,
   * the table scrolls sideways.
   */
  minWidth?: number;
  /** Side the header and every cell of the column sit on: `end` for numbers. */
  align?: TableColumnAlign;
}

export interface TableColumn {
  style: ViewStyle;
  align: TableColumnAlign;
  minWidth: number;
}

/** The `px-s` of a row on both sides. */
const rowPaddingPx = 24;

/**
 * One entry per column: fragments are opened, and what a condition leaves out
 * (`false`, `null`) takes no column, in the header as in the rows.
 */
export function flattenCells(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flattenCells(child.props.children)
      : [child],
  );
}

function resolveColumn({
  width,
  flex = 1,
  minWidth = 120,
  align = "start",
}: TableColumnLayoutProps): TableColumn {
  if (width !== undefined) {
    return {
      style: { width, flexGrow: 0, flexShrink: 0 },
      align,
      minWidth: width,
    };
  }
  return {
    style: { flexGrow: flex, flexShrink: 1, flexBasis: 0, minWidth },
    align,
    minWidth,
  };
}

/**
 * The columns, read off the props of the header's children. Read during the
 * render rather than registered from an effect, so that a prerendered page and
 * the first frame already line up.
 */
export function resolveTableColumns(headerChildren: ReactNode): TableColumn[] {
  return flattenCells(headerChildren).map((child) =>
    resolveColumn(
      isValidElement<TableColumnLayoutProps>(child) ? child.props : {},
    ),
  );
}

export function getTableMinWidth(columns: readonly TableColumn[]): number {
  return columns.reduce(
    (total, { minWidth }) => total + minWidth,
    rowPaddingPx,
  );
}

export function nextSortDirection(
  direction: TableSortDirection | undefined,
): TableSortDirection {
  return direction === "ascending" ? "descending" : "ascending";
}

/** The text of a cell holding only text (`{count} files`), else `undefined`. */
export function getCellText(children: ReactNode): string | undefined {
  const parts = Children.toArray(children);
  return parts.length > 0 &&
    parts.every((part) => typeof part === "string" || typeof part === "number")
    ? parts.join("")
    : undefined;
}
