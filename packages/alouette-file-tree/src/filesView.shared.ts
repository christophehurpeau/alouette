import type { Ref } from "react";
import type { FileTreeLabels, FileTreeProps } from "./fileTree.shared";

/** What the search field asks of the files under it. */
export interface FilesViewHandle {
  /** Moves the focus to the first result. */
  focusResults: () => void;
  /** The file Enter opens, never a disabled one. */
  getBestMatch: () => string | undefined;
}

export interface FilesViewProps
  extends
    Pick<
      FileTreeProps,
      | "decorations"
      | "onSelect"
      | "onSelectedPress"
      | "selectedPath"
      | "statusColors"
      | "statuses"
    >,
    Required<Pick<FileTreeProps, "initialExpansion">> {
  ref: Ref<FilesViewHandle>;
  /** Each once. */
  paths: readonly string[];
  /** Those the query matches. */
  matchingPaths: readonly string[];
  disabledPaths: ReadonlySet<string>;
  query: string;
  /** Escape was pressed among the results. */
  onQueryClear: () => void;
  labels: FileTreeLabels;
}
