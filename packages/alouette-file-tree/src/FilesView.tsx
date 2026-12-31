import { type ReactNode, useImperativeHandle } from "react";
import { FileList } from "./FileList";
import type { FilesViewProps } from "./filesView.shared";

/** Native has no tree: the files are a flat list, each with its folder. */
export function FilesView({
  ref,
  matchingPaths,
  statuses,
  decorations,
  selectedPath,
  onSelect,
  statusColors,
  labels,
}: FilesViewProps): ReactNode {
  useImperativeHandle(
    ref,
    () => ({
      focusResults: () => undefined,
      getBestMatch: () => matchingPaths[0],
    }),
    [matchingPaths],
  );

  return (
    <FileList
      paths={matchingPaths}
      statuses={statuses}
      decorations={decorations}
      selectedPath={selectedPath}
      statusColors={statusColors}
      labels={labels}
      onSelect={onSelect}
    />
  );
}
