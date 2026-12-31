import type { FileTree as FileTreeModel } from "@pierre/trees";

export const findRow = (
  model: FileTreeModel,
  path: string,
): HTMLElement | null =>
  model
    .getFileTreeContainer()
    ?.shadowRoot?.querySelector<HTMLElement>(
      `[role="treeitem"][data-item-path="${CSS.escape(path)}"]`,
    ) ?? null;

/**
 * The tree scrolls to where a row is in the layout: one drawn higher, for the
 * folders it is in, would be cut at the top.
 */
export const scrollRowIntoView = (row: HTMLElement): void => {
  const scroller = row.closest<HTMLElement>(
    "[data-file-tree-virtualized-scroll]",
  );
  if (!scroller) return;
  const hidden =
    scroller.getBoundingClientRect().top - row.getBoundingClientRect().top;
  if (hidden > 0) scroller.scrollTop -= hidden;
};
