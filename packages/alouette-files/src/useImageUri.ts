import type { PickedFile } from "./pickedFile";

/** What an image is shown from; `undefined` until there is one. */
export function useImageUri({ uri }: PickedFile): string | undefined {
  return uri;
}
