import type { ReactNode } from "react";
import type { ReorderableDragScopeProps } from "./reorderableList.shared";

/** Web only: on native the rows are moved by their buttons. */
export function ReorderableDragScope({
  children,
}: ReorderableDragScopeProps): ReactNode {
  return children;
}
