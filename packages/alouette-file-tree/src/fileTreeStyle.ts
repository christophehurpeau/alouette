import type { Density } from "alouette";
import type { CSSProperties } from "react";
import type { FileTreeProps, FileTreeStatus } from "./fileTree.shared";

type CustomProperties = CSSProperties & Record<`--${string}`, string>;

const statusInks: Record<FileTreeStatus, string> = {
  added: "var(--file-tree-success)",
  deleted: "var(--file-tree-danger)",
  ignored: "var(--color-muted)",
  modified: "var(--file-tree-info)",
  renamed: "var(--file-tree-warning)",
  untracked: "var(--file-tree-success)",
};

export const getStatusColor = (
  status: FileTreeStatus,
  statusColors: FileTreeProps["statusColors"],
): string => statusColors?.[status] ?? statusInks[status];

/** From a row to the next in the layout, in px: the tree virtualizes on it. */
export const fileTreeItemHeights: Record<Density, number> = {
  comfortable: 28,
  compact: 24,
};

/** alouette's tokens, under the names the tree reads through its shadow root. */
export const getFileTreeStyle = (
  mode: "dark" | "light",
  statusColors: FileTreeProps["statusColors"],
): CustomProperties => ({
  height: "100%",
  colorScheme: mode,
  // Between two files. A folder is twice as far, `xxs`, under what precedes it,
  // and touches its first file.
  "--file-tree-step": "calc(var(--spacing-xxs) / 2)",
  "--trees-bg-override": "transparent",
  "--trees-fg-override": "var(--color-sharp)",
  "--trees-fg-muted-override": "var(--color-muted)",
  "--trees-bg-muted-override": "var(--color-interactive-soft-hover)",
  "--trees-selected-bg-override": "var(--color-interactive-soft-active)",
  "--trees-selected-fg-override": "var(--color-sharp)",
  "--trees-border-color-override": "var(--color-border-muted)",
  "--trees-indent-guide-bg-override": "var(--color-border-muted)",
  "--trees-focus-ring-width-override": "2px",
  "--trees-focus-ring-offset-override": "-2px",
  "--trees-accent-override": "var(--file-tree-accent)",
  "--trees-focus-ring-color-override": "var(--file-tree-accent)",
  "--trees-status-added-override": getStatusColor("added", statusColors),
  "--trees-status-deleted-override": getStatusColor("deleted", statusColors),
  "--trees-status-ignored-override": getStatusColor("ignored", statusColors),
  "--trees-status-modified-override": getStatusColor("modified", statusColors),
  "--trees-status-renamed-override": getStatusColor("renamed", statusColors),
  "--trees-status-untracked-override": getStatusColor(
    "untracked",
    statusColors,
  ),
  "--trees-font-family-override": "var(--font-body)",
  "--trees-font-size-override": "var(--text-sm)",
  "--trees-border-radius-override": "var(--radius-xs)",
  "--trees-scrollbar-thumb-override": "var(--color-border-sharp)",
  // The rows give the scrollbar its room out of it, and stay centered.
  "--trees-padding-inline-override": "var(--spacing-xs)",
});

/**
 * What no variable of the tree sets. The name of a file is cut before its
 * decoration, whose numbers would read wrong. The ring is the keyboard's only;
 * while the search field holds the focus, the row Enter opens is highlighted as
 * an option is. A `scrollbar-color` inherited from the page would replace the
 * tree's thin scrollbar by the system's.
 */
export const fileTreeCss = `
[data-type="item"] {
  flex: none;
  height: calc(var(--trees-row-height) - var(--file-tree-step));
  min-height: 0 !important;
  margin-bottom: var(--file-tree-step);
}
[data-type="item"][data-item-type="folder"] {
  margin-block: var(--file-tree-step) 0;
}
[data-item-section="spacing-item"] {
  height: auto;
  align-self: stretch;
  margin-block: calc(var(--file-tree-step) * -1);
  pointer-events: none;
}
:host(:hover) [data-item-section="spacing-item"] {
  opacity: 1;
}
[data-item-section="decoration"] {
  flex: none;
  max-width: 60%;
  margin-inline-start: auto;
}
[data-item-section="decoration"] > span {
  white-space: pre;
}
[data-item-section="git"] {
  font-family: var(--font-body-bold);
}
[data-type="item"][data-item-focused="true"]:not(:focus-visible)::before {
  outline: none;
}
[data-type="item"][data-item-focused="true"]:not(:focus, [data-item-selected="true"], [data-disabled="true"]) {
  background-color: var(--trees-bg-muted);
}
[data-type="item"][data-disabled="true"] {
  opacity: 0.7;
  cursor: not-allowed;
}
[data-type="item"][data-disabled="true"]:not([data-item-selected="true"]) {
  background-color: transparent;
}
[data-file-tree-virtualized-scroll="true"] {
  scrollbar-color: auto;
}
`;
