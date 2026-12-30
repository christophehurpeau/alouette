import { ImageBrokenRegularIcon } from "alouette-icons/phosphor-icons/ImageBroken";
import type { ReactNode } from "react";
import { twMerge } from "../../core/twMerge";
import { Icon } from "../primitives/Icon";
import { View } from "../primitives/View";
import { ImagePicture, type ImageSource } from "./ImagePicture";
import { useImageLoad } from "./useImageLoad";

export type { ImageAsset, ImageSource } from "./ImagePicture";

export interface ImageProps {
  /** Without one (`null`, `undefined`, an empty string), the fallback shows. */
  source: ImageSource | null | undefined;
  /**
   * What the picture shows, for who cannot see it: announced in its place, also
   * once it failed. An empty string marks a decorative picture, hidden from
   * assistive tech.
   */
  alt: string;
  /**
   * Width over height (`16 / 9`), known before the picture is loaded. An
   * `aspect-*` class does the same for a ratio known when writing the screen.
   */
  aspectRatio?: number;
  /** `cover` fills the box and crops the picture, `contain` shows all of it. */
  fit?: "contain" | "cover";
  /**
   * For a picture in view as the page opens: loaded at once, and painted as it
   * arrives. On web, any other loads as it comes near the viewport.
   */
  priority?: boolean;
  /**
   * Fills the box when the picture fails or is missing, in place of a broken
   * picture icon. It is announced as `alt`: nothing to press or to read in it.
   */
  fallback?: ReactNode;
  /**
   * Sizes the box (`w-*`, `h-*`, `aspect-*`) and rounds it. With no height nor
   * ratio, the box has no height.
   */
  className?: string;
}

function sourceKey(source: ImageProps["source"]): number | string | null {
  const key = typeof source === "object" ? source?.uri : source;
  return key === undefined || key === "" ? null : key;
}

/**
 * A picture of the content (a product, a cover, an attachment) in a box that
 * never changes size: a skeleton while it loads, the picture fading in, or a
 * fallback when it cannot be shown. The picture of a person or an account is an
 * `Avatar`.
 */
export function Image({
  source,
  alt,
  aspectRatio,
  fit = "cover",
  priority = false,
  fallback,
  className,
}: ImageProps): ReactNode {
  const src = sourceKey(source);
  const { status, skeletonPhase, ...listeners } = useImageLoad(src);
  const frameClassName = twMerge("overflow-hidden", className);
  const frameStyle = aspectRatio === undefined ? undefined : { aspectRatio };

  if (src === null || status === "failed") {
    return (
      <View
        {...(alt === ""
          ? { "aria-hidden": true }
          : { accessible: true, role: "img", "aria-label": alt })}
        className={frameClassName}
        style={frameStyle}
      >
        <View className="absolute inset-0">
          {fallback ?? (
            <View className="size-full flex-center bg-lowered">
              <Icon
                icon={<ImageBrokenRegularIcon />}
                size={32}
                className="text-muted"
              />
            </View>
          )}
        </View>
      </View>
    );
  }

  const skeleton = (
    <>
      {status === "loading" ? (
        <View className="skeleton absolute inset-0 rounded-none" />
      ) : null}
      {skeletonPhase === "leaving" ? (
        <View className="absolute inset-0 bg-lowered animate-fade-out" />
      ) : null}
    </>
  );

  return (
    <View className={frameClassName} style={frameStyle}>
      {/* Under a priority picture, which a prerendered page then shows before
          any script runs. Over the others, which show through as it goes. */}
      {priority ? skeleton : null}
      <ImagePicture
        key={src}
        source={src}
        alt={alt}
        fit={fit}
        priority={priority}
        hidden={status === "loading" && !priority}
        {...listeners}
      />
      {priority ? null : skeleton}
    </View>
  );
}
