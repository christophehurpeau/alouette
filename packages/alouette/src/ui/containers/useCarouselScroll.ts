import {
  type ComponentRef,
  type Ref,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { ScrollView as RNScrollView, ScrollViewProps } from "react-native";
import { useReducedMotion } from "../../core/ReducedMotionContext";
import {
  type SlideFrame,
  type SlideVisibility,
  resolveNextIndex,
  resolvePreviousIndex,
  resolveSlideIndex,
  resolveSlideOffsets,
  resolveSlideVisibilities,
  slidesBleedPx,
} from "./carouselGeometry";

// Longer than the pause between two scroll events, react-native-web's last one
// coming 100ms after the others.
const settleDelayMs = 150;

interface SlidesLayout {
  viewportWidth: number;
  frames: SlideFrame[];
  offsets: number[];
}

export interface UseCarouselScrollParams {
  count: number;
  index: number;
  /** The user scrolled to another slide. */
  onIndexChange: (index: number) => void;
}

export interface CarouselScrollViewProps extends Pick<
  ScrollViewProps,
  "onLayout" | "onScroll" | "scrollEventThrottle" | "snapToOffsets"
> {
  ref: Ref<ComponentRef<typeof RNScrollView>>;
}

export interface CarouselScroll {
  scrollViewProps: CarouselScrollViewProps;
  onSlideLayout: (index: number, readFrame: () => SlideFrame) => void;
  viewportWidth: number | undefined;
  visibilities: SlideVisibility[];
  /** `undefined` at the start. */
  previousIndex: number | undefined;
  /** `undefined` at the end. */
  nextIndex: number | undefined;
}

function isEqualArray<T>(array: readonly T[], other: readonly T[]): boolean {
  return (
    array.length === other.length &&
    array.every((value, index) => value === other[index])
  );
}

/**
 * Keeps `index` and the scroll position together. The scroll container moves on
 * its own (swipe, trackpad, snapping) and `index` follows; an `index` set from
 * outside scrolls to its slide, and the positions crossed on the way are not
 * reported.
 */
export function useCarouselScroll({
  count,
  index,
  onIndexChange,
}: UseCarouselScrollParams): CarouselScroll {
  const reducedMotion = useReducedMotion();
  const scrollViewRef = useRef<ComponentRef<typeof RNScrollView>>(null);
  const frameReadersRef = useRef(new Map<number, () => SlideFrame>());
  const viewportWidthRef = useRef(0);
  const scrollOffsetRef = useRef(0);
  const layoutRef = useRef<SlidesLayout>(undefined);
  // The slide the scroll position stands for, or is on its way to.
  const positionIndexRef = useRef(index);
  const isScrollingToIndexRef = useRef(false);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [layout, setLayout] = useState<SlidesLayout>();
  const [visibilities, setVisibilities] = useState<SlideVisibility[]>();
  const [settleCount, setSettleCount] = useState(0);

  const updateVisibilities = (): void => {
    const currentLayout = layoutRef.current;
    if (!currentLayout) return;
    const next = resolveSlideVisibilities({
      ...currentLayout,
      scrollOffset: scrollOffsetRef.current,
    });
    setVisibilities((previous) =>
      previous && isEqualArray(previous, next) ? previous : next,
    );
  };

  const scrollToIndex = (target: number, animated: boolean): void => {
    const offset = layoutRef.current?.offsets[target];
    if (offset === undefined) return;
    positionIndexRef.current = target;
    if (Math.abs(offset - scrollOffsetRef.current) <= 1) return;
    // At once, there is no position on the way to leave out.
    isScrollingToIndexRef.current = animated;
    scrollViewRef.current?.scrollTo({ x: offset, y: 0, animated });
  };

  const measure = (): void => {
    const viewportWidth = viewportWidthRef.current;
    if (viewportWidth <= 0) return;
    const frames: SlideFrame[] = [];
    for (let slideIndex = 0; slideIndex < count; slideIndex++) {
      const readFrame = frameReadersRef.current.get(slideIndex);
      if (!readFrame) return;
      const frame = readFrame();
      // Hidden (`display: none`): what was measured still holds.
      if (frame.width <= 0) return;
      frames.push(frame);
    }
    const offsets = resolveSlideOffsets(frames, viewportWidth);
    const previousLayout = layoutRef.current;
    layoutRef.current = { viewportWidth, frames, offsets };
    if (
      !previousLayout ||
      previousLayout.viewportWidth !== viewportWidth ||
      !isEqualArray(previousLayout.offsets, offsets)
    ) {
      setLayout(layoutRef.current);
      // The slide in view stays in view as the carousel is resized.
      scrollToIndex(index, false);
    }
    updateVisibilities();
  };

  const syncIndex = (): void => {
    const offsets = layoutRef.current?.offsets;
    if (!offsets || offsets.length === 0) return;
    const next = resolveSlideIndex({
      offsets,
      scrollOffset: scrollOffsetRef.current,
      currentIndex: positionIndexRef.current,
    });
    if (next === positionIndexRef.current) return;
    positionIndexRef.current = next;
    onIndexChange(next);
  };

  const settle = (): void => {
    isScrollingToIndexRef.current = false;
    syncIndex();
    setSettleCount((previous) => previous + 1);
  };

  // `settleCount`: a controlled index the app did not change after a swipe
  // takes its slide back, once the swipe is over.
  const followIndex = useEffectEvent((): void => {
    if (index === positionIndexRef.current) return;
    scrollToIndex(index, !reducedMotion);
  });
  useEffect(() => {
    followIndex();
  }, [index, settleCount]);

  // A slide removed at the end leaves the others where they are.
  const measureOnCountChange = useEffectEvent(measure);
  useLayoutEffect(() => {
    measureOnCountChange();
  }, [count]);

  useEffect(
    () => () => {
      clearTimeout(settleTimerRef.current);
    },
    [],
  );

  // Unmeasured, or a slide was added since: as many pages as slides.
  const offsets =
    layout?.offsets.length === count
      ? layout.offsets
      : Array.from({ length: count }, (_, slideIndex) => slideIndex * 100);

  return {
    scrollViewProps: {
      ref: scrollViewRef,
      scrollEventThrottle: 16,
      snapToOffsets: layout?.offsets,
      onLayout: ({ nativeEvent }) => {
        viewportWidthRef.current = nativeEvent.layout.width - 2 * slidesBleedPx;
        measure();
      },
      onScroll: ({ nativeEvent }) => {
        scrollOffsetRef.current = nativeEvent.contentOffset.x;
        // Hidden (`display: none`), the container loses its position: the slide
        // is given back once it is laid out again.
        if (nativeEvent.layoutMeasurement.width === 0) {
          layoutRef.current = undefined;
          return;
        }
        updateVisibilities();
        const target = layoutRef.current?.offsets[positionIndexRef.current];
        if (
          target !== undefined &&
          Math.abs(target - scrollOffsetRef.current) <= 1
        ) {
          isScrollingToIndexRef.current = false;
        }
        if (!isScrollingToIndexRef.current) syncIndex();
        clearTimeout(settleTimerRef.current);
        settleTimerRef.current = setTimeout(settle, settleDelayMs);
      },
    },
    onSlideLayout: (slideIndex, readFrame) => {
      frameReadersRef.current.set(slideIndex, readFrame);
      measure();
    },
    viewportWidth: layout?.viewportWidth,
    visibilities: Array.from(
      { length: count },
      (_, slideIndex) =>
        visibilities?.[slideIndex] ??
        (slideIndex === index ? "shown" : "hidden"),
    ),
    previousIndex: resolvePreviousIndex(offsets, index),
    nextIndex: resolveNextIndex(offsets, index),
  };
}
