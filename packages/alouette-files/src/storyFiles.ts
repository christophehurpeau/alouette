/** A file of `size` bytes, for the stories. */
export function textFile(name: string, type = "text/plain", size = 12): File {
  return new File(["a".repeat(size)], name, { type });
}

/** Files dragged from the desktop, which user-event does not play. */
export function dragFiles(
  type: "dragenter" | "dragleave" | "dragover" | "drop",
  target: Element,
  files: readonly File[],
): DragEvent {
  const dataTransfer = new DataTransfer();
  for (const file of files) dataTransfer.items.add(file);
  const event = new DragEvent(type, {
    bubbles: true,
    cancelable: true,
    dataTransfer,
  });
  target.dispatchEvent(event);
  return event;
}
