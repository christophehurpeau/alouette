import {
  type ComponentRef,
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { View as RNView } from "react-native";
import { useHoverEnd } from "../containers/useHoverEnd";
import type { ViewProps } from "../primitives/View";
import { type RovingStep, resolveClampedIndex } from "../selection/rovingStep";
import {
  type MarkReading,
  type TouchKind,
  type UseMarkReadingParams,
  findMarkIndex,
  findNearestMark,
  findStartIndex,
  resolveTouchKind,
} from "./markReading";

const stepByKey: Partial<Record<string, RovingStep>> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  Home: "first",
  End: "last",
};

// `gridcell` is missing from react-native's `Role`.
const gridCellRole = "gridcell" as string as ViewProps["role"];

// Untyped by react-native.
const readonlyProps = { "aria-readonly": true };

interface Touch {
  startX: number;
  startY: number;
  kind: TouchKind;
}

function readMarkElements(surface: HTMLElement): HTMLElement[] {
  return [...surface.querySelectorAll<HTMLElement>('[role="gridcell"]')];
}

/**
 * Reads the marks of a chart one at a time: a `grid` of one row, which is one
 * Tab stop, Left / Right and Home / End moving inside without wrapping, since
 * the marks have an order. The pointer and the finger read the nearest mark,
 * the surface being their target: a mark can be thinner than both.
 *
 * Listens on the node: react-native-web's `View` forwards no `onKeyDown`, and
 * one set of listeners serves every mark.
 */
export function useMarkReading({
  "aria-label": ariaLabel,
  marks,
  startOn,
}: UseMarkReadingParams): MarkReading {
  const [surfaceNode, setSurfaceNode] = useState<ComponentRef<
    typeof RNView
  > | null>(null);
  const surface = surfaceNode as HTMLElement | null;
  const [pointedKey, setPointedKey] = useState<string>();
  const [focusedKey, setFocusedKey] = useState<string>();
  const [lastReadKey, setLastReadKey] = useState<string>();
  /** A mark has the focus, which the mouse and Escape leave unread. */
  const [hasFocus, setHasFocus] = useState(false);
  const isPressOnSurfaceRef = useRef(false);
  const touchRef = useRef<Touch>(undefined);
  /** The panel was opened by a press: the finger or the pen that lifts leaves it. */
  const isOpenedByPressRef = useRef(false);
  const isMouseOverRef = useRef(false);
  /** Closed by Escape under the mouse: it stays closed until the mouse reads another mark. */
  const dismissedKeyRef = useRef<string>(undefined);
  const endPointing = useCallback(() => {
    setPointedKey(undefined);
  }, []);
  const hoverEnd = useHoverEnd(endPointing);

  const readIndex =
    findMarkIndex(marks, pointedKey) ?? findMarkIndex(marks, focusedKey);
  const tabStopIndex =
    findMarkIndex(marks, lastReadKey) ?? findStartIndex({ marks, startOn });
  const readMark = readIndex === undefined ? undefined : marks[readIndex];
  const isReading = readMark !== undefined;

  const readWithPointer = useEffectEvent((event: PointerEvent): void => {
    if (!surface) return;
    const index = findNearestMark(
      event.clientX,
      readMarkElements(surface).map((element) => {
        const { left, right } = element.getBoundingClientRect();
        return { start: left, end: right };
      }),
    );
    const key = index === undefined ? undefined : marks[index]?.key;
    if (key !== undefined && key === dismissedKeyRef.current) return;
    dismissedKeyRef.current = undefined;
    hoverEnd.cancel();
    setPointedKey(key);
    // The mark that has the focus keeps the Tab stop, or Tab would go from it to
    // the one under the pointer.
    if (!surface.contains(document.activeElement)) setLastReadKey(key);
  });

  const onPointerMove = useEffectEvent((event: PointerEvent): void => {
    const touch = touchRef.current;
    if (!touch) {
      // The mouse, or a pen over the screen.
      isMouseOverRef.current = true;
      isOpenedByPressRef.current = false;
      readWithPointer(event);
      return;
    }
    // A browser sends a move or two before it takes the finger for a scroll.
    touch.kind = resolveTouchKind(
      touch.kind,
      event.clientX - touch.startX,
      event.clientY - touch.startY,
    );
    if (touch.kind === "slide") readWithPointer(event);
  });

  const onPointerUp = useEffectEvent((event: PointerEvent): void => {
    const touch = touchRef.current;
    touchRef.current = undefined;
    // A tap reads as it ends: until then it can be the start of a scroll.
    if (!touch || touch.kind === "scroll") return;
    isOpenedByPressRef.current = true;
    readWithPointer(event);
  });

  const readWithKeyboard = useEffectEvent((mark: HTMLElement): void => {
    if (!surface) return;
    hoverEnd.cancel();
    setPointedKey(undefined);
    setFocusedKey(marks[readMarkElements(surface).indexOf(mark)]?.key);
  });

  const onFocusIn = useEffectEvent((event: FocusEvent): void => {
    if (!surface) return;
    const mark = event.target as HTMLElement;
    setHasFocus(true);
    setLastReadKey(marks[readMarkElements(surface).indexOf(mark)]?.key);
    // A click leaves the focus behind: only the keyboard focus reads.
    if (mark.matches(":focus-visible")) readWithKeyboard(mark);
  });

  const onKeyDown = useEffectEvent((event: KeyboardEvent): void => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    const step = stepByKey[event.key];
    if (!surface || step === undefined) return;
    const elements = readMarkElements(surface);
    const current = elements.indexOf(event.target as HTMLElement);
    if (current === -1) return;
    event.preventDefault();
    const next = elements[resolveClampedIndex(step, current, elements.length)];
    if (!next) return;
    next.focus();
    // At an end the focus does not move: a panel closed by Escape comes back.
    readWithKeyboard(next);
  });

  useEffect(() => {
    if (!surface) return undefined;
    const controller = new AbortController();
    const options = { signal: controller.signal };
    surface.addEventListener(
      "pointerdown",
      (event) => {
        dismissedKeyRef.current = undefined;
        touchRef.current =
          event.pointerType === "mouse"
            ? undefined
            : { startX: event.clientX, startY: event.clientY, kind: "tap" };
      },
      options,
    );
    surface.addEventListener("pointermove", onPointerMove, options);
    surface.addEventListener("pointerup", onPointerUp, options);
    surface.addEventListener(
      "pointercancel",
      () => {
        touchRef.current = undefined;
      },
      options,
    );
    surface.addEventListener(
      "pointerleave",
      (event) => {
        dismissedKeyRef.current = undefined;
        isMouseOverRef.current = false;
        if (event.pointerType === "touch" || isOpenedByPressRef.current) return;
        hoverEnd.schedule();
      },
      options,
    );
    surface.addEventListener("keydown", onKeyDown, options);
    surface.addEventListener("focusin", onFocusIn, options);
    surface.addEventListener(
      "focusout",
      () => {
        setHasFocus(false);
        setFocusedKey(undefined);
      },
      options,
    );
    return () => {
      controller.abort();
    };
  }, [surface, hoverEnd]);

  const leaveMissingMarks = useEffectEvent((): void => {
    if (
      pointedKey !== undefined &&
      findMarkIndex(marks, pointedKey) === undefined
    ) {
      setPointedKey(undefined);
    }
    if (!hasFocus || findMarkIndex(marks, lastReadKey) !== undefined) return;
    setHasFocus(false);
    // The focus went with the mark, and the keyboard with it.
    if (surface && document.activeElement === document.body) {
      readMarkElements(surface)[tabStopIndex]?.focus({ preventScroll: true });
    }
    // Closed by Escape, the panel does not come back with the focus.
    if (focusedKey === undefined) setFocusedKey(undefined);
  });
  useLayoutEffect(() => {
    leaveMissingMarks();
  }, [marks]);

  // The panel is anchored to one mark, so it takes a press on another one for a
  // press outside: it would close, then open again.
  useEffect(() => {
    if (!surface || !isReading) return undefined;
    const onPointerDown = (event: PointerEvent): void => {
      isPressOnSurfaceRef.current = surface.contains(event.target as Node);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, [surface, isReading]);

  return {
    readIndex,
    surfaceProps: {
      ref: setSurfaceNode,
      role: "grid",
      "aria-label": ariaLabel,
      ...readonlyProps,
    },
    getMarkProps: (index) => ({
      role: gridCellRole,
      tabIndex: index === tabStopIndex ? 0 : -1,
    }),
    outputProps: {
      text: readMark?.text,
      panel: {
        marks,
        readKey: readMark?.key,
        getReadMark: () =>
          surface && readIndex !== undefined
            ? readMarkElements(surface)[readIndex]
            : undefined,
        onClose: (reason) => {
          if (reason === "outsidePress" && isPressOnSurfaceRef.current) return;
          // Not from the panel: the next visit opens it again.
          if (reason === "escape" && isMouseOverRef.current) {
            dismissedKeyRef.current = pointedKey;
          }
          hoverEnd.cancel();
          setPointedKey(undefined);
          setFocusedKey(undefined);
        },
        onPointerEnter: () => {
          isMouseOverRef.current = false;
          hoverEnd.cancel();
        },
        onPointerLeave: hoverEnd.schedule,
      },
    },
  };
}
