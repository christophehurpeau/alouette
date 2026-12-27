import { useState } from "react";
import type { FilePicker, FilePickerParams } from "./filePicker.shared";
import type { FileCandidate } from "./pickedFile";

interface UseNativePickerParams extends Pick<
  FilePickerParams,
  "onClose" | "onError" | "onPick"
> {
  /** Resolves with no file when the user closed the picker. */
  pickFiles: () => Promise<FileCandidate[]>;
}

export function useNativePicker({
  pickFiles,
  onPick,
  onClose,
  onError,
}: UseNativePickerParams): FilePicker {
  const [busy, setBusy] = useState(false);

  async function run(): Promise<void> {
    setBusy(true);
    try {
      onPick(await pickFiles());
    } finally {
      setBusy(false);
      onClose();
    }
  }

  return {
    busy,
    element: null,
    open: () => {
      const result = run();
      if (onError) result.catch(onError);
    },
  };
}
