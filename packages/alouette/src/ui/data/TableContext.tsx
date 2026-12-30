import { type ReactNode, createContext, use } from "react";
import { type TableColumn, flattenCells } from "./tableColumns";

const TableColumnsContext = createContext<readonly TableColumn[] | undefined>(
  undefined,
);
const TableColumnContext = createContext<TableColumn | undefined>(undefined);

export const TableColumnsContextProvider = TableColumnsContext.Provider;

function useTableColumns(): readonly TableColumn[] {
  const columns = use(TableColumnsContext);
  if (!columns) {
    throw new Error(
      "TableHeader and TableRow must be rendered inside a Table.",
    );
  }
  return columns;
}

/** The column of the cell or header being rendered. */
export function useTableColumn(): TableColumn {
  const column = use(TableColumnContext);
  if (!column) {
    throw new Error(
      "TableCell and TableColumnHeader must be rendered inside a TableRow and a TableHeader, no more of them than the table has columns.",
    );
  }
  return column;
}

interface TableCellSlotsProps {
  children: ReactNode;
}

/** Hands each cell of a row its column, by position. */
export function TableCellSlots({ children }: TableCellSlotsProps): ReactNode {
  const columns = useTableColumns();
  return flattenCells(children).map((cell, index) => (
    // oxlint-disable-next-line react/no-array-index-key -- a column is its position
    <TableColumnContext key={index} value={columns[index]}>
      {cell}
    </TableColumnContext>
  ));
}
