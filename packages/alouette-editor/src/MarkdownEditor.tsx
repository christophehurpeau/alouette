import type { ReactNode } from "react";
import { EditorTextArea } from "./EditorTextArea";
import type { MarkdownEditorProps } from "./MarkdownEditor.shared";

export function MarkdownEditor({
  value,
  onChange,
  onBlur,
  readOnly,
  disabled,
  invalid,
  autoFocus,
  className,
  ref,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  "aria-required": ariaRequired,
}: MarkdownEditorProps): ReactNode {
  return (
    <EditorTextArea
      ref={ref}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      aria-describedby={ariaDescribedby}
      aria-required={ariaRequired}
      // oxlint-disable-next-line jsx-a11y/no-autofocus -- forwarded from the caller, as on web
      autoFocus={autoFocus}
      className={className}
      disabled={disabled}
      invalid={invalid}
      readOnly={readOnly}
      value={value}
      onBlur={onBlur}
      onChange={onChange}
    />
  );
}
