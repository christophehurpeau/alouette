import {
  type ComponentRef,
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useRef,
} from "react";
import { useReducedMotion } from "../../core/ReducedMotionContext";
import { View } from "../primitives/View";
import {
  type HeldListItemProps,
  useHeldListItemState,
} from "./HeldListItem.shared";
import { useListHoldStore } from "./ListHoldContext";

export type { HeldListItemProps } from "./HeldListItem.shared";

interface Point {
  x: number;
  y: number;
}

/**
 * The layout position of `node` relative to `ancestor`, from the offset
 * chain: neither scrolling nor a transform (a FLIP in flight) changes it.
 */
function readLayoutOffset(node: HTMLElement, ancestor: unknown): Point {
  let x = 0;
  let y = 0;
  let current: Element | null = node;
  while (current instanceof HTMLElement && current !== ancestor) {
    x += current.offsetLeft;
    y += current.offsetTop;
    current = current.offsetParent;
  }
  if (ancestor instanceof HTMLElement && current !== ancestor) {
    const base = readLayoutOffset(ancestor, null);
    x -= base.x;
    y -= base.y;
  }
  return { x, y };
}

function readTranslate(node: HTMLElement): Point {
  const transform = getComputedStyle(node).transform;
  if (transform === "" || transform === "none") return { x: 0, y: 0 };
  const matrix = new DOMMatrixReadOnly(transform);
  return { x: matrix.m41, y: matrix.m42 };
}

/** Plays the move from `from` to where the node now is (FLIP). */
function playMove(node: HTMLElement, from: Point, to: Point): void {
  const inFlight = readTranslate(node);
  node.style.transition = "none";
  node.style.transform = `translate(${from.x - to.x + inFlight.x}px, ${from.y - to.y + inFlight.y}px)`;
  // Commits the inverted position before the transition back to zero.
  node.getBoundingClientRect();
  node.style.transition = "";
  node.style.transform = "";
}

// A shift this small cannot carry a press onto another row; a font that
// finishes loading shifts rows by a pixel or two, and must not swallow presses.
const moveThresholdPx = 4;

/**
 * Wraps one row of a `useHeldList` list: dims and disables a ghost, rings a
 * row that just arrived, fades out a row an apply removed, animates a move
 * (FLIP) and reports every move to the scope's settle guard.
 */
export function HeldListItem({
  entry,
  children,
  className,
}: HeldListItemProps): ReactNode {
  const store = useListHoldStore();
  const reducedMotion = useReducedMotion();
  const { inert, highlighted, rootClassName, ringClassName } =
    useHeldListItemState({ entry, className });
  const nodeRef = useRef<HTMLElement | null>(null);
  const positionRef = useRef<Point | undefined>(undefined);

  const measure = useCallback(() => {
    const node = nodeRef.current;
    const scopeNode = store?.getNode();
    // Inside a scope, positions are taken against its node once it is known.
    if (!node || (store && !scopeNode)) return;
    const position = readLayoutOffset(node, scopeNode);
    const previous = positionRef.current;
    positionRef.current = position;
    if (
      previous === undefined ||
      (Math.abs(previous.x - position.x) < moveThresholdPx &&
        Math.abs(previous.y - position.y) < moveThresholdPx)
    ) {
      return;
    }
    store?.reportMove();
    if (!reducedMotion) playMove(node, previous, position);
  }, [store, reducedMotion]);

  useLayoutEffect(() => {
    measure();
  });
  useLayoutEffect(() => store?.registerItem(measure), [store, measure]);
  useLayoutEffect(() => {
    if (nodeRef.current) nodeRef.current.inert = inert;
  }, [inert]);

  return (
    <View
      ref={(node: ComponentRef<typeof View> | null) => {
        nodeRef.current = node as unknown as HTMLElement | null;
      }}
      className={rootClassName}
    >
      {children}
      {highlighted ? <View className={ringClassName} /> : null}
    </View>
  );
}
