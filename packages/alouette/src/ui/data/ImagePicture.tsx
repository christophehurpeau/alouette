import type { ReactNode } from "react";
import { Image as RNImage } from "react-native";

/** What a bundler makes of an imported image file, on web. */
export interface ImageAsset {
  uri: string;
  width?: number;
  height?: number;
}

/**
 * A URL, or an image file of the app: `require("./cover.png")`, a number on
 * native and an {@link ImageAsset} or a URL on web.
 */
export type ImageSource = ImageAsset | number | string;

export interface ImagePictureProps {
  source: number | string;
  alt: string;
  fit: "contain" | "cover";
  priority: boolean;
  /** Not to be seen yet: it paints as it arrives, under a pulsing skeleton. */
  hidden: boolean;
  onLoad: () => void;
  onError: () => void;
  /** Loaded before the first paint, instead of `onLoad`. Web only. */
  onReady: () => void;
}

/** The picture itself, filling the box of an `Image`. */
export function ImagePicture({
  source,
  alt,
  fit,
  onLoad,
  onError,
}: ImagePictureProps): ReactNode {
  return (
    <RNImage
      source={typeof source === "string" ? { uri: source } : source}
      // `alt` alone makes even an unnamed picture a stop of the screen reader.
      {...(alt === "" ? { "aria-hidden": true } : { role: "img", alt })}
      // Not `object-*`, which react-native-css maps to expo-image's prop.
      resizeMode={fit}
      className="absolute inset-0 size-full"
      onLoad={onLoad}
      onError={onError}
    />
  );
}
