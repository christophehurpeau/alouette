import { TextArea } from "alouette";
import type { ComponentRef, ReactNode } from "react";
import { useImperativeHandle, useRef } from "react";
import type { EditorBaseProps } from "./editor.shared";

type EditorTextAreaProps = Pick<
  EditorBaseProps,
  | "aria-describedby"
  | "aria-label"
  | "aria-labelledby"
  | "aria-required"
  | "autoFocus"
  | "className"
  | "disabled"
  | "invalid"
  | "onBlur"
  | "onChange"
  | "readOnly"
  | "ref"
  | "value"
>;

/**
 * The editors on native, where CodeMirror has no DOM to live in: a plain
 * `TextArea` over the same props, the same text in and out.
 */
export function EditorTextArea({
  onChange,
  readOnly = false,
  autoFocus,
  ref,
  ...props
}: EditorTextAreaProps): ReactNode {
  const textAreaRef = useRef<ComponentRef<typeof TextArea>>(null);
  useImperativeHandle(
    ref,
    () => ({
      focus: () => {
        textAreaRef.current?.focus();
      },
    }),
    [],
  );
  return (
    <TextArea
      {...props}
      ref={textAreaRef}
      // oxlint-disable-next-line jsx-a11y/no-autofocus -- forwarded from the caller, as on web
      autoFocus={autoFocus}
      readOnly={readOnly || props.disabled === true}
      onChangeText={onChange}
    />
  );
}
