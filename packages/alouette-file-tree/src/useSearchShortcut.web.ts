import { useEffect, useSyncExternalStore } from "react";
import type { SearchShortcutParams } from "./useSearchShortcut.shared";

const subscribe = () => (): void => undefined;

// oxlint-disable-next-line node-js/no-unsupported-features/node-builtins -- the browser's
const isApple = (): boolean => /Mac|iPhone|iPad|iPod/u.test(navigator.platform);

const isAppleOnServer = (): boolean => false;

/** ⌘P on Apple platforms, where Ctrl+P moves the cursor of a text field; Ctrl+P elsewhere. */
const isSearchShortcut = ({
  altKey,
  ctrlKey,
  key,
  metaKey,
  shiftKey,
}: KeyboardEvent): boolean => {
  const hasModifier = isApple() ? metaKey && !ctrlKey : ctrlKey && !metaKey;
  return hasModifier && !altKey && !shiftKey && key.toLowerCase() === "p";
};

/** Focuses the field from anywhere on the page. Returns its `aria-keyshortcuts`. */
export function useSearchShortcut({
  enabled,
  inputRef,
}: SearchShortcutParams): string | undefined {
  const apple = useSyncExternalStore(subscribe, isApple, isAppleOnServer);

  useEffect(() => {
    if (!enabled) return undefined;
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (!isSearchShortcut(event)) return;
      event.preventDefault();
      event.stopPropagation();
      // react-native-web's ref is the input itself.
      const input = inputRef.current as unknown as HTMLInputElement | null;
      input?.focus();
      input?.select();
    };
    // Captured, ahead of the keymap of an editor holding the focus.
    globalThis.addEventListener("keydown", handleKeyDown, true);
    return () => {
      globalThis.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [enabled, inputRef]);

  if (!enabled) return undefined;
  return apple ? "Meta+P" : "Control+P";
}
