export interface FocusTarget {
  focus: () => void;
}

/** Makes a text focusable from code, out of the Tab order. */
export const focusTargetProps: object = {};

/** Native has no keyboard focus to hand over: the alert is announced. */
export function getFocusedNode(): unknown {
  return null;
}

export function moveLostFocus(
  _previouslyFocused: unknown,
  _target: FocusTarget | null,
): void {}
