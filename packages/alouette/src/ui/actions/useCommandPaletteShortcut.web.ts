import { useEffect, useEffectEvent } from "react";

function isShortcut(event: KeyboardEvent): boolean {
  if (event.key.toLowerCase() !== "k" || event.shiftKey || event.altKey) {
    return false;
  }
  // Not either of them: Control+K deletes to the end of the line on macOS.
  // oxlint-disable-next-line node-js/no-unsupported-features/node-builtins -- the browser's
  return /Mac|iPhone|iPad|iPod/u.test(navigator.platform)
    ? event.metaKey && !event.ctrlKey
    : event.ctrlKey && !event.metaKey;
}

export function useCommandPaletteShortcut(onOpen: () => void): void {
  const open = useEffectEvent(onOpen);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      // An editor bound the same keys.
      if (event.defaultPrevented || !isShortcut(event)) return;
      // The browser's own: the address bar, in some of them.
      event.preventDefault();
      if (document.querySelector('[aria-modal="true"]') === null) open();
    };
    // react-native-web's TextInput stops the key events it receives, which
    // then never reach the document but on their way down.
    const onKeyDownCapture = (event: KeyboardEvent): void => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        onKeyDown(event);
      }
    };
    document.addEventListener("keydown", onKeyDownCapture, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDownCapture, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);
}
