import type { ComponentRef, RefCallback } from "react";
import type { View as RNView } from "react-native";
import type { ViewProps } from "../primitives/View";

/** On the surface of a `useMarkReading`: a finger still scrolls and zooms the page from it. */
export const markSurfaceClassName = "web:touch-pan-y web:touch-pinch-zoom";

export interface ReadableMark {
  /** Unique in the chart. The mark read and the Tab stop follow it when the data changes. */
  key: string;
  /** The mark in words: what is shown of it, and what assistive tech reads. */
  text: string;
}

export interface UseMarkReadingParams {
  /** What the marks show, in words: read before them. */
  "aria-label": string;
  /** In their order on screen, from the left. One at least. */
  marks: readonly ReadableMark[];
}

export interface MarkReadingOutputProps {
  /** Of the mark read. */
  text: string | undefined;
  /** Web only: what the panel needs. */
  panel?: {
    /** A new array after a change of the data, which may move the mark read. */
    marks: readonly ReadableMark[];
    readKey: string | undefined;
    getReadMark: () => HTMLElement | undefined;
    onClose: (reason: "escape" | "outsidePress") => void;
    onPointerEnter: () => void;
    onPointerLeave: () => void;
  };
}

export interface MarkReading {
  /**
   * The mark to draw as read. On web, `undefined` while nobody reads; on native
   * there is always one, whose text is under the marks.
   */
  readIndex: number | undefined;
  /**
   * Spread on the element around the marks: it is the target of the pointer and
   * the finger, and announces the chart. Give it `markSurfaceClassName`.
   */
  surfaceProps: ViewProps & { ref?: RefCallback<ComponentRef<typeof RNView>> };
  /**
   * Spread on each mark, all of them in one `role="row"` starting at the left
   * edge of the surface. On web the mark holds its `text`, visually hidden.
   */
  getMarkProps: (index: number) => ViewProps;
  /** For the `MarkReadingOutput` rendered after the chart. */
  outputProps: MarkReadingOutputProps;
}

/** A finger never lands and lifts on the very same point. */
const tapSlopPx = 8;

/** A `tap` until it moves. Only a sideways move reads, a vertical one being a scroll. */
export type TouchKind = "scroll" | "slide" | "tap";

/** What a touch has become after a move, in px since it started. */
export function resolveTouchKind(
  kind: TouchKind,
  moveX: number,
  moveY: number,
): TouchKind {
  const distanceX = Math.abs(moveX);
  const distanceY = Math.abs(moveY);
  if (kind !== "tap" || Math.max(distanceX, distanceY) < tapSlopPx) return kind;
  return distanceX > distanceY ? "slide" : "scroll";
}

export interface MarkSpan {
  start: number;
  end: number;
}

/** The index of the span holding `position`, or of the closest one. */
export function findNearestMark(
  position: number,
  spans: readonly MarkSpan[],
): number | undefined {
  let nearest: number | undefined;
  let nearestDistance = Number.POSITIVE_INFINITY;
  for (const [index, { start, end }] of spans.entries()) {
    const distance = Math.max(start - position, position - end, 0);
    if (distance < nearestDistance) {
      nearest = index;
      nearestDistance = distance;
    }
  }
  return nearest;
}

/** `undefined` once the mark has left the data. */
export function findMarkIndex(
  marks: readonly ReadableMark[],
  key: string | undefined,
): number | undefined {
  const index = marks.findIndex((mark) => mark.key === key);
  return index === -1 ? undefined : index;
}
