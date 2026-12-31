import { type ReactNode, useId, useRef, useState } from "react";
import { tv } from "../../core/tv";
import { View } from "../primitives/View";
import { SplitPaneHandle } from "./SplitPaneHandle";
import {
  type SplitPaneOrientation,
  clampSplitPaneSize,
  sizeFromDrag,
  sizeFromKey,
  splitPaneSizeStep,
} from "./splitPaneSize";

// Below it a press is a tap, not a drag: a finger never lands quite still.
const dragThresholdPx = 3;
const doubleTapDelayMs = 400;

// The divider takes 1px of the row and its negative margins lay the rest of its
// hit area over the panes: 13px for a mouse, 45px for a finger, both odd so the
// hairline is centered on a whole pixel. The hit area is the divider's own box
// rather than a child overflowing a 1px one, which Android may not touch.
// The focus ring is on the grip, over the panes, which clip only themselves.
// The size moves without a transition under the pointer, and on native, where
// only a reset or a screen reader moves it otherwise.
const splitPaneVariants = tv({
  slots: {
    root: "min-h-0 min-w-0",
    firstPane: "min-h-0 min-w-0 shrink overflow-hidden",
    secondPane: "min-h-0 min-w-0 flex-1 overflow-hidden",
    handle:
      "group z-1 shrink-0 items-stretch justify-center outline-solid outline-0 select-none touch-none",
    line: "flex-center transition-colors duration-fast ease-standard",
    grip: "shrink-0 rounded-full transition-[background-color] duration-fast ease-standard web:group-focus-visible:focus-ring",
  },
  variants: {
    orientation: {
      horizontal: {
        root: "flex-row",
        handle:
          "flex-row native:-mx-[22px] native:w-[45px] web:-mx-[6px] web:w-[13px] web:cursor-col-resize web:pointer-coarse:-mx-[22px] web:pointer-coarse:w-[45px]",
        line: "w-px",
        grip: "h-[32px] w-[5px]",
      },
      vertical: {
        root: "flex-col",
        handle:
          "flex-col native:-my-[22px] native:h-[45px] web:-my-[6px] web:h-[13px] web:cursor-row-resize web:pointer-coarse:-my-[22px] web:pointer-coarse:h-[45px]",
        line: "h-px",
        grip: "h-[5px] w-[32px]",
      },
    },
    // A pane of no size leaves the Tab order and the accessibility tree.
    // `invisible` rather than `hidden`, which would lose its scroll offset.
    firstCollapsed: { true: { firstPane: "invisible" }, false: {} },
    secondCollapsed: { true: { secondPane: "invisible" }, false: {} },
    dragging: {
      true: {
        line: "bg-interactive-active",
        grip: "bg-interactive-active",
      },
      false: {
        firstPane:
          "web:transition-[flex-basis,visibility] web:duration-fast web:ease-standard",
        line: "bg-border-muted web:group-hover:bg-interactive-hover",
        grip: "bg-border-sharp web:group-hover:bg-interactive-hover",
      },
    },
    forceStyle: process.env.EXPO_PUBLIC_STORYBOOK_ENABLED
      ? {
          hover: {
            line: "bg-interactive-hover",
            grip: "bg-interactive-hover",
          },
          focus: { grip: "focus-ring" },
          press: {
            line: "bg-interactive-active",
            grip: "bg-interactive-active",
          },
        }
      : { hover: {}, focus: {}, press: {} },
  },
  // Folded away, the divider is at the container's edge, which a card clips: the
  // grip moves in by what its focus ring needs.
  compoundVariants: [
    {
      orientation: "horizontal",
      firstCollapsed: true,
      class: { grip: "left-[6px]" },
    },
    {
      orientation: "horizontal",
      secondCollapsed: true,
      class: { grip: "-left-[6px]" },
    },
    {
      orientation: "vertical",
      firstCollapsed: true,
      class: { grip: "top-[6px]" },
    },
    {
      orientation: "vertical",
      secondCollapsed: true,
      class: { grip: "-top-[6px]" },
    },
  ],
});

interface Drag {
  startPosition: number;
  startSize: number;
  size: number;
  moved: boolean;
}

export interface SplitPaneProps {
  /**
   * `horizontal`, the default, sets the panes side by side; `vertical` sets the
   * first above the second.
   */
  orientation?: SplitPaneOrientation;
  /** The first pane's share of the container, a percentage from 0 to 100. */
  size?: number;
  /** The initial size, and the one a double click or tap on the divider resets to. */
  defaultSize?: number;
  /** Called all along a drag: store the size from `onSizeCommit` instead. */
  onSizeChange?: (size: number) => void;
  /** Called once the user is done: at the end of a drag, after a key or a reset. */
  onSizeCommit?: (size: number) => void;
  /** Smallest size of the first pane, 10 by default; 0 lets it fold away. */
  min?: number;
  /** Largest size of the first pane, 90 by default; 100 lets it take it all. */
  max?: number;
  /** Names the divider: after the first pane, whose size it sets. */
  "aria-label": string;
  forceStyle?: "focus" | "hover" | "press";
  /** The container, which gives the panes their room: `flex-1`, or a height. */
  className?: string;
  /** The two panes. Each clips: one that can overflow holds a `ScrollView`. */
  children: readonly [ReactNode, ReactNode];
}

/**
 * Two panes with a divider the user moves: by dragging it, or with the keyboard
 * on web (arrows, Home, End, Enter to fold the first pane and bring it back).
 */
export function SplitPane({
  orientation = "horizontal",
  size: controlledSize,
  defaultSize = 50,
  onSizeChange,
  onSizeCommit,
  min = 10,
  max = 90,
  "aria-label": ariaLabel,
  forceStyle,
  className,
  children: [first, second],
}: SplitPaneProps): ReactNode {
  const firstPaneId = useId();
  const [internalSize, setInternalSize] = useState(defaultSize);
  const [dragging, setDragging] = useState(false);
  const containerPxRef = useRef(0);
  const dragRef = useRef<Drag>(undefined);
  const lastTapTimeRef = useRef(0);
  const bounds = { min, max };
  const size = clampSplitPaneSize(controlledSize ?? internalSize, bounds);
  const restoredSizeRef = useRef(defaultSize);

  const change = (next: number): void => {
    if (controlledSize === undefined) setInternalSize(next);
    onSizeChange?.(next);
  };

  const changeAndCommit = (next: number): void => {
    if (next === size) return;
    change(next);
    onSizeCommit?.(next);
  };

  const endDrag = (): void => {
    const drag = dragRef.current;
    if (drag === undefined) return;
    dragRef.current = undefined;
    setDragging(false);
    if (drag.moved) {
      if (drag.size !== drag.startSize) onSizeCommit?.(drag.size);
      return;
    }
    const now = Date.now();
    const isDoubleTap = now - lastTapTimeRef.current < doubleTapDelayMs;
    lastTapTimeRef.current = isDoubleTap ? 0 : now;
    if (isDoubleTap) changeAndCommit(clampSplitPaneSize(defaultSize, bounds));
  };

  const firstCollapsed = size === 0;
  const secondCollapsed = size === 100;
  const styles = splitPaneVariants({
    orientation,
    firstCollapsed,
    secondCollapsed,
    dragging,
    forceStyle,
  });

  return (
    <View
      className={styles.root({ className })}
      onLayout={({ nativeEvent: { layout } }) => {
        containerPxRef.current =
          orientation === "horizontal" ? layout.width : layout.height;
      }}
    >
      <View
        id={firstPaneId}
        aria-hidden={firstCollapsed}
        className={styles.firstPane()}
        style={{ flexBasis: `${size}%` }}
      >
        {first}
      </View>
      <SplitPaneHandle
        orientation={orientation}
        aria-label={ariaLabel}
        controls={firstPaneId}
        size={size}
        min={min}
        max={max}
        className={styles.handle()}
        onDragStart={(position) => {
          dragRef.current = {
            startPosition: position,
            startSize: size,
            size,
            moved: false,
          };
          setDragging(true);
        }}
        onDragMove={(position) => {
          const drag = dragRef.current;
          if (drag === undefined) return;
          const distancePx = position - drag.startPosition;
          if (!drag.moved && Math.abs(distancePx) < dragThresholdPx) return;
          drag.moved = true;
          const next = sizeFromDrag({
            ...bounds,
            startSize: drag.startSize,
            distancePx,
            containerPx: containerPxRef.current,
          });
          if (next === drag.size) return;
          drag.size = next;
          change(next);
        }}
        onDragEnd={endDrag}
        onKey={(key) => {
          const next = sizeFromKey({
            ...bounds,
            key,
            orientation,
            size,
            restoredSize: restoredSizeRef.current,
          });
          if (next === undefined) return false;
          if (key === "Enter" && size > min) restoredSizeRef.current = size;
          changeAndCommit(next);
          return true;
        }}
        onStep={(direction) => {
          changeAndCommit(
            clampSplitPaneSize(size + direction * splitPaneSizeStep, bounds),
          );
        }}
      >
        <View className={styles.line()}>
          <View className={styles.grip()} />
        </View>
      </SplitPaneHandle>
      <View aria-hidden={secondCollapsed} className={styles.secondPane()}>
        {second}
      </View>
    </View>
  );
}
