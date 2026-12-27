import {
  type ComponentRef,
  type ReactNode,
  useEffectEvent,
  useLayoutEffect,
  useRef,
} from "react";
import type { View as RNView } from "react-native";
import { View } from "../primitives/View";
import {
  type CarouselSlideProps,
  useCarouselSlideFrameProps,
} from "./CarouselSlide.shared";
import { useCarouselSlideContext } from "./CarouselSlideContext";

/** One page of a `Carousel`. */
export function CarouselSlide({
  children,
  ...props
}: CarouselSlideProps): ReactNode {
  const { index, hidden, onSlideLayout } = useCarouselSlideContext();
  const frameProps = useCarouselSlideFrameProps(props);
  const ref = useRef<ComponentRef<typeof RNView>>(null);

  // Read from the DOM on demand: react-native-web's `onLayout` tells a change
  // of size, not a slide pushed by the one before it.
  const reportLayout = (): void => {
    onSlideLayout(index, () => {
      const element = ref.current as HTMLElement | null;
      return {
        x: element?.offsetLeft ?? 0,
        width: element?.offsetWidth ?? 0,
      };
    });
  };
  const reportPlace = useEffectEvent(reportLayout);
  useLayoutEffect(() => {
    reportPlace();
  }, [index]);

  return (
    <View
      ref={ref}
      // Focusing a control out of view would scroll the slides under the user.
      {...{ inert: hidden }}
      onLayout={reportLayout}
      {...frameProps}
    >
      {children}
    </View>
  );
}
