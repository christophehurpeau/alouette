import { ImageBrokenRegularIcon } from "alouette-icons/phosphor-icons/ImageBroken";
import type { ReactNode } from "react";
import { Image } from "react-native";
import { Icon } from "../primitives/Icon";
import { View } from "../primitives/View";
import { useImageLoad } from "./useImageLoad";

export interface AvatarImageProps {
  src: string;
}

/**
 * Picture of an `Avatar`, passed as its `image`: a skeleton while it loads, a
 * broken picture when it cannot be. Never the initials, which stand for having
 * no picture at all.
 */
export function AvatarImage({ src }: AvatarImageProps): ReactNode {
  const { status, skeletonPhase, onLoad, onError } = useImageLoad(src);

  if (status === "failed") {
    return (
      <View className="size-full flex-center bg-lowered">
        {/* Fits the smallest avatar: the picture doesn't know its size. */}
        <Icon
          icon={<ImageBrokenRegularIcon />}
          size={16}
          className="text-muted"
        />
      </View>
    );
  }

  return (
    <>
      {status === "loading" ? (
        <View className="skeleton absolute inset-0 rounded-none" />
      ) : null}
      {/* Above the picture, which shows through as it goes. */}
      {skeletonPhase === "leaving" ? (
        <View className="absolute inset-0 bg-lowered animate-fade-out" />
      ) : null}
      <Image
        source={{ uri: src }}
        className="size-full"
        onLoad={onLoad}
        onError={onError}
      />
    </>
  );
}
