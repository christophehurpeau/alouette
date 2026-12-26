import { TextArea } from "alouette";
import type { ReactNode } from "react";
import type { CodeEditorProps } from "./CodeEditor.shared";

const noop = (): void => undefined;

/** CodeMirror needs a DOM, so native platforms get a plain `TextArea`. */
export function CodeEditor({
  value,
  onChange,
  readOnly = false,
  "aria-label": ariaLabel,
  autoFocus = false,
}: CodeEditorProps): ReactNode {
  return (
    <TextArea
      aria-label={ariaLabel}
      // oxlint-disable-next-line jsx-a11y/no-autofocus -- forwarded from the caller, as on web
      autoFocus={autoFocus}
      disabled={readOnly}
      value={value}
      onChangeText={onChange ?? noop}
    />
  );
}
