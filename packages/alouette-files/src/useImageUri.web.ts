import { useEffect, useState } from "react";
import type { PickedFile } from "./pickedFile";

/** What an image is shown from; `undefined` until there is one. */
export function useImageUri({ file, uri }: PickedFile): string | undefined {
  const [objectUrl, setObjectUrl] = useState<string>();

  // Made here rather than kept in the value, which has no end of life: an
  // object URL holds the file in memory until it is revoked.
  useEffect(() => {
    if (file === undefined) return undefined;
    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    return () => {
      URL.revokeObjectURL(url);
      setObjectUrl(undefined);
    };
  }, [file]);

  return file === undefined ? uri : objectUrl;
}
