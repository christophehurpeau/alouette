import { type ReactNode, useRef, useState } from "react";
import type { GestureResponderEvent } from "react-native";
import { tv } from "../../core/tv";
import { AccentScope } from "../containers/AccentScope";
import { View } from "../primitives/View";
import { ScrollMapTotalProvider } from "./ScrollMapContext";
import {
  getPosition,
  getPositionAt,
  getThumbPlacement,
} from "./scrollMapGeometry";
import { useScrolledContent } from "./useScrolledContent";

const minThumbHeightPx = 16;
/** The round ends of the bar, which would cut a mark: `inset-y-[6px]` below. */
const barEndPx = 6;
/**
 * The round ends of the thumb, drawn around the visible part: a mark at its edge
 * stays on it, and the bar shows 2px on every side.
 */
const thumbEndPx = 4;

// The inset track and raised thumb of a `Switch`, with the marks over both, which
// keep their color on the thumb. None of them takes the press: native gives its
// place relative to the view that was touched.
const scrollMapVariants = tv({
  slots: {
    root: "group relative w-[24px] select-none web:cursor-pointer web:touch-none",
    bar: "pointer-events-none absolute inset-x-[2px] inset-y-0 rounded-full lowered",
    thumb:
      "pointer-events-none absolute inset-x-[4px] rounded-full bg-interactive-tonal-pressable shadow-s transition-[background-color] duration-fast ease-standard group-hover:bg-interactive-tonal-hover group-active:bg-interactive-tonal-active",
    marks: "pointer-events-none absolute inset-x-[7px] inset-y-[6px]",
  },
});

export interface ScrollMapProps {
  /** Names the map after what it marks: "Changes", "Search results". */
  "aria-label": string;
  /**
   * `id` of the element the map stands for, from top to bottom. Web follows
   * its scroll and moves it, whatever scrolls around it.
   */
  contentId: string;
  /** Size of the whole content, in the unit of the marks: a number of lines. */
  total: number;
  /** Native only: where the visible part starts, in the same unit. */
  visibleStart?: number;
  /** Native only: size of the visible part, in the same unit. */
  visibleSize?: number;
  /** Native only: the map was pressed or dragged, scroll to this start. */
  onScrollTo?: (start: number) => void;
  /** `ScrollMapMark`s. */
  children?: ReactNode;
  /** Its height, at least. */
  className?: string;
}

/**
 * A long content drawn to scale on a thin bar: marks where something is worth
 * seeing (the changes of a diff, search results, errors) and a thumb over the
 * part in view. Pressed or dragged, it scrolls there.
 */
export function ScrollMap({
  "aria-label": ariaLabel,
  contentId,
  total,
  visibleStart,
  visibleSize,
  onScrollTo,
  children,
  className,
}: ScrollMapProps): ReactNode {
  const [height, setHeight] = useState(0);
  // From the top of the thumb to the pointer that drags it.
  const grabOffsetRef = useRef(0);
  const { visibleRange, scrollToPosition } = useScrolledContent({
    contentId,
    total,
    visibleStart,
    visibleSize,
    onScrollTo,
  });
  const styles = scrollMapVariants();
  const trackHeight = Math.max(height - 2 * barEndPx, 0);
  const thumb =
    visibleRange && trackHeight > 0
      ? getThumbPlacement(visibleRange, trackHeight, minThumbHeightPx)
      : undefined;

  const readPointer = (event: GestureResponderEvent): number =>
    event.nativeEvent.locationY - barEndPx;
  const drag = (event: GestureResponderEvent): void => {
    if (!thumb) return;
    const top = readPointer(event) - grabOffsetRef.current;
    scrollToPosition(getPositionAt(top, trackHeight, thumb.height));
  };
  const grab = (event: GestureResponderEvent): void => {
    if (!thumb) return;
    const offset = readPointer(event) - thumb.top;
    if (offset >= -thumbEndPx && offset <= thumb.height + thumbEndPx) {
      grabOffsetRef.current = offset;
      return;
    }
    // Beside the thumb, its middle comes to the pointer.
    grabOffsetRef.current = thumb.height / 2;
    drag(event);
  };

  return (
    <View
      // Not a Tab stop, like the scrollbar of the browser: the keyboard scrolls
      // the content itself.
      role="scrollbar"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={
        visibleRange ? Math.round(getPosition(visibleRange) * 100) : 0
      }
      aria-controls={contentId}
      aria-orientation="vertical"
      hitSlop={{ left: 10, right: 10 }}
      className={styles.root({ className })}
      onLayout={(event) => {
        setHeight(event.nativeEvent.layout.height);
      }}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      // The content it scrolls would take the drag over.
      onResponderTerminationRequest={() => false}
      onResponderGrant={grab}
      onResponderMove={drag}
    >
      {/* Neutral in an accented theme too: the colors are the marks'. */}
      <AccentScope accent="neutral">
        <View className={styles.bar()} />
        {thumb ? (
          <View
            className={styles.thumb()}
            style={{
              top: thumb.top + barEndPx - thumbEndPx,
              height: thumb.height + 2 * thumbEndPx,
            }}
          />
        ) : null}
      </AccentScope>
      <View className={styles.marks()}>
        <ScrollMapTotalProvider value={total}>
          {children}
        </ScrollMapTotalProvider>
      </View>
    </View>
  );
}
