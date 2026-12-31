import type { FileTree as FileTreeModel } from "@pierre/trees";
import { getAncestorFolders } from "./fileTreePaths";

export interface SelectionSync {
  /** Whether the selection is being set from here, which is not a press. */
  isSyncing: () => boolean;
  /** Runs what may change the selection without a press. */
  run: (change: () => void) => void;
  /** Leaves `path` alone selected, nothing for `null`. */
  select: (model: FileTreeModel, path: string | null) => void;
  /** Selects `path`, and brings it into view unless it already was selected. */
  show: (model: FileTreeModel, path: string | null) => void;
  cancelScroll: () => void;
}

/** Keeps the selection of the tree on the one file shown. */
export const createSelectionSync = (): SelectionSync => {
  let syncing = false;
  let scrollFrame: number | undefined;
  // Outlives a cancelled frame: an effect replayed by StrictMode asks again.
  let unrevealedPath: string | null = null;

  const run: SelectionSync["run"] = (change) => {
    syncing = true;
    try {
      change();
    } finally {
      syncing = false;
    }
  };

  const select: SelectionSync["select"] = (model, path) => {
    run(() => {
      for (const selected of model.getSelectedPaths()) {
        if (selected !== path) model.getItem(selected)?.deselect();
      }
      const item = path === null ? null : model.getItem(path);
      if (item && !item.isSelected()) item.select();
    });
  };

  const cancelScroll = (): void => {
    if (scrollFrame !== undefined) cancelAnimationFrame(scrollFrame);
    scrollFrame = undefined;
  };

  return {
    isSyncing: () => syncing,
    run,
    select,
    show: (model, path) => {
      const item = path === null ? null : model.getItem(path);
      const wasSelected = item?.isSelected() ?? false;
      select(model, path);
      if (wasSelected && path !== unrevealedPath) return;
      cancelScroll();
      unrevealedPath = item ? path : null;
      if (path === null || !item) return;
      model.setExpandedPaths([
        ...model.getExpandedPaths(),
        ...getAncestorFolders(path),
      ]);
      // Until it is laid out, the tree scrolls by an estimate of its height.
      scrollFrame = requestAnimationFrame(() => {
        unrevealedPath = null;
        model.scrollToPath(path, { focus: false, offset: "nearest" });
      });
    },
    cancelScroll,
  };
};
