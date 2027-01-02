/** A file's git state. */
export type FileTreeStatus =
  | "added"
  | "deleted"
  | "ignored"
  | "modified"
  | "renamed"
  | "untracked";

export interface FileTreeDecorationPart {
  text: string;
  /** Inks the text in the color of this status. */
  status?: FileTreeStatus;
}

/** A short text at the end of a file's row. */
export interface FileTreeDecoration {
  parts: readonly FileTreeDecorationPart[];
  /** Read by a screen reader in place of the text, and its tooltip on web. */
  label?: string;
}

export interface FileTreeLabels {
  /** The search field. */
  search: string;
  clearSearch: string;
  /** In place of the files when none matches the search. */
  noResult: string;
  /** The states, read with the name of the file. */
  added: string;
  deleted: string;
  ignored: string;
  modified: string;
  renamed: string;
  untracked: string;
  /** A folder holding a file with a state, on web. */
  containsChanges: string;
}

interface FileTreeBaseProps {
  /** The files, relative to the root, separated by `/`. Folders come from them. */
  paths: readonly string[];
  /** The state of each file that has one, by path. */
  statuses?: Readonly<Record<string, FileTreeStatus>>;
  /** What to write at the end of a file's row, by path. */
  decorations?: Readonly<Record<string, FileTreeDecoration>>;
  /**
   * The file shown elsewhere, `null` for none: its row is selected, and its
   * folders open to show it. Left out, a press selects nothing.
   */
  selectedPath?: string | null;
  /** A file was pressed. Not called for `selectedPath`, already shown. */
  onSelect: (path: string) => void;
  /**
   * The file of `selectedPath` was pressed again: in a diff, to bring it back to
   * its top. Pass the function given to `onSelect` to hear every press.
   */
  onSelectedPress?: (path: string) => void;
  /**
   * The files with nothing to open: dimmed, read as disabled, never passed to
   * `onSelect` nor `onSelectedPress`. The arrow keys still reach them in the tree.
   */
  disabledPaths?: readonly string[];
  /** Whether the folders start open or closed, on web. Read at mount. */
  initialExpansion?: "closed" | "open";
  /** `false` leaves out the search field, for a few files. */
  withSearch?: boolean;
  /**
   * On web, ⌘P (Ctrl+P outside a Mac) focuses the search from anywhere on the
   * page, in place of the browser's Print. For one tree on a screen.
   */
  withSearchShortcut?: boolean;
  /** Replaces the color of a status, taken from the theme by default. */
  statusColors?: Partial<Readonly<Record<FileTreeStatus, string>>>;
  /** Translates the tree, in English by default. */
  labels?: Partial<FileTreeLabels>;
}

export interface FileTreeLabelProps extends FileTreeBaseProps {
  /** Accessible name. Required without an `aria-labelledby`. */
  "aria-label": string;
  "aria-labelledby"?: never;
}

export interface FileTreeLabelledbyProps extends FileTreeBaseProps {
  "aria-label"?: never;
  /** Id of a visible title, in place of `aria-label`. */
  "aria-labelledby": string;
}

export type FileTreeProps = FileTreeLabelledbyProps | FileTreeLabelProps;
