/**
 * Puts `text` in the system's clipboard. Call it within the press: Safari
 * refuses a write that starts after an `await`, so a pending text goes in as a
 * promise rather than being awaited first.
 */
export async function writeToClipboard(
  text: Promise<string> | string,
): Promise<void> {
  // Missing outside a secure context, whatever its type says.
  const clipboard = window.navigator.clipboard as Clipboard | undefined;
  if (clipboard === undefined) {
    throw new Error(
      "The clipboard is not available: the page is not served over HTTPS",
    );
  }
  if (typeof text === "string") {
    await clipboard.writeText(text);
    return;
  }
  const blob = text.then((value) => new Blob([value], { type: "text/plain" }));
  // `text` first: when it rejects, its own error is the one to report, not the
  // one the browser makes of it.
  await Promise.all([
    text,
    clipboard.write([new ClipboardItem({ "text/plain": blob })]),
  ]);
}
