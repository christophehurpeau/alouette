import { styled } from "nativewind";
import type { ReactNode } from "react";
import {
  View as RNView,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
  useWindowDimensions,
} from "react-native";
import {
  type CarouselSlideFrameProps,
  type CarouselSlideProps,
  useCarouselSlideFrameProps,
} from "./CarouselSlide.shared";
import { useCarouselSlideContext } from "./CarouselSlideContext";
import { resolveSlideWidth } from "./carouselGeometry";

interface SlideFrameViewProps extends Omit<
  CarouselSlideFrameProps,
  "className"
> {
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

function SlideFrameView({
  style,
  children,
  ...props
}: SlideFrameViewProps): ReactNode {
  const {
    index,
    hidden,
    viewportWidth: measuredViewportWidth,
    onSlideLayout,
  } = useCarouselSlideContext();
  // Close enough for the first frame, until the carousel is measured.
  const { width: windowWidth } = useWindowDimensions();
  const viewportWidth = measuredViewportWidth ?? windowWidth;
  const width = StyleSheet.flatten(style)?.width;

  return (
    <RNView
      importantForAccessibility={hidden ? "no-hide-descendants" : "auto"}
      accessibilityElementsHidden={hidden}
      style={[style, { width: resolveSlideWidth(width, viewportWidth) }]}
      onLayout={({ nativeEvent }) => {
        const { x, width: laidOutWidth } = nativeEvent.layout;
        onSlideLayout(index, () => ({ x, width: laidOutWidth }));
      }}
      {...props}
    >
      {children}
    </RNView>
  );
}

const StyledSlideFrameView = styled(SlideFrameView, { className: "style" });

/** One page of a `Carousel`. */
export function CarouselSlide({
  children,
  ...props
}: CarouselSlideProps): ReactNode {
  return (
    <StyledSlideFrameView {...useCarouselSlideFrameProps(props)}>
      {children}
    </StyledSlideFrameView>
  );
}
