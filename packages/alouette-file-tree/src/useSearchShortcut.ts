import type { SearchShortcutParams } from "./useSearchShortcut.shared";

/** Native has no shortcut to listen to. */
export function useSearchShortcut(_: SearchShortcutParams): string | undefined {
  return undefined;
}
