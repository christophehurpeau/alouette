import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import type { ScrollView as RNScrollView } from "react-native";
import { useReducedMotion } from "../../core/ReducedMotionContext";
import { ScrollView } from "../primitives/ScrollView";
import { View } from "../primitives/View";
import {
  LightboxPage,
  type LightboxStageProps,
  isMounted,
} from "./LightboxStage.shared";
import type { Size } from "./lightboxImageSize";

interface PagedImagesProps extends LightboxStageProps {
  pageSize: Size;
}

function PagedImages({
  images,
  index,
  onIndexChange,
  onClose,
  pageSize,
}: PagedImagesProps): ReactNode {
  const { width: pageWidth } = pageSize;
  const reducedMotion = useReducedMotion();
  const scrollViewRef = useRef<ComponentRef<typeof RNScrollView>>(null);
  // The image the scroll position stands for, or is on its way to.
  const positionIndexRef = useRef(index);
  // Until the pages settle: only a swipe reports the images it crosses, never
  // the scroll a button started.
  const isSwipingRef = useRef(false);
  // oxlint-disable-next-line react/hook-use-state -- the offset of the first render, never set again
  const [initialOffset] = useState(() => ({ x: index * pageWidth, y: 0 }));
  const [swipeCount, setSwipeCount] = useState(0);

  const followIndex = useEffectEvent((): void => {
    if (index === positionIndexRef.current) return;
    isSwipingRef.current = false;
    positionIndexRef.current = index;
    scrollViewRef.current?.scrollTo({
      x: index * pageWidth,
      y: 0,
      animated: !reducedMotion,
    });
  });
  // `swipeCount`: a controlled index the app left as it was after a swipe takes
  // its image back.
  useEffect(() => {
    followIndex();
  }, [index, swipeCount]);

  return (
    <ScrollView
      // Spread, not written as a prop: the types of `ScrollView` have no `ref`,
      // which it forwards.
      {...{ ref: scrollViewRef }}
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      scrollEventThrottle={16}
      contentOffset={initialOffset}
      className="flex-1"
      onScrollBeginDrag={() => {
        isSwipingRef.current = true;
      }}
      onScroll={({ nativeEvent }) => {
        if (!isSwipingRef.current) return;
        const page = Math.round(nativeEvent.contentOffset.x / pageWidth);
        const next = Math.max(0, Math.min(page, images.length - 1));
        if (next === positionIndexRef.current) return;
        positionIndexRef.current = next;
        onIndexChange(next);
      }}
      onMomentumScrollEnd={() => {
        if (!isSwipingRef.current) return;
        isSwipingRef.current = false;
        setSwipeCount((count) => count + 1);
      }}
    >
      {images.map((image, imageIndex) => (
        <View
          key={image.key}
          aria-hidden={imageIndex !== index}
          style={pageSize}
        >
          {isMounted(imageIndex, index) ? (
            <LightboxPage onClose={onClose}>{image}</LightboxPage>
          ) : null}
        </View>
      ))}
    </ScrollView>
  );
}

/** The images side by side in the platform's own paging scroll. */
export function LightboxStage(props: LightboxStageProps): ReactNode {
  const { images, onClose } = props;
  const [pageSize, setPageSize] = useState<Size>();
  return (
    <View
      className="flex-1"
      onLayout={({ nativeEvent: { layout } }) => {
        setPageSize({ width: layout.width, height: layout.height });
      }}
    >
      {images.length === 1 ? (
        <LightboxPage onClose={onClose}>{images[0]}</LightboxPage>
      ) : null}
      {images.length > 1 && pageSize ? (
        // Keyed by the width: a rotated screen opens again on the same image.
        <PagedImages key={pageSize.width} {...props} pageSize={pageSize} />
      ) : null}
    </View>
  );
}
