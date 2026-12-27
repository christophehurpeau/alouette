import { ImageBrokenRegularIcon } from "alouette-icons/phosphor-icons/ImageBroken";
import { type ComponentRef, type ReactNode, useRef, useState } from "react";
import {
  Image,
  type ImageRequireSource,
  type ImageURISource,
  type View as RNView,
} from "react-native";
import { tv } from "../../core/tv";
import { IndeterminateCircularProgress } from "../feedback/CircularProgress";
import { Icon } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { type Size, fitImage } from "./lightboxImageSize";
import { readNaturalSize } from "./readNaturalSize";

const expectedLoadDurationMs = 1000;

const lightboxImageVariants = tv({
  slots: {
    root: "flex-1 gap-s",
    frame: "flex-1 flex-center",
    loader: "absolute inset-0 flex-center animate-fade-in",
    picture: "transition-opacity duration-fade ease-standard",
    failure: "items-center gap-xs px-m",
    failureText: "max-w-[480px] text-center",
    caption: "max-w-[720px] self-center px-m text-center text-sm",
  },
  variants: {
    loaded: {
      true: { picture: "opacity-100" },
      false: { picture: "opacity-0" },
    },
  },
});

type LoadResult =
  | { status: "failed" }
  | { status: "loaded"; naturalSize: Size | undefined };

interface LightboxPictureProps {
  source: ImageRequireSource | ImageURISource;
  alt: string;
  failedLabel: string;
}

function LightboxPicture({
  source,
  alt,
  failedLabel,
}: LightboxPictureProps): ReactNode {
  const [frame, setFrame] = useState<Size>();
  const [result, setResult] = useState<LoadResult>();
  const pictureRef = useRef<ComponentRef<typeof RNView>>(null);
  const naturalSize =
    result?.status === "loaded" ? result.naturalSize : undefined;
  const styles = lightboxImageVariants({
    loaded: frame !== undefined && result?.status === "loaded",
  });

  return (
    <View
      pointerEvents="box-none"
      className={styles.frame()}
      onLayout={({ nativeEvent: { layout } }) => {
        setFrame({ width: layout.width, height: layout.height });
      }}
    >
      {result?.status === "failed" ? (
        <View className={styles.failure()}>
          <Icon
            icon={<ImageBrokenRegularIcon />}
            size={48}
            className="text-muted"
          />
          <Text className={styles.failureText()}>{failedLabel}</Text>
          <Text className={styles.failureText({ class: "text-muted" })}>
            {alt}
          </Text>
        </View>
      ) : (
        <>
          {result ? null : (
            <View pointerEvents="none" className={styles.loader()}>
              <IndeterminateCircularProgress
                aria-hidden
                loading
                accent="neutral"
                size="sm"
                expectedDurationMs={expectedLoadDurationMs}
              />
            </View>
          )}
          <View
            ref={pictureRef}
            accessible
            role="img"
            aria-label={alt}
            className={styles.picture()}
            style={frame ? fitImage({ frame, naturalSize }) : undefined}
          >
            <Image
              source={source}
              resizeMode="contain"
              className="size-full"
              onLoad={({ nativeEvent }) => {
                readNaturalSize({
                  nativeEvent,
                  container: pictureRef.current,
                  onRead: (size) => {
                    setResult({ status: "loaded", naturalSize: size });
                  },
                });
              }}
              onError={() => {
                setResult({ status: "failed" });
              }}
            />
          </View>
        </>
      )}
    </View>
  );
}

export interface LightboxImageProps {
  /** As on react-native's `Image`: `{ uri }`, or a `require()`d asset. */
  source: ImageRequireSource | ImageURISource;
  /** What the image shows: its accessible name, and its text once it failed. */
  alt: string;
  /** Under the image, on two lines at most. */
  caption?: string;
  /** Shown above `alt` when the image cannot be loaded. */
  failedLabel?: string;
}

/** One image of a `Lightbox`. */
export function LightboxImage({
  source,
  alt,
  caption,
  failedLabel = "The image could not be loaded",
}: LightboxImageProps): ReactNode {
  const styles = lightboxImageVariants();
  return (
    <View pointerEvents="box-none" className={styles.root()}>
      <LightboxPicture
        // Another source starts over from the loader.
        key={typeof source === "number" ? source : source.uri}
        source={source}
        alt={alt}
        failedLabel={failedLabel}
      />
      {caption === undefined ? null : (
        <Text numberOfLines={2} className={styles.caption()}>
          {caption}
        </Text>
      )}
    </View>
  );
}
