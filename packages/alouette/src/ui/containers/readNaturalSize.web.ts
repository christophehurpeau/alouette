import type { ReadNaturalSizeParams } from "./readNaturalSize";

/**
 * react-native-web's `onLoad` comes with an event whose target is gone: the size
 * is read from the `<img>` it renders beside the background it paints.
 */
export function readNaturalSize({
  container,
  onRead,
}: ReadNaturalSizeParams): void {
  const image = (container as HTMLElement | null)?.querySelector("img");
  if (!image) {
    onRead(undefined);
    return;
  }
  const read = (): void => {
    const { naturalWidth: width, naturalHeight: height } = image;
    onRead(width > 0 && height > 0 ? { width, height } : undefined);
  };
  if (image.complete) {
    read();
    return;
  }
  image.addEventListener("load", read, { once: true });
  image.addEventListener("error", read, { once: true });
}
