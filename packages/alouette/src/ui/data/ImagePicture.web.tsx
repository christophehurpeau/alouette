import { type ReactNode, useLayoutEffect, useRef } from "react";
import { tv } from "../../core/tv";
import type { ImagePictureProps } from "./ImagePicture";

export type { ImageAsset, ImageSource } from "./ImagePicture";

const imagePictureVariants = tv({
  base: "absolute inset-0 size-full",
  variants: {
    fit: { cover: "object-cover", contain: "object-contain" },
    hidden: { true: "opacity-0" },
  },
});

export function ImagePicture({
  source,
  alt,
  fit,
  priority,
  hidden,
  onLoad,
  onError,
  onReady,
}: ImagePictureProps): ReactNode {
  const ref = useRef<HTMLImageElement>(null);

  // A cached or prerendered picture may have settled before React listens.
  useLayoutEffect(() => {
    const image = ref.current;
    if (!image?.complete) return undefined;
    if (image.naturalWidth > 0) {
      onReady();
      return undefined;
    }
    // Broken, or a picture with no size of its own: decoding tells them apart.
    let replaced = false;
    image.decode().then(
      () => {
        if (!replaced) onLoad();
      },
      () => {
        if (!replaced) onError();
      },
    );
    return () => {
      replaced = true;
    };
  }, [onLoad, onError, onReady]);

  return (
    <img
      ref={ref}
      alt={alt}
      // Before `src`, or the browser starts loading without them.
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      // An asset number is native's: a web bundler gives a URL.
      src={typeof source === "string" ? source : undefined}
      className={imagePictureVariants({ fit, hidden })}
      onLoad={onLoad}
      onError={onError}
    />
  );
}
