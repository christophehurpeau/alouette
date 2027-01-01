import { ScrollView, Text, View } from "alouette";
import type { ReactNode } from "react";
import { use } from "react";
import { MarkdownContext } from "./MarkdownContext";
import { MarkdownInlines } from "./MarkdownInlines";
import { getInlineText } from "./document/getMarkdownText";
import type { ColumnMeasure } from "./document/measureColumns";
import { measureColumns } from "./document/measureColumns";
import type { MarkdownInline, MarkdownTableNode } from "./document/nodes";
import { markdownVariants } from "./markdownVariants";

const columnGap = 12;
const rowPadding = 12;
const characterWidth = 8.5;
/** The padding of a `code`. */
const wordPadding = 8;
const maxProseWidth = 136;
const maxWordWidth = 240;

const getWordWidth = ({ longestWord }: ColumnMeasure): number =>
  Math.min(longestWord * characterWidth + wordPadding, maxWordWidth);

/** Narrower, a column of prose has a word per line: the table scrolls. */
const getMinWidth = (column: ColumnMeasure): number =>
  Math.max(
    Math.min(column.weight * characterWidth, maxProseWidth),
    getWordWidth(column),
  );

interface TableRowProps {
  cells: readonly (readonly MarkdownInline[])[];
  header?: boolean;
  align: MarkdownTableNode["align"];
  columns: readonly ColumnMeasure[];
}

function TableRow({
  cells,
  header = false,
  align,
  columns,
}: TableRowProps): ReactNode {
  const { size, fitWidth } = use(MarkdownContext);
  return (
    <View role="row" className={markdownVariants({ header }).row()}>
      {columns.map((column, index) => (
        <Text
          key={`cell-${String(index)}`}
          role={header ? "columnheader" : "cell"}
          className={markdownVariants({
            size,
            header,
            align: align[index],
          }).cell()}
          // from the length of what the column holds
          style={{
            flexGrow: column.weight,
            flexShrink: 1,
            flexBasis: fitWidth ? getWordWidth(column) : 0,
            minWidth: fitWidth ? 0 : getMinWidth(column),
          }}
        >
          <MarkdownInlines nodes={cells[index] ?? []} />
        </Text>
      ))}
    </View>
  );
}

export interface MarkdownTableProps {
  node: MarkdownTableNode;
}

export function MarkdownTable({
  node: { header, rows, align },
}: MarkdownTableProps): ReactNode {
  const { fitWidth } = use(MarkdownContext);
  const columns = measureColumns(
    [header, ...rows].map((row) => row.map(getInlineText)),
  );
  const minWidth =
    columns.reduce((total, column) => total + getMinWidth(column), 0) +
    (columns.length - 1) * columnGap +
    2 * rowPadding;

  const table = (
    <View
      role="table"
      className="w-full"
      style={fitWidth ? undefined : { minWidth }}
    >
      <TableRow header cells={header} align={align} columns={columns} />
      {rows.map((cells, index) => (
        <TableRow
          key={`row-${String(index)}`}
          cells={cells}
          align={align}
          columns={columns}
        />
      ))}
    </View>
  );

  return (
    <View className="overflow-hidden rounded-sm border border-border-muted">
      {fitWidth ? (
        table
      ) : (
        <ScrollView horizontal contentContainerClassName="min-w-full">
          {table}
        </ScrollView>
      )}
    </View>
  );
}
