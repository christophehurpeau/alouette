import type {
  FileTreeLabelsOption,
  FileTree as FileTreeModel,
  FileTreeRowDecoration,
  GitStatusEntry,
} from "@pierre/trees";
import type * as PierreTrees from "@pierre/trees/react";
import { type Density, useCurrentMode } from "alouette";
import {
  type ReactNode,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import { createSelectionSync } from "./createSelectionSync";
import type { FileTreeLabels, FileTreeProps } from "./fileTree.shared";
import { getNextExpandedFolders } from "./fileTreePaths";
import {
  fileTreeCss,
  fileTreeRowSizes,
  getFileTreeStyle,
  getStatusColor,
} from "./fileTreeStyle";
import type { FilesViewProps } from "./filesView.shared";
import { scrollRowIntoView } from "./rowScroll";

export interface FileTreeViewProps extends Omit<
  FilesViewProps,
  "matchingPaths"
> {
  trees: typeof PierreTrees;
  /** Read at mount. */
  density: Density;
}

const toGitStatus = (statuses: FileTreeProps["statuses"]): GitStatusEntry[] =>
  Object.entries(statuses ?? {}).map(([path, status]) => ({ path, status }));

const toTreeLabels = (labels: FileTreeLabels): FileTreeLabelsOption => ({
  gitStatusTitles: labels,
  containsGitStatusTitle: labels.containsChanges,
});

const getRowDecoration = (
  path: string,
  { decorations, statusColors }: FileTreeViewProps,
): FileTreeRowDecoration | null => {
  // A file can be named `constructor`.
  if (!decorations || !Object.hasOwn(decorations, path)) return null;
  const { parts, label } = decorations[path]!;
  return {
    text: parts.map(({ text }) => text).join(""),
    title: label,
    parts: parts.map(({ text, status }) => ({
      text,
      color: status && getStatusColor(status, statusColors),
    })),
  };
};

const hasSamePaths = (a: readonly string[], b: readonly string[]): boolean =>
  a === b ||
  (a.length === b.length && a.every((path, index) => path === b[index]));

/**
 * The model is created once, then fed through its methods. It selects what is
 * pressed, folders included, and several rows with a modifier: each time, the
 * selection is put back on the one file shown.
 */
export function FileTreeView(props: FileTreeViewProps): ReactNode {
  const {
    ref,
    trees: Trees,
    density,
    paths,
    statuses,
    decorations,
    selectedPath,
    initialExpansion,
    query,
    statusColors,
    labels,
  } = props;
  const mode = useCurrentMode();
  const latestRef = useRef(props);
  const appliedPathsRef = useRef(paths);
  const modelRef = useRef<FileTreeModel | null>(null);
  const selection = useMemo(() => createSelectionSync(), []);

  const { model } = Trees.useFileTree({
    paths,
    flattenEmptyDirectories: true,
    initialExpansion,
    density: density === "compact" ? "compact" : "default",
    itemHeight: fileTreeRowSizes[density].itemHeight,
    icons: { set: "standard", colored: false },
    unsafeCSS: fileTreeCss,
    fileTreeSearchMode: "hide-non-matches",
    labels: toTreeLabels(labels),
    gitStatus: toGitStatus(statuses),
    renderRowDecoration: ({ item }) =>
      item.kind === "file"
        ? getRowDecoration(item.path, latestRef.current)
        : null,
    onSearchChange: (value) => {
      if (value === null) latestRef.current.onQueryClear();
    },
    onSelectionChange: (selected) => {
      if (selection.isSyncing()) return;
      const { selectedPath: shownPath, onSelect } = latestRef.current;
      const pressed = selected.at(-1);
      const pressedFile =
        pressed !== undefined && appliedPathsRef.current.includes(pressed)
          ? pressed
          : null;
      // Once the model is done with the press. The pressed file stays selected
      // until the app renders it as `selectedPath`.
      queueMicrotask(() => {
        if (!modelRef.current) return;
        selection.select(
          modelRef.current,
          shownPath === undefined ? null : (pressedFile ?? shownPath),
        );
      });
      if (pressedFile !== null && pressedFile !== shownPath) {
        onSelect(pressedFile);
      }
    },
  });

  useEffect(() => {
    latestRef.current = props;
    modelRef.current = model;
  });

  useEffect(() => {
    const previousPaths = appliedPathsRef.current;
    if (hasSamePaths(previousPaths, paths)) return;
    const expandedFolders = getNextExpandedFolders({
      previousPaths,
      paths,
      expandedFolders: model.getExpandedPaths(),
      initialExpansion: latestRef.current.initialExpansion,
    });
    appliedPathsRef.current = paths;
    selection.run(() => {
      model.resetPaths(paths);
    });
    model.setExpandedPaths(expandedFolders);
    selection.show(model, latestRef.current.selectedPath ?? null);
  }, [model, selection, paths]);

  useEffect(() => {
    model.setGitStatus(toGitStatus(statuses));
    // Also repaints the rows, whose decorations have no setter.
    model.setLabels(toTreeLabels(labels));
  }, [model, statuses, decorations, statusColors, labels]);

  useEffect(() => {
    selection.show(model, selectedPath ?? null);
  }, [model, selection, selectedPath]);

  useEffect(() => selection.cancelScroll, [selection]);

  useEffect(() => {
    if (query !== model.getSearchValue()) model.setSearch(query || null);
  }, [model, query]);

  useImperativeHandle(
    ref,
    () => ({
      focusResults: () => {
        const row = model
          .getFileTreeContainer()
          ?.shadowRoot?.querySelector<HTMLElement>(
            '[role="treeitem"][tabindex="0"]',
          );
        if (!row) return;
        row.focus();
        scrollRowIntoView(row);
      },
      // The highlighted row, or the first file when it is a folder.
      getBestMatch: () => {
        const isFile = (path: string | null): path is string =>
          path !== null && appliedPathsRef.current.includes(path);
        const focusedPath = model.getFocusedPath();
        return isFile(focusedPath)
          ? focusedPath
          : model.getSearchMatchingPaths().find((path) => isFile(path));
      },
    }),
    [model],
  );

  return (
    <Trees.FileTree
      model={model}
      style={getFileTreeStyle(mode, density, statusColors)}
      // Captured: the tree stops the keys it handles.
      onKeyDownCapture={() => {
        // Once the tree has moved the focus, and scrolled to it by where it is
        // in the layout.
        requestAnimationFrame(() => {
          const row = model.getFileTreeContainer()?.shadowRoot?.activeElement;
          if (row instanceof HTMLElement) scrollRowIntoView(row);
        });
      }}
    />
  );
}
