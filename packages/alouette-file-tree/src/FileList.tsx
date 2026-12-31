import { FlatList } from "alouette";
import type { ReactNode } from "react";
import { FileListRow } from "./FileListRow";
import type { FileTreeLabels, FileTreeProps } from "./fileTree.shared";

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

// A file can be named `constructor`.
const getOwn = <Value,>(
  values: Readonly<Record<string, Value>> | undefined,
  path: string,
): Value | undefined =>
  values && Object.hasOwn(values, path) ? values[path] : undefined;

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
  return (
    <FlatList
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
          onPress={() => {
            if (path !== selectedPath) onSelect(path);
          }}
        />
      )}
    />
  );
}
