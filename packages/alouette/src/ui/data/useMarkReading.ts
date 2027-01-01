import { useRef, useState } from "react";
import {
  AccessibilityInfo,
  type GestureResponderEvent,
  Platform,
} from "react-native";
import type { ViewProps } from "../primitives/View";
import { type RovingStep, resolveClampedIndex } from "../selection/rovingStep";
import {
  type MarkReading,
  type MarkSpan,
  type TouchKind,
  type UseMarkReadingParams,
  findMarkIndex,
  findNearestMark,
  findStartIndex,
  resolveTouchKind,
} from "./markReading";

interface Touch {
  startX: number;
  startY: number;
  kind: TouchKind;
}

type OnLayout = NonNullable<ViewProps["onLayout"]>;

interface MarkSpans {
  get: (key: string) => MarkSpan | undefined;
  /** The same function at each render, for a mark that is memoized. */
  getOnLayout: (key: string) => OnLayout;
}

function createMarkSpans(): MarkSpans {
  const spans = new Map<string, MarkSpan>();
  const listeners = new Map<string, OnLayout>();
  return {
    get: (key) => spans.get(key),
    getOnLayout: (key) => {
      const listener: OnLayout =
        listeners.get(key) ??
        (({ nativeEvent: { layout } }) => {
          spans.set(key, { start: layout.x, end: layout.x + layout.width });
        });
      listeners.set(key, listener);
      return listener;
    },
  };
}

/**
 * Native: one element for assistive tech, `adjustable`, whose value is the mark
 * read: a swipe per mark would make a chart as long to get past as a list. The
 * gestures are those of the responder system, and always given up to a scroller
 * that asks for them.
 */
export function useMarkReading({
  "aria-label": ariaLabel,
  marks,
  startOn,
}: UseMarkReadingParams): MarkReading {
  const [lastReadKey, setLastReadKey] = useState<string>();
  // oxlint-disable-next-line react/hook-use-state -- a store made once, never replaced
  const [markSpans] = useState(createMarkSpans);
  const touchRef = useRef<Touch>(undefined);

  const readIndex =
    findMarkIndex(marks, lastReadKey) ?? findStartIndex({ marks, startOn });
  const text = marks[readIndex]?.text;

  const readAt = (event: GestureResponderEvent): void => {
    // The surface is `box-only`, so the position is its own.
    const { locationX } = event.nativeEvent;
    const laidOutMarks = marks.flatMap(({ key }) => {
      const span = markSpans.get(key);
      return span ? [{ key, span }] : [];
    });
    const index = findNearestMark(
      locationX,
      laidOutMarks.map(({ span }) => span),
    );
    if (index !== undefined) setLastReadKey(laidOutMarks[index]?.key);
  };

  const readStep = (step: RovingStep): void => {
    const mark = marks[resolveClampedIndex(step, readIndex, marks.length)];
    if (!mark) return;
    setLastReadKey(mark.key);
    // React Native sends no "value changed" on Android for a value in words.
    if (Platform.OS === "android") {
      AccessibilityInfo.announceForAccessibility(mark.text);
    }
  };

  return {
    readIndex,
    surfaceProps: {
      accessible: true,
      accessibilityRole: "adjustable",
      "aria-label": ariaLabel,
      "aria-valuetext": text,
      accessibilityActions: [{ name: "increment" }, { name: "decrement" }],
      onAccessibilityAction: ({ nativeEvent: { actionName } }) => {
        if (actionName === "increment") readStep(1);
        if (actionName === "decrement") readStep(-1);
      },
      pointerEvents: "box-only",
      onStartShouldSetResponder: () => true,
      onResponderTerminationRequest: () => true,
      onResponderGrant: ({ nativeEvent: { pageX, pageY } }) => {
        touchRef.current = { startX: pageX, startY: pageY, kind: "tap" };
      },
      onResponderMove: (event) => {
        const touch = touchRef.current;
        if (!touch) return;
        touch.kind = resolveTouchKind(
          touch.kind,
          event.nativeEvent.pageX - touch.startX,
          event.nativeEvent.pageY - touch.startY,
        );
        if (touch.kind === "slide") readAt(event);
      },
      onResponderRelease: (event) => {
        if (touchRef.current && touchRef.current.kind !== "scroll") {
          readAt(event);
        }
        touchRef.current = undefined;
      },
      onResponderTerminate: () => {
        touchRef.current = undefined;
      },
    },
    getMarkProps: (index) => {
      const key = marks[index]?.key;
      return key === undefined ? {} : { onLayout: markSpans.getOnLayout(key) };
    },
    outputProps: { text },
  };
}
