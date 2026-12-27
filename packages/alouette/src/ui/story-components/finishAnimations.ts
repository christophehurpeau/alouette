/**
 * For a `play` that measures what just opened: an entering panel is still
 * scaled and transparent. Loops (a spinner, a caret) keep running.
 */
export function finishAnimations(): void {
  for (const animation of document.getAnimations()) {
    const endTime = Number(animation.effect?.getComputedTiming().endTime);
    if (Number.isFinite(endTime)) animation.finish();
  }
}
