import type { FocusTarget } from "./lostFocus";

export const focusTargetProps: object = { tabIndex: -1 };

export function getFocusedNode(): unknown {
  return document.activeElement;
}

/**
 * Focuses `target` when `previouslyFocused` has left the document and nothing
 * has taken the focus since.
 */
export function moveLostFocus(
  previouslyFocused: unknown,
  target: FocusTarget | null,
): void {
  if (!(previouslyFocused instanceof Element)) return;
  if (previouslyFocused.isConnected) return;
  const active = document.activeElement;
  if (active === null || active === document.body) target?.focus();
}
