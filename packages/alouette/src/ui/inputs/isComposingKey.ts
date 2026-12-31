/**
 * Web only: while an input method composes, the keys are its own. Safari ends
 * the composition before the key that validates or drops it, which only its 229
 * key code then tells apart.
 */
export function isComposingKey(nativeEvent: object): boolean {
  // oxlint-disable-next-line typescript/no-deprecated -- no other signal in Safari
  const { isComposing, keyCode } = nativeEvent as KeyboardEvent;
  return isComposing || keyCode === 229;
}
