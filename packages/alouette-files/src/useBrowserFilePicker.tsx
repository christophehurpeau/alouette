import { useEffect, useRef } from "react";
import { candidateOfFile } from "./candidateOfFile";
import type { FilePicker, FilePickerParams } from "./filePicker.shared";

/** Web only: the browser's dialog, which only a file input opens. */
export function useBrowserFilePicker({
  accept,
  capacity,
  onPick,
  onClose,
}: FilePickerParams): FilePicker {
  const inputRef = useRef<HTMLInputElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // React has no `onCancel` on an input.
  useEffect(() => {
    const input = inputRef.current;
    const handleCancel = (): void => {
      onCloseRef.current();
    };
    input?.addEventListener("cancel", handleCancel);
    return () => {
      input?.removeEventListener("cancel", handleCancel);
    };
  }, []);

  return {
    busy: false,
    open: () => {
      inputRef.current?.click();
    },
    element: (
      <input
        ref={inputRef}
        hidden
        type="file"
        accept={accept?.join(",")}
        multiple={capacity > 1}
        onChange={({ currentTarget }) => {
          const candidates = [...(currentTarget.files ?? [])].map((file) =>
            candidateOfFile(file),
          );
          // Emptied, so the same file can be picked again once removed.
          currentTarget.value = "";
          onPick(candidates);
          onClose();
        }}
      />
    ),
  };
}
