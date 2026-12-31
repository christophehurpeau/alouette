import { FlatList } from "alouette";
import type { ReactNode } from "react";
import { FileListRow } from "./FileListRow";
import type { FileTreeLabels, FileTreeProps } from "./fileTree.shared";
import { getOwn } from "./getOwn";
import { useRevealedRow } from "./useRevealedRow";

export interface FileListProps extends Pick<
  FileTreeProps,
  | "decorations"
  | "onSelect"
  | "paths"
  | "selectedPath"
  | "statusColors"
  | "statuses"
> {
  labels: FileTreeLabels;
}

/** One row per file, in the order given, where there is no tree. */
export function FileList({
  paths,
  statuses,
  decorations,
  selectedPath,
  onSelect,
  statusColors,
  labels,
}: FileListProps): ReactNode {
  const { listProps, onRowLayout, onRowPress } = useRevealedRow(
    paths,
    selectedPath ?? null,
  );

  return (
    <FlatList
      {...listProps}
      className="min-h-0 flex-1"
      contentContainerClassName="px-xs"
      keyboardShouldPersistTaps="handled"
      data={paths}
      keyExtractor={(path) => path}
      renderItem={({ item: path }) => (
        <FileListRow
          path={path}
          status={getOwn(statuses, path)}
          decoration={getOwn(decorations, path)}
          selected={path === selectedPath}
          statusColors={statusColors}
          labels={labels}
          onLayout={onRowLayout}
          onPress={() => {
            if (path === selectedPath) return;
            onRowPress(path);
            onSelect(path);
          }}
        />
      )}
    />
  );
}
