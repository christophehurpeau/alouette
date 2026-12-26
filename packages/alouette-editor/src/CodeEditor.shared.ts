import type { CodeLanguage } from "./codeLanguage";
import type { EditorAnnotationProps } from "./useEditorAnnotations";

export interface CodeEditorProps extends EditorAnnotationProps {
  value: string;
  /** omitted for a read-only editor */
  onChange?: (value: string) => void;
  language: CodeLanguage;
  readOnly?: boolean;
  "aria-label": string;
  /** on the column holding the editor, which stretches to fill it */
  className?: string;
  /** read at mount, like `readOnly` */
  autoFocus?: boolean;
  /**
   * An offset in `value` to put the cursor at, and to focus. Applied when the
   * number changes (and at mount), never on a keystroke; `null` leaves the
   * selection alone.
   */
  cursor?: number | null;
  /** numbers the lines in a gutter; read at mount, like `readOnly` */
  lineNumbers?: boolean;
  /**
   * Takes the height of its parent and scrolls inside, rather than growing
   * with its content for the page to scroll: an editor that is the screen's
   * main content, beside a file tree. The parent gives it a bounded height.
   */
  fill?: boolean;
  /** ⌘S / Ctrl+S in the editor; unset, the key is the browser's */
  onSaveShortcut?: () => void;
}
