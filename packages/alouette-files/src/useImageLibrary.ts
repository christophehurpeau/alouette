import {
  UIImagePickerPreferredAssetRepresentationMode,
  launchImageLibraryAsync,
} from "expo-image-picker";
import type { FilePicker, FilePickerParams } from "./filePicker.shared";
import { matchesAccept } from "./matchesAccept";
import { useNativePicker } from "./useNativePicker";

const nameOfUri = (uri: string): string => uri.slice(uri.lastIndexOf("/") + 1);

export function useImageLibrary({
  accept,
  capacity,
  ...callbacks
}: FilePickerParams): FilePicker {
  return useNativePicker({
    ...callbacks,
    pickFiles: async () => {
      const { assets } = await launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: capacity > 1,
        // 0 is the system's own maximum.
        selectionLimit: Number.isFinite(capacity) ? capacity : 0,
        orderedSelection: true,
        // An iPhone's photos are HEIC: a field that does not take them gets
        // them converted, rather than refusing every photo.
        preferredAssetRepresentationMode: matchesAccept(
          { name: "photo.heic", mimeType: "image/heic" },
          accept,
        )
          ? UIImagePickerPreferredAssetRepresentationMode.Automatic
          : UIImagePickerPreferredAssetRepresentationMode.Compatible,
      });
      return (assets ?? []).map(({ fileName, fileSize, mimeType, uri }) => ({
        name: fileName ?? nameOfUri(uri),
        size: fileSize,
        mimeType,
        uri,
      }));
    },
  });
}
