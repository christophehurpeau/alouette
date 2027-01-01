import type { FilePickerLabels } from "./filePickerField.shared";
import { formatFileSize } from "./formatFileSize";

const fileNames = { one: "a file", another: "another file", many: "files" };
const imageNames = {
  one: "an image",
  another: "another image",
  many: "images",
};

/** In English, but for the decimals of a size. A field of one file says so. */
export function defaultFilePickerLabels(
  kind: "file" | "image",
  maxFiles: number | undefined,
  locale?: string,
): FilePickerLabels {
  const { one, another, many } = kind === "file" ? fileNames : imageNames;
  const single = maxFiles === 1;
  return {
    choose: `Choose ${single ? one : many}`,
    drop: single ? "or drop it here" : "or drop them here",
    replace: `Choose ${another}`,
    full: `No more ${many} can be added`,
    remove: (name) => `Remove ${name}`,
    dismiss: "Dismiss",
    refusedType: "Type not accepted",
    refusedFolder: "Folders cannot be added",
    refusedSize: (maxSize) => `Larger than ${maxSize}`,
    refusedCount: (max) =>
      max === 1
        ? `Only ${one} can be added`
        : `Only ${max} ${many} can be added`,
    fileSize: (bytes) => formatFileSize(bytes, locale),
  };
}
