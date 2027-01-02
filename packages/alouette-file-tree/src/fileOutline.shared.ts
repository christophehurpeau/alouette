import type { SVGIconElement } from "alouette";
import type { FileTreeProps } from "./fileTree.shared";
import type { FileStatusLabels } from "./getFileRowLabel";

export interface FileOutlineFile {
  path: string;
  /** Listed, with nothing to open: its row cannot be pressed. */
  disabled?: boolean;
  /**
   * Sets its name in bold, for where to start. A screen reader is not told: a
   * decoration says it in words.
   */
  emphasized?: boolean;
}

export interface FileOutlineEntry extends FileOutlineFile {
  /** What is read with the file, a level below it: its tests, its stories. */
  nested?: readonly FileOutlineFile[];
}

export interface FileOutlineGroup {
  /** Tells the group from the others, and keeps it closed when they change. */
  id: string;
  title: string;
  /** Before the title. */
  icon?: SVGIconElement;
  /** A few words at the end of the row, such as a count. */
  description?: string;
  /** The folder the files are named from, left out of their rows. */
  folder?: string;
  /** In the order to show them. */
  files: readonly FileOutlineEntry[];
}

interface FileOutlineBaseProps extends Pick<
  FileTreeProps,
  "decorations" | "statusColors" | "statuses"
> {
  /** The groups of files, in the order to show them. */
  groups: readonly FileOutlineGroup[];
  /**
   * The file shown elsewhere, `null` for none: its row is selected, its group
   * opens, and on web the row is scrolled into view in the element that scrolls
   * around the outline.
   */
  selectedPath?: string | null;
  /** A file was pressed, `selectedPath` included: it may be scrolled away from its top. */
  onSelect: (path: string) => void;
  /**
   * Classes of the row of a group. On web, `sticky top-0 z-1` with the ground
   * the outline is on pins it over its files.
   */
  groupRowClassName?: string;
  /** Translates the states, in English by default. */
  labels?: Partial<FileStatusLabels>;
}

export interface FileOutlineLabelProps extends FileOutlineBaseProps {
  /** Accessible name. Required without an `aria-labelledby`. */
  "aria-label": string;
  "aria-labelledby"?: never;
}

export interface FileOutlineLabelledbyProps extends FileOutlineBaseProps {
  "aria-label"?: never;
  /** Id of a visible title, in place of `aria-label`. */
  "aria-labelledby": string;
}

export type FileOutlineProps =
  | FileOutlineLabelledbyProps
  | FileOutlineLabelProps;
