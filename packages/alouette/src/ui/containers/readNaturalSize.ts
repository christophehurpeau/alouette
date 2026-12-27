import type { ComponentRef } from "react";
import type { View as RNView } from "react-native";
import type { Size } from "./lightboxImageSize";

export interface ReadNaturalSizeParams {
  /** Of the image's `onLoad`. */
  nativeEvent: { source: Size };
  /** The view around the image. */
  container: ComponentRef<typeof RNView> | null;
  onRead: (size: Size | undefined) => void;
}

/** The size of an image that has just loaded, `undefined` if it has none. */
export function readNaturalSize({
  nativeEvent: {
    source: { width, height },
  },
  onRead,
}: ReadNaturalSizeParams): void {
  onRead(width > 0 && height > 0 ? { width, height } : undefined);
}
