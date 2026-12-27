import type { ReactNode } from "react";
import { View } from "../primitives/View";
import { TableCellSlots } from "./TableContext";

export interface TableHeaderProps {
  /** One `TableColumnHeader` per column. */
  children: ReactNode;
}

/** The header row of a `Table`. */
export function TableHeader({ children }: TableHeaderProps): ReactNode {
  return (
    <View role="rowgroup">
      <View
        role="row"
        className="flex-row items-stretch min-h-control-md px-s bg-lowered"
      >
        <TableCellSlots>{children}</TableCellSlots>
      </View>
    </View>
  );
}
