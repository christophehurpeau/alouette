import { useEffect, useEffectEvent, useLayoutEffect, useRef } from "react";
import type {
  UseLightboxKeyboardParams,
  UseStepButtonsFocusParams,
} from "./useLightboxKeyboard";

/**
 * Left and Right step through the images, stopping at the ends as the buttons
 * do. On the document: a press on the image leaves the focus on nothing.
 */
export function useLightboxKeyboard({
  enabled,
  previousIndex,
  nextIndex,
  goTo,
}: UseLightboxKeyboardParams): void {
  const handleKeyDown = useEffectEvent((event: KeyboardEvent): void => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const target = event.key === "ArrowLeft" ? previousIndex : nextIndex;
    if (target !== undefined) goTo(target);
  });

  useEffect(() => {
    if (!enabled) return undefined;
    const onKeyDown = (event: KeyboardEvent): void => {
      handleKeyDown(event);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [enabled]);
}

/**
 * The button that reaches an end is disabled, and the browser drops the focus
 * out of the dialog: the other one takes it.
 */
export function useStepButtonsFocus({
  hasPrevious,
  hasNext,
  previousRef,
  nextRef,
}: UseStepButtonsFocusParams): void {
  const before = useRef({ hasPrevious, hasNext });
  useLayoutEffect(() => {
    const reachedFirst = before.current.hasPrevious && !hasPrevious;
    const reachedLast = before.current.hasNext && !hasNext;
    before.current = { hasPrevious, hasNext };

    const previous = previousRef.current as HTMLElement | null;
    const next = nextRef.current as HTMLElement | null;
    // Chrome has already moved it to the body, Firefox leaves it on the
    // disabled button.
    const isFocusLost = [document.body, previous, next, null].includes(
      document.activeElement as HTMLElement | null,
    );
    if (!isFocusLost) return;
    if (reachedFirst) next?.focus();
    if (reachedLast) previous?.focus();
  }, [hasPrevious, hasNext, previousRef, nextRef]);
}
