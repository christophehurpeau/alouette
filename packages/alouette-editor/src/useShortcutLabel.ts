import { useSyncExternalStore } from "react";

const subscribe = () => (): void => undefined;

/** As CodeMirror tells which key `Mod` is. */
// oxlint-disable-next-line node-js/no-unsupported-features/node-builtins -- the browser's
const isApple = (): boolean => /Mac|iPhone|iPad|iPod/u.test(navigator.platform);

const isAppleOnServer = (): boolean => false;

/** Appends a shortcut to a label, worded for the platform: "Bold (⌘B)", "Bold (Ctrl+B)". */
export function useShortcutLabel(): (
  label: string,
  key: string,
  modifiers?: { shift?: boolean },
) => string {
  const apple = useSyncExternalStore(subscribe, isApple, isAppleOnServer);
  return (label, key, { shift = false } = {}) => {
    const modifiers = apple
      ? `⌘${shift ? "⇧" : ""}`
      : `Ctrl+${shift ? "Shift+" : ""}`;
    return `${label} (${modifiers}${key})`;
  };
}
