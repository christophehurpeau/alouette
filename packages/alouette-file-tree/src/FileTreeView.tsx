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
  type SyntheticEvent,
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
  fileTreeItemHeights,
  getFileTreeStyle,
  getStatusColor,
} from "./fileTreeStyle";
import type { FilesViewProps } from "./filesView.shared";
import { useAriaDisabledRows } from "./useAriaDisabledRows";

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

/** The path of the row an event comes from, through the shadow root. */
const getRowPath = (event: Event): string | undefined =>
  event
    .composedPath()
    .find(
      (target): target is HTMLElement =>
        target instanceof HTMLElement && target.dataset.itemPath !== undefined,
    )?.dataset.itemPath;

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
    disabledPaths,
    selectedPath,
    onSelectedPress,
    initialExpansion,
    query,
    statusColors,
    labels,
  } = props;
  const mode = useCurrentMode();
  const latestRef = useRef(props);
  const appliedPathsRef = useRef(paths);
  const modelRef = useRef<FileTreeModel | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const selection = useMemo(() => createSelectionSync(), []);

  const { model } = Trees.useFileTree({
    paths,
    flattenEmptyDirectories: true,
    initialExpansion,
    density: density === "compact" ? "compact" : "default",
    itemHeight: fileTreeItemHeights[density],
    icons: { set: "standard", colored: false },
    unsafeCSS: fileTreeCss,
    fileTreeSearchMode: "hide-non-matches",
    labels: toTreeLabels(labels),
    gitStatus: toGitStatus(statuses),
    renderRowDecoration: ({ item }) =>
      item.kind === "file"
        ? getRowDecoration(item.path, latestRef.current)
        : null,
    getRowAttributes: ({ kind, path }) =>
      kind === "file" && latestRef.current.disabledPaths.has(path)
        ? { "data-disabled": "true" }
        : null,
    onSearchChange: (value) => {
      if (value === null) latestRef.current.onQueryClear();
    },
    onSelectionChange: () => {
      if (selection.isSyncing()) return;
      // Once the model is done with the press, whose row it has then focused:
      // the order of the selection does not tell it, in a range.
      queueMicrotask(() => {
        if (!modelRef.current) return;
        const { selectedPath: shownPath = null, onSelect } = latestRef.current;
        const pressed = modelRef.current.getFocusedPath();
        // The app decides: what it renders as `selectedPath` is selected then.
        selection.select(modelRef.current, shownPath);
        if (
          pressed !== null &&
          pressed !== shownPath &&
          !latestRef.current.disabledPaths.has(pressed) &&
          appliedPathsRef.current.includes(pressed)
        ) {
          onSelect(pressed);
        }
      });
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
    // Also repaints the rows, whose decorations and attributes have no setter.
    model.setLabels(toTreeLabels(labels));
  }, [model, statuses, decorations, disabledPaths, statusColors, labels]);

  useEffect(() => {
    selection.show(model, selectedPath ?? null);
  }, [model, selection, selectedPath]);

  useEffect(() => selection.cancelScroll, [selection]);

  useAriaDisabledRows(frameRef);

  useEffect(() => {
    if (query !== model.getSearchValue()) model.setSearch(query || null);
  }, [model, query]);

  useImperativeHandle(
    ref,
    () => ({
      focusResults: () => {
        model
          .getFileTreeContainer()
          ?.shadowRoot?.querySelector<HTMLElement>(
            '[role="treeitem"][tabindex="0"]',
          )
          ?.focus();
      },
      // The highlighted row, or the first file to open when it is not one.
      getBestMatch: () => {
        const canOpen = (path: string | null): path is string =>
          path !== null &&
          appliedPathsRef.current.includes(path) &&
          !latestRef.current.disabledPaths.has(path);
        const focusedPath = model.getFocusedPath();
        return canOpen(focusedPath)
          ? focusedPath
          : model.getSearchMatchingPaths().find((path) => canOpen(path));
      },
    }),
    [model],
  );

  const reportSelectedPress = ({ nativeEvent }: SyntheticEvent): void => {
    const path = getRowPath(nativeEvent);
    if (path === undefined || path !== selectedPath) return;
    if (!disabledPaths.has(path)) onSelectedPress?.(path);
  };

  return (
    // The model says nothing of a press on the row already selected. Captured:
    // once the model has the press, `selectedPath` may be the row it selected.
    <div
      ref={frameRef}
      role="presentation"
      style={{ display: "contents" }}
      onClickCapture={reportSelectedPress}
      onKeyDownCapture={(event) => {
        // During a search, the tree takes Enter over: no click follows.
        if (event.key === "Enter" && query !== "") reportSelectedPress(event);
      }}
    >
      <Trees.FileTree
        model={model}
        style={getFileTreeStyle(mode, statusColors)}
      />
    </div>
  );
}
