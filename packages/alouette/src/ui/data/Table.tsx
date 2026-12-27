import { Children, type ReactNode, isValidElement, useId } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { twMerge } from "../../core/twMerge";
import { Box } from "../containers/Box";
import { ScrollView } from "../primitives/ScrollView";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { TableColumnsContextProvider } from "./TableContext";
import { TableHeader, type TableHeaderProps } from "./TableHeader";
import { getTableMinWidth, resolveTableColumns } from "./tableColumns";

export interface TableProps {
  /** Title above the table, which it names. */
  caption?: string;
  /** Names a table without a `caption`. */
  "aria-label"?: string;
  accent?: AccentOrNeutral;
  /** Classes of the frame, a `surface`: `surface-flat` inside a card. */
  className?: string;
  /** A `TableHeader`, then a `TableBody`. */
  children: ReactNode;
}

function getHeaderChildren(children: ReactNode): ReactNode {
  const header = Children.toArray(children).find(
    (child) =>
      isValidElement<TableHeaderProps>(child) && child.type === TableHeader,
  );
  if (!isValidElement<TableHeaderProps>(header)) {
    throw new Error(
      "Table needs a TableHeader as a direct child: the columns are read off it.",
    );
  }
  return header.props.children;
}

/**
 * Tabular data in a card: a header and rows whose cells line up in columns.
 * Each column is sized and aligned by its `TableColumnHeader`. Columns that do
 * not fit scroll sideways inside the frame.
 *
 * ARIA roles on views rather than `<table>` elements: the columns are then laid
 * out the same way on native, which has no table layout, and a row can be
 * wrapped (`HeldListItem`, `PresenceList`) without breaking the markup.
 */
export function Table({
  caption,
  "aria-label": ariaLabel,
  accent,
  className,
  children,
}: TableProps): ReactNode {
  const captionId = useId();
  const columns = resolveTableColumns(getHeaderChildren(children));

  return (
    <TableColumnsContextProvider value={columns}>
      <Box
        accent={accent}
        className={twMerge(
          "surface",
          // A browser lets the keyboard focus a scroller that holds no control.
          // The frame wears its ring: the rows would cover one drawn inside.
          // Its ink is there at rest: the surface transitions its colors, and
          // the ring would fade in from the text color.
          "web:outline-accent web:has-[>:focus-visible]:focus-ring",
          className,
          // After the caller's classes: the rows reach the edges whichever
          // surface utility replaces the default one.
          "p-0",
        )}
      >
        {caption === undefined ? null : (
          <Text
            id={captionId}
            className="font-body-bold text-base px-l pt-m pb-s"
          >
            {caption}
          </Text>
        )}
        <ScrollView
          horizontal
          className="grow-0 outline-solid outline-0"
          contentContainerClassName="w-full"
          contentContainerStyle={{ minWidth: getTableMinWidth(columns) }}
        >
          <View
            role="table"
            aria-label={ariaLabel}
            aria-labelledby={
              caption === undefined || ariaLabel !== undefined
                ? undefined
                : captionId
            }
            className="flex-1"
          >
            {children}
          </View>
        </ScrollView>
      </Box>
    </TableColumnsContextProvider>
  );
}
