import { IndeterminateCircularProgress, View, useDensity } from "alouette";
import {
  type ReactNode,
  Suspense,
  lazy,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import { FileList } from "./FileList";
import { FileTreeView, type FileTreeViewProps } from "./FileTreeView";
import { StatusColorsScope } from "./StatusColorsScope";
import { hasFileAsFolder } from "./fileTreePaths";
import type { FilesViewHandle, FilesViewProps } from "./filesView.shared";

// The library is imported here, and not a module of this package: each entry
// is built as a single file, where only an external import can stay lazy.
const LazyFileTreeView = lazy(async () => {
  const trees = await import("@pierre/trees/react");
  return {
    default: (props: Omit<FileTreeViewProps, "trees">) => (
      <FileTreeView {...props} trees={trees} />
    ),
  };
});

export function FilesView({
  ref,
  paths,
  matchingPaths,
  ...props
}: FilesViewProps): ReactNode {
  const { disabledPaths } = props;
  const density = useDensity();
  const isTree = useMemo(() => !hasFileAsFolder(paths), [paths]);
  const treeRef = useRef<FilesViewHandle>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(
    ref,
    () => ({
      focusResults: () => {
        treeRef.current?.focusResults();
        listRef.current
          ?.querySelector<HTMLElement>(
            ':is([role="button"], button):not(:disabled)',
          )
          ?.focus();
      },
      getBestMatch: () =>
        treeRef.current?.getBestMatch() ??
        matchingPaths.find((path) => !disabledPaths.has(path)),
    }),
    [matchingPaths, disabledPaths],
  );

  if (!isTree) {
    return (
      <div
        ref={listRef}
        role="presentation"
        style={{ display: "contents" }}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || props.query === "") return;
          event.preventDefault();
          event.stopPropagation();
          props.onQueryClear();
        }}
      >
        <FileList
          paths={matchingPaths}
          statuses={props.statuses}
          decorations={props.decorations}
          disabledPaths={disabledPaths}
          selectedPath={props.selectedPath}
          statusColors={props.statusColors}
          labels={props.labels}
          onSelect={props.onSelect}
          onSelectedPress={props.onSelectedPress}
        />
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <View className="items-center py-m">
          <IndeterminateCircularProgress loading expectedDurationMs={100} />
        </View>
      }
    >
      <StatusColorsScope>
        <LazyFileTreeView
          // The height of the rows is read at mount.
          key={density}
          {...props}
          ref={treeRef}
          density={density}
          paths={paths}
        />
      </StatusColorsScope>
    </Suspense>
  );
}
