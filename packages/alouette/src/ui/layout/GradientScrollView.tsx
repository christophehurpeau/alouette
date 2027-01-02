import type { ComponentRef, ReactNode, Ref } from "react";
import {
  ScrollView as RNScrollView,
  type ScrollViewProps as RNScrollViewProps,
  View,
} from "react-native";
import type { Accent } from "../../core/AlouetteConfig";
import { AccentScope } from "../containers/AccentScope";
import { GradientBackground } from "./GradientBackground";

interface GradientScrollViewInnerProps extends RNScrollViewProps {
  children?: ReactNode;
  ref?: Ref<ComponentRef<typeof RNScrollView>>;
}

function GradientScrollViewInner({
  children,
  ...scrollViewProps
}: GradientScrollViewInnerProps): ReactNode {
  return (
    <RNScrollView {...scrollViewProps}>
      {/* Bands past each end of the content, in the gradient's end colors, so
          an overscroll bounce keeps showing the gradient instead of a gap. */}
      <View className="absolute inset-x-0 -top-[600px] h-[600px] bg-screen-gradient-start" />
      <View className="absolute inset-x-0 -bottom-[600px] h-[600px] bg-screen-gradient-end" />
      <GradientBackground />
      {children}
    </RNScrollView>
  );
}

export interface GradientScrollViewProps extends RNScrollViewProps {
  children?: ReactNode;
  /** Accent of the gradient and of the content. */
  accent: Accent;
  ref?: Ref<ComponentRef<typeof RNScrollView>>;
}

export function GradientScrollView({
  accent,
  children,
  ...scrollViewProps
}: GradientScrollViewProps): ReactNode {
  return (
    <AccentScope accent={accent}>
      <GradientScrollViewInner {...scrollViewProps}>
        {children}
      </GradientScrollViewInner>
    </AccentScope>
  );
}
