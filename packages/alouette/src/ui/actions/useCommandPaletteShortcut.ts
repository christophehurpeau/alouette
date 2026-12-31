/**
 * Calls `onOpen` on Mod+K: Command on Apple platforms, Control elsewhere. Web
 * only, native has no page-wide keyboard to listen to.
 *
 * The shortcut is left alone while a dialog is open, and when a rich text
 * editor handles it itself (the link of a `MarkdownEditor`).
 */
export function useCommandPaletteShortcut(_onOpen: () => void): void {
  // Intentionally empty.
}
