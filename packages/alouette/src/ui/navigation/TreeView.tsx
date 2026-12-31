import { type ReactNode, useMemo } from "react";
import { twMerge } from "../../core/twMerge";
import { useControllableValues } from "../../core/useControllableValues";
import { Box } from "../containers/Box";
import {
  type SelectionGroupProps,
  useSelectionValue,
} from "../selection/SelectionContext";
import { TreeViewContextProvider } from "./TreeViewContext";
import { useTreeKeyboard } from "./useTreeKeyboard";

export interface TreeViewProps extends SelectionGroupProps {
  "aria-label"?: string;
  /** `TreeItem`s, nested in one another. */
  children: ReactNode;
  /** Controlled values of the expanded items. */
  expandedValues?: readonly string[];
  /** Initially expanded items, for uncontrolled usage. */
  defaultExpandedValues?: readonly string[];
  onExpandedValuesChange?: (values: string[]) => void;
  /**
   * On native, a screen reader expands an item through an action of its row,
   * read out with this name. Web announces the state from the role.
   */
  expandLabel?: string;
  /** The name of the native action collapsing an expanded item. */
  collapseLabel?: string;
  className?: string;
}

/**
 * A hierarchy the user expands and collapses, the WAI-ARIA tree pattern.
 *
 * Selection is optional. With a `value`, `defaultValue` or `onValueChange`,
 * pressing a row selects it and its caret expands it; without any, pressing the
 * row expands it.
 */
export function TreeView({
  value,
  defaultValue,
  onValueChange,
  expandedValues: controlledExpandedValues,
  defaultExpandedValues,
  onExpandedValuesChange,
  expandLabel = "Expand",
  collapseLabel = "Collapse",
  accent,
  disabled,
  children,
  className,
  ...props
}: TreeViewProps): ReactNode {
  const selection = useSelectionValue({
    value,
    defaultValue,
    onValueChange,
    disabled,
  });
  const [expandedValues, onToggle] = useControllableValues({
    values: controlledExpandedValues,
    defaultValues: defaultExpandedValues,
    onValuesChange: onExpandedValuesChange,
  });
  const selectable =
    value !== undefined ||
    defaultValue !== undefined ||
    onValueChange !== undefined;
  const context = useMemo(
    () => ({
      ...selection,
      selectable,
      expandedValues,
      onToggle,
      expandLabel,
      collapseLabel,
    }),
    [
      selection,
      selectable,
      expandedValues,
      onToggle,
      expandLabel,
      collapseLabel,
    ],
  );
  const treeRef = useTreeKeyboard({ onToggle });

  return (
    <TreeViewContextProvider value={context}>
      <Box
        ref={treeRef}
        role="tree"
        accent={accent}
        // Takes back the gap each row keeps under itself (see TreeItem).
        className={twMerge("-mb-xxs", className)}
        {...props}
      >
        {children}
      </Box>
    </TreeViewContextProvider>
  );
}
