import { useEffect, useRef } from "react";

/**
 * Hands the focus back, as the component unmounts, to what had it as it
 * mounted. react-native-web's `Modal` does it too, but notes the element once
 * its content has mounted: a field focused by then is what it would go back to.
 *
 * Call it before the hook that takes the focus.
 */
export function useFocusRestoration(enabled: boolean): void {
  // Noted once: `StrictMode` runs the effect again, the field focused by then.
  const previousRef = useRef<Element | null>(null);
  useEffect(() => {
    if (!enabled) return undefined;
    previousRef.current ??= document.activeElement;
    return () => {
      // Elsewhere, the focus was moved on purpose: a command opening a dialog.
      const active = document.activeElement;
      if (active === null || active === document.body) {
        (previousRef.current as HTMLElement | null)?.focus();
      }
    };
  }, [enabled]);
}
