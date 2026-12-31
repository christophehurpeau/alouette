import { createContext, use } from "react";
import type { SelectionContextValue } from "../selection/SelectionContext";

export interface TreeViewContextValue extends Pick<
  SelectionContextValue,
  "disabled" | "onSelect" | "value"
> {
  /** The tree holds a selected item, rather than only expanding. */
  selectable: boolean;
  expandedValues: readonly string[];
  onToggle: (value: string) => void;
  expandLabel: string;
  collapseLabel: string;
}

const TreeViewContext = createContext<TreeViewContextValue | undefined>(
  undefined,
);

export const TreeViewContextProvider = TreeViewContext.Provider;

export function useTreeViewContext(): TreeViewContextValue {
  const context = use(TreeViewContext);
  if (!context) {
    throw new Error("TreeItem must be rendered inside a TreeView.");
  }
  return context;
}

/** Depth of the items rendered here: 1 at the root of the tree. */
export const TreeLevelContext = createContext(1);
