import { type ReactNode, useRef, useState } from "react";
import type { GestureResponderEvent } from "react-native";
import { tv } from "../../core/tv";
import { View } from "../primitives/View";
import { ScrollMapTotalProvider } from "./ScrollMapContext";
import {
  getFramePlacement,
  getPosition,
  getPositionAt,
} from "./scrollMapGeometry";
import { useScrolledContent } from "./useScrolledContent";

const minFrameHeightPx = 24;
/** The round ends of the bar, which would cut a mark: `inset-y-[6px]` below. */
const barEndPx = 6;
/** Drawn around the visible part, or it would hide a mark at its edge. */
const frameBorderPx = 2;

// The bar is thinner than what can be pressed around it, which the frame
// spans. Its children never take the press: native gives its place relative to
// the view that was touched.
const scrollMapVariants = tv({
  slots: {
    root: "group relative w-[24px] select-none web:cursor-pointer web:touch-none",
    bar: "pointer-events-none absolute inset-x-[6px] inset-y-0 rounded-full lowered",
    marks: "pointer-events-none absolute inset-x-[6px] inset-y-[6px]",
    frame:
      "pointer-events-none absolute inset-x-0 rounded-xs border-2 border-border-sharp transition-[border-color] duration-fast ease-standard group-hover:border-accent group-active:border-accent",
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
 * seeing (the changes of a diff, search results, errors) and a frame around the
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
  // From the top of the frame to the pointer that drags it.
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
  const frame =
    visibleRange && trackHeight > 0
      ? getFramePlacement(visibleRange, trackHeight, minFrameHeightPx)
      : undefined;

  const readPointer = (event: GestureResponderEvent): number =>
    event.nativeEvent.locationY - barEndPx;
  const drag = (event: GestureResponderEvent): void => {
    if (!frame) return;
    const top = readPointer(event) - grabOffsetRef.current;
    scrollToPosition(getPositionAt(top, trackHeight, frame.height));
  };
  const grab = (event: GestureResponderEvent): void => {
    if (!frame) return;
    const offset = readPointer(event) - frame.top;
    if (offset >= 0 && offset <= frame.height) {
      grabOffsetRef.current = offset;
      return;
    }
    // Beside the frame, its middle comes to the pointer.
    grabOffsetRef.current = frame.height / 2;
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
      <View className={styles.bar()} />
      <View className={styles.marks()}>
        <ScrollMapTotalProvider value={total}>
          {children}
        </ScrollMapTotalProvider>
      </View>
      {frame ? (
        <View
          className={styles.frame()}
          style={{
            top: frame.top + barEndPx - frameBorderPx,
            height: frame.height + 2 * frameBorderPx,
          }}
        />
      ) : null}
    </View>
  );
}
