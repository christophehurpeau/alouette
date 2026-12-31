import type {
  FileTreeDecoration,
  FileTreeLabels,
  FileTreeStatus,
} from "./fileTree.shared";

export type FileStatusLabels = Pick<FileTreeLabels, FileTreeStatus>;

interface FileRowLabelParams {
  path: string;
  status: FileTreeStatus | undefined;
  decoration: FileTreeDecoration | undefined;
  labels: FileStatusLabels;
}

/** What a screen reader hears of a row: its path, its state, its decoration. */
export const getFileRowLabel = ({
  path,
  status,
  decoration,
  labels,
}: FileRowLabelParams): string =>
  [
    path,
    status && labels[status],
    decoration &&
      (decoration.label ?? decoration.parts.map(({ text }) => text).join("")),
  ]
    .filter(Boolean)
    .join(", ");
