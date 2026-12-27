import type { ReactNode } from "react";
import type { FileCandidate } from "./pickedFile";

export interface FilePickerParams {
  accept?: readonly string[];
  /** How many files the picker lets the user choose. */
  capacity: number;
  onPick: (candidates: FileCandidate[]) => void;
  /** The picker is closed, whether files were chosen or not. */
  onClose: () => void;
  /** Unset, a picker that fails to open is an unhandled rejection. Native only. */
  onError?: (error: unknown) => void;
}

/** The system's picker, whichever the platform opens. */
export interface FilePicker {
  open: () => void;
  /** The picker is on screen, or copies what was chosen. Native only. */
  busy: boolean;
  /** What the picker needs in the tree. */
  element: ReactNode;
}
