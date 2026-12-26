import { TextArea } from "alouette";
import type { ReactNode } from "react";
import type { MarkdownEditorProps } from "./MarkdownEditor.shared";

const noop = (): void => undefined;

/**
 * CodeMirror needs a DOM, so native platforms get a plain `TextArea` over the
 * same props: no toolbar, no styling in place, but the same text in and out.
 */
export function MarkdownEditor({
  value,
  onChange,
  readOnly = false,
  "aria-label": ariaLabel,
  autoFocus = false,
}: MarkdownEditorProps): ReactNode {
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
