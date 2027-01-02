import type { Ref } from "react";
import type { EditorAnnotationProps } from "./useEditorAnnotations";

export interface EditorHandle {
  focus: () => void;
}

/** What `MarkdownEditor` and `CodeEditor` share. */
export interface EditorBaseProps extends EditorAnnotationProps {
  /**
   * The text. A value other than those `onChange` reported is applied as one
   * edit, which keeps the selection and the undo history around it, and is not
   * reported back. `\r\n` line breaks are kept, and count for one character in
   * every offset (`cursor`, `highlights`).
   */
  value: string;
  /** Typing only. Omitted for a read-only editor. */
  onChange?: (value: string) => void;
  /** The editor lost the focus. */
  onBlur?: () => void;
  /** The text can be selected and searched, not edited. */
  readOnly?: boolean;
  /** Neither edited nor focused, and dimmed, as a disabled `TextArea`. */
  disabled?: boolean;
  /** As on `TextArea`: danger border and `aria-invalid`. */
  invalid?: boolean;
  /** Accessible name, for an editor no visible label names. */
  "aria-label"?: string;
  /** Id of the visible label naming the editor, `FormItem`'s `labelId`. */
  "aria-labelledby"?: string;
  /**
   * Ids of the texts describing the editor, `FormItem`'s `describedBy`. Web
   * only in effect.
   */
  "aria-describedby"?: string;
  /** From `FormItem`'s render params. Web only in effect. */
  "aria-required"?: boolean;
  /** On the outer column, the toolbar of `MarkdownEditor` included. */
  className?: string;
  /** Focuses the editor when it mounts. */
  autoFocus?: boolean;
  /**
   * An offset in `value` to put the cursor at, and to focus. Applied when the
   * number changes (and at mount), never on a keystroke; `null` leaves the
   * selection alone.
   */
  cursor?: number | null;
  /** Numbers the lines in a gutter. */
  lineNumbers?: boolean;
  /**
   * Takes the height of its parent and scrolls inside, rather than growing with
   * its content for the page to scroll: an editor that is the main content of
   * its screen. The parent gives it a bounded height.
   */
  fill?: boolean;
  /**
   * Another version of the text, to show in place how `value` differs from it:
   * the lines only that version has, marked −, and those only `value` has,
   * marked +. Long unchanged runs are folded. Web only.
   */
  compareTo?: string;
  /** ⌘S / Ctrl+S in the editor; unset, the key is the browser's. */
  onSaveShortcut?: () => void;
  ref?: Ref<EditorHandle>;
}
