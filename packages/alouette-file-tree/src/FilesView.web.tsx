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
  const density = useDensity();
  const isTree = useMemo(() => !hasFileAsFolder(paths), [paths]);
  const treeRef = useRef<FilesViewHandle>(null);

  useImperativeHandle(
    ref,
    () => ({
      focusResults: () => {
        treeRef.current?.focusResults();
      },
      getBestMatch: () => treeRef.current?.getBestMatch() ?? matchingPaths[0],
    }),
    [matchingPaths],
  );

  if (!isTree) {
    return (
      <FileList
        paths={matchingPaths}
        statuses={props.statuses}
        decorations={props.decorations}
        selectedPath={props.selectedPath}
        statusColors={props.statusColors}
        labels={props.labels}
        onSelect={props.onSelect}
      />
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
