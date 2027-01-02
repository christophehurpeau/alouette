import type { ReactNode } from "react";
import { View } from "react-native";

export interface ScreenCenterLayoutProps {
  /** At the top. */
  header: ReactNode;
  /** Centered in the room the two others leave. */
  content: ReactNode;
  /** At the bottom. */
  footer: ReactNode;
}

/**
 * Sign-in, splash or empty-state frame: `header` at the top, `footer` at the
 * bottom and `content` centered in the space they leave. It fills its parent
 * (the content of a screen scroll container, the `main` of an `AppLayout`)
 * rather than the viewport, which would overflow by whatever chrome or padding
 * sits around it.
 */
export function ScreenCenterLayout({
  header,
  content,
  footer,
}: ScreenCenterLayoutProps): ReactNode {
  return (
    <View className="grow gap-xl">
      {header}
      <View className="grow flex-center">{content}</View>
      {footer}
    </View>
  );
}
