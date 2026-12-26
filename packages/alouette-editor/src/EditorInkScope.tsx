import type { ReactNode } from "react";
import type { EditorInkScopeProps } from "./EditorInkScope.shared";

/** The inks are CSS variables of `editor.css`, web only: native renders the children alone. */
export function EditorInkScope({ children }: EditorInkScopeProps): ReactNode {
  return children;
}
