import type { ReactNode } from "react";
import { View } from "../primitives/View";

export interface TableBodyProps {
  /** `TableRow`s. */
  children?: ReactNode;
}

/** The rows of a `Table`, under its `TableHeader`. */
export function TableBody({ children }: TableBodyProps): ReactNode {
  return <View role="rowgroup">{children}</View>;
}
