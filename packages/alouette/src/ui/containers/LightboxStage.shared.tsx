import type { ReactElement, ReactNode } from "react";
import { Pressable } from "react-native";
import { View } from "../primitives/View";

export interface LightboxStageProps {
  /** One element per image, each with a key. */
  images: ReactElement[];
  index: number;
  /** The user moved to another image from the stage itself (a swipe). */
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

/** The current image and its neighbors, which load ahead of a step. */
export function isMounted(imageIndex: number, index: number): boolean {
  return Math.abs(imageIndex - index) <= 1;
}

export interface LightboxPageProps {
  onClose: () => void;
  children: ReactNode;
}

/** An image over the backdrop, which closes the lightbox around it. */
export function LightboxPage({
  onClose,
  children,
}: LightboxPageProps): ReactNode {
  return (
    <View className="flex-1 sm:px-m">
      <Pressable
        aria-hidden
        focusable={false}
        tabIndex={-1}
        className="absolute inset-0"
        onPress={onClose}
      />
      {children}
    </View>
  );
}
