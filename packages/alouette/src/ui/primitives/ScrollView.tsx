import { styled } from "nativewind";
import type { ComponentRef, ComponentType, Ref } from "react";
import {
  ScrollView as RNScrollView,
  type ScrollViewProps as RNScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";

export interface ScrollViewProps extends RNScrollViewProps {
  ref?: Ref<ComponentRef<typeof RNScrollView>>;
}

interface StyledScrollViewProps {
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

export const ScrollView = styled(
  RNScrollView as unknown as ComponentType<StyledScrollViewProps>,
  {
    className: "style",
    contentContainerClassName: "contentContainerStyle",
  },
) as ComponentType<ScrollViewProps>;
