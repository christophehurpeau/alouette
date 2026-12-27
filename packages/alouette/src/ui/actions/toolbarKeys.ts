import type { RovingStep } from "../selection/rovingStep";

export type ToolbarOrientation = "horizontal" | "vertical";

const stepsByOrientation: Record<
  ToolbarOrientation,
  Partial<Record<string, RovingStep>>
> = {
  horizontal: { ArrowRight: 1, ArrowLeft: -1, Home: "first", End: "last" },
  vertical: { ArrowDown: 1, ArrowUp: -1, Home: "first", End: "last" },
};

/**
 * WAI-ARIA: a toolbar moves along its own axis only, so a control inside it
 * keeps the two other arrows (a radio group still selects with them).
 */
export function resolveToolbarStep(
  key: string,
  orientation: ToolbarOrientation,
): RovingStep | undefined {
  return stepsByOrientation[orientation][key];
}

export interface TextFieldCaret {
  value: string;
  /** Null for a field without a readable caret (`type="number"`, `"email"`). */
  selectionStart: number | null;
  selectionEnd: number | null;
}

/**
 * Whether a step typed in a text field leaves it. Home and End are always the
 * caret's, and so is an arrow while the caret has somewhere to go: only one
 * pressed at the end of the text moves on, without which the controls past the
 * field could not be reached. A caret that cannot be read never holds the
 * focus.
 */
export function leavesTextField(
  step: RovingStep,
  { value, selectionStart, selectionEnd }: TextFieldCaret,
): boolean {
  if (step === "first" || step === "last") return false;
  if (selectionStart === null || selectionEnd === null) return true;
  if (selectionStart !== selectionEnd) return false;
  return selectionStart === (step === 1 ? value.length : 0);
}
