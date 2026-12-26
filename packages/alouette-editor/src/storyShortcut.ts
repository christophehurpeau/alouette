/**
 * The `userEvent.keyboard` text pressing `key` with CodeMirror's `Mod`: Meta on
 * Apple platforms, Control elsewhere. Pressing both would type the letter on
 * Linux, where Meta binds nothing in the editor.
 */
export function modShortcut(key: string): string {
  // oxlint-disable-next-line node-js/no-unsupported-features/node-builtins -- the browser's
  const mod = /Mac|iPhone|iPad|iPod/u.test(navigator.platform)
    ? "Meta"
    : "Control";
  return `{${mod}>}${key}{/${mod}}`;
}
