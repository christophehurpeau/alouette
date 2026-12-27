import { SidebarSimpleRegularIcon } from "alouette-icons/phosphor-icons/SidebarSimple";
import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import type {
  KeyDownEvent,
  PointerEvent as NativePointerEvent,
  View as RNView,
} from "react-native";
import { tv } from "../../core/tv";
import { IconButton } from "../actions/IconButton";
import { View } from "../primitives/View";

// Long enough for the pointer to cross the gap between the strip and the
// overlay, or to slip off the overlay's edge, without closing it.
const leaveDelayMs = 150;

// The root takes the z-index while collapsed, so the overlay stacks above every
// positioned descendant of its neighbors.
// Closed, the content is `invisible` rather than `hidden`: an element taken out
// of the layout loses its scroll offset. `visibility` is transitioned with the
// opacity, so it only flips once faded; native has no such property and drops
// the class to an opacity.
// The overlay starts level with the strip's button, clear of the strip's
// border, and stops `m` short of the rail's bottom, the reach of `shadow-l`
// below it: a rail filling a scroll container to its edge would have that
// shadow clipped by the scroll.
const peekRailVariants = tv({
  slots: {
    root: "relative min-h-0 shrink-0 flex-row",
    strip: "",
    content: "min-h-0",
  },
  variants: {
    collapsed: {
      true: {
        root: "z-20",
        strip: "items-center border-r border-border-muted px-xxs py-xs",
        content:
          "absolute top-xs bottom-m left-full ml-xxs rounded-sm bg-highlight shadow-l native:transition-opacity web:transition-[opacity,visibility,translate]",
      },
      false: { strip: "hidden" },
    },
    open: { true: {}, false: {} },
  },
  compoundVariants: [
    {
      collapsed: true,
      open: true,
      class: { content: "opacity-100 duration-panel ease-enter" },
    },
    {
      collapsed: true,
      open: false,
      class: {
        content:
          "pointer-events-none invisible opacity-0 duration-dismiss ease-exit web:-translate-x-xs",
      },
    },
  ],
});

/**
 * A click leaves the focus on what it pressed: only the keyboard's focus holds
 * the overlay open, or the last row clicked would keep it over the content.
 * Native has no `:focus-visible`, and no hover to lose either.
 */
function isKeyboardFocus(event: unknown): boolean {
  const { target } = event as {
    target?: { matches?: (selector: string) => boolean };
  };
  return target?.matches?.(":focus-visible") === true;
}

/**
 * Whether an Escape is the rail's to answer. What opens from the rail closes on
 * that same key: a menu or a dialog has the focus in its portal, whose keys
 * still bubble here through React, and an open `Select` keeps it on its
 * trigger, in the rail. Native has no DOM to read, so never there.
 */
function isRailEscape({
  nativeEvent,
  target,
  currentTarget,
}: KeyDownEvent): boolean {
  if (nativeEvent.key !== "Escape") return false;
  const element = target as unknown as Partial<Element> | null;
  const rail = currentTarget as unknown as Partial<Element> | null;
  return (
    rail?.contains?.(target as unknown as Node) === true &&
    element?.closest?.('[role="combobox"][aria-expanded="true"]') === null
  );
}

export interface PeekRailProps {
  /**
   * Out of the flow: only a thin strip stays at the rail's edge, and the
   * content shows over what is beside the rail while the pointer is on either,
   * or once pinned by the strip's button.
   */
  collapsed: boolean;
  /** Names the content's region, and the strip's button that shows it. */
  "aria-label": string;
  /** Rendered once, in the same place in both states, so it never remounts. */
  children: ReactNode;
  /** The content's column, docked and peeking alike: its width, typically. */
  className?: string;
}

/**
 * The first column of a row, which leaves the flow when the row runs out of
 * width: a thin strip stays at its edge, from which it peeks back over the
 * content beside it.
 *
 * Collapsing, docking, opening and closing only switch classes, so the content
 * keeps its state and its scroll position.
 *
 * Hover opens it, and it closes once the pointer has left both the strip and
 * the overlay. Keyboard and touch use the strip's button, which pins it open
 * until pressed again, or until Escape is pressed inside the rail. Keyboard
 * focus inside the overlay keeps it open.
 */
export function PeekRail({
  collapsed,
  "aria-label": ariaLabel,
  children,
  className,
}: PeekRailProps): ReactNode {
  const contentId = useId();
  const [hovered, setHovered] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [wasCollapsed, setWasCollapsed] = useState(collapsed);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const blurTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pinButtonRef = useRef<ComponentRef<typeof RNView>>(null);

  // A pin or a hover from before the rail docked must not reopen it the next
  // time it collapses.
  if (wasCollapsed !== collapsed) {
    setWasCollapsed(collapsed);
    setHovered(false);
    setKeyboardFocused(false);
    setPinned(false);
  }

  const open = collapsed && (hovered || keyboardFocused || pinned);
  const peekClosed = collapsed && !open;
  const styles = peekRailVariants({ collapsed, open });

  useEffect(() => {
    return () => {
      clearTimeout(leaveTimerRef.current);
      clearTimeout(blurTimerRef.current);
    };
  }, []);

  const close = (): void => {
    clearTimeout(leaveTimerRef.current);
    clearTimeout(blurTimerRef.current);
    setHovered(false);
    setKeyboardFocused(false);
    setPinned(false);
  };

  const enter = (event: NativePointerEvent): void => {
    // A tap fires enter and leave around itself: the overlay would flash.
    if (!collapsed || event.nativeEvent.pointerType === "touch") return;
    clearTimeout(leaveTimerRef.current);
    setHovered(true);
  };

  const leave = (): void => {
    if (!collapsed) return;
    clearTimeout(leaveTimerRef.current);
    leaveTimerRef.current = setTimeout(() => {
      setHovered(false);
    }, leaveDelayMs);
  };

  return (
    <View
      className={styles.root()}
      onKeyDown={(event) => {
        if (!open || !isRailEscape(event)) return;
        close();
        // The focus may be in the overlay, which is about to be invisible.
        pinButtonRef.current?.focus();
      }}
    >
      <View
        className={styles.strip()}
        onPointerEnter={enter}
        onPointerLeave={leave}
      >
        <IconButton
          ref={pinButtonRef}
          accent="neutral"
          variant="soft"
          icon={<SidebarSimpleRegularIcon />}
          aria-label={ariaLabel}
          aria-expanded={open}
          // Spread, not written as a prop: react-native's types have no
          // `aria-controls`, which react-native-web forwards.
          {...{ "aria-controls": contentId }}
          onPress={() => {
            if (pinned) close();
            else setPinned(true);
          }}
        />
      </View>
      <View
        id={contentId}
        role="region"
        aria-label={ariaLabel}
        // Native keeps an element at opacity 0 in the accessibility tree.
        aria-hidden={peekClosed}
        className={styles.content({ className })}
        onPointerEnter={enter}
        onPointerLeave={leave}
        onFocus={(event) => {
          if (!collapsed) return;
          clearTimeout(blurTimerRef.current);
          setKeyboardFocused(isKeyboardFocus(event));
        }}
        onBlur={() => {
          if (!collapsed) return;
          clearTimeout(blurTimerRef.current);
          // A focus moving to another element of the overlay lands right after.
          blurTimerRef.current = setTimeout(() => {
            setKeyboardFocused(false);
          }, 0);
        }}
      >
        {children}
      </View>
    </View>
  );
}
