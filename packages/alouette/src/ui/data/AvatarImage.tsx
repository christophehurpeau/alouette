import { ImageBrokenRegularIcon } from "alouette-icons/phosphor-icons/ImageBroken";
import { type ReactNode, useState } from "react";
import { Image } from "react-native";
import { Icon } from "../primitives/Icon";
import { View } from "../primitives/View";

export interface AvatarImageProps {
  src: string;
}

/**
 * Picture of an `Avatar`, passed as its `image`: a skeleton while it loads, a
 * broken picture when it cannot be. Never the initials, which stand for having
 * no picture at all.
 */
export function AvatarImage({ src }: AvatarImageProps): ReactNode {
  // With the `src` it is about: another one starts over from the skeleton.
  const [result, setResult] = useState<{ src: string; loaded: boolean }>();
  const current = result?.src === src ? result : undefined;

  if (current?.loaded === false) {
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
      {current ? null : (
        <View className="skeleton absolute inset-0 rounded-none" />
      )}
      <Image
        source={{ uri: src }}
        className="size-full"
        onLoad={() => {
          setResult({ src, loaded: true });
        }}
        onError={() => {
          setResult({ src, loaded: false });
        }}
      />
    </>
  );
}
