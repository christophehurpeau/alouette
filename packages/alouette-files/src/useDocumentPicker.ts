import { getDocumentAsync } from "expo-document-picker";
import type { FilePicker, FilePickerParams } from "./filePicker.shared";
import { useNativePicker } from "./useNativePicker";

export function useDocumentPicker({
  accept,
  capacity,
  ...callbacks
}: FilePickerParams): FilePicker {
  return useNativePicker({
    ...callbacks,
    pickFiles: async () => {
      // The system filters on MIME types only: an extension is checked on what
      // it returns.
      const filterable =
        accept !== undefined &&
        accept.length > 0 &&
        !accept.some((entry) => entry.startsWith("."));
      const { assets } = await getDocumentAsync({
        type: filterable ? [...accept] : "*/*",
        multiple: capacity > 1,
      });
      return (assets ?? []).map(({ name, size, mimeType, uri }) => ({
        name,
        size,
        mimeType,
        uri,
      }));
    },
  });
}
