import {
  type ComponentRef,
  type ReactNode,
  type RefObject,
  useState,
} from "react";
import {
  Modal,
  Pressable,
  type View as RNView,
  useWindowDimensions,
} from "react-native";
import { useReducedMotion } from "../../core/ReducedMotionContext";
import { SafeAreaProvider } from "../../core/SafeAreaProvider";
import { useSafeAreaInsets } from "../../core/useSafeAreaInsets";
import { View } from "../primitives/View";
import { useHoldWhile } from "./ListHoldContext";
import { PopoverAvailableHeightContext } from "./PopoverAvailableHeight";
import type { PortalAccentScopeProps } from "./PortalAccentScope";
import { PortalAccentScope } from "./PortalAccentScope";
import { type EdgeRect, placePanel } from "./placePanel";

// Gap between the status bar / notch and the first row of a `top` popover. The
// inset itself is a device value read at runtime, so it cannot be a `pt-*`.
const statusBarGap = 8; // spacing-xs

// A set width: Yoga sizes a shrink-to-fit panel without the labels of rows
// that are `flex-1`, which would all wrap at its minimum.
const anchoredPanelWidth = 280;

/**
 * `escape` backs out: the Escape key, or Android's back gesture. `outsidePress`
 * is a press beside the content.
 */
export type PopoverCloseReason = "escape" | "outsidePress";

export interface PopoverProps {
  /**
   * Controlled: the popover never closes by itself, it asks to through
   * `onClose`.
   */
  open: boolean;
  /**
   * The user backed out (`escape`) or pressed beside the content
   * (`outsidePress`): set `open` to `false`.
   */
  onClose: (reason: PopoverCloseReason) => void;
  /**
   * The popover is anchored under this element and matches its width. Native
   * ignores it and presents an overlay instead, because a `Modal` resigns the
   * keyboard of whatever is behind it: an anchored dropdown over a focused
   * input is not something the platform can render. Web falls back to the same
   * overlay when no anchor is given.
   */
  anchorRef?: RefObject<ComponentRef<typeof RNView> | null>;
  /**
   * Opens the panel from a rect instead of an element, a point included, on
   * native too: below it and towards the right, flipped where it would cross
   * an edge of the screen. For a `width="content"` panel; `side` and `align`
   * are left at their defaults.
   *
   * @internal for `ContextMenu`
   */
  anchorRect?: EdgeRect;
  /**
   * Which edge of the anchor the panel lines up with, across `side`: its left
   * (`start`) or right (`end`) edge below or above it, its top (`start`) or
   * bottom (`end`) edge beside it, or its middle (`center`). `end` is what a menu hanging off a small
   * trigger near the right edge needs. Anchored web only, like `anchorRef`.
   */
  align?: "center" | "end" | "start";
  /**
   * `anchor` (the default) makes the panel as wide as the anchor, which is what
   * a field dropdown wants; `content` lets it size to its own content, for a
   * menu whose trigger is narrower than its items, and slides it back inside
   * the viewport where it would cross an edge; `atLeastAnchor` sizes it to its
   * content but never narrower than the anchor, for a field dropdown whose
   * options can be longer than the value shown in its trigger. Anchored web
   * only.
   */
  width?: "anchor" | "atLeastAnchor" | "content";
  /**
   * Which side of the anchor the panel opens on: `top` for a trigger pinned at
   * the bottom of the viewport (a sidebar's account row), where a panel below
   * would open off-screen; `left` or `right` beside it, for a trigger in a
   * vertical strip pinned to an edge of the screen. Beside the anchor, the
   * panel is never wider than the room left on that side and slides vertically
   * back inside the viewport. The side is not flipped when it lacks room: the
   * caller picks it. Anchored web only: native presents the same overlay
   * whatever the side.
   */
  side?: "bottom" | "left" | "right" | "top";
  /**
   * Placement of the overlay presentation (native, and web without an anchor).
   * `top` keeps it pinned below the status bar so its first row stays put while
   * its content resizes; `center` (the default) suits content whose height does
   * not change while it is open.
   */
  placement?: "center" | "top";
  /** Accent of the content. Defaults to the one around the popover. */
  accent?: PortalAccentScopeProps["accent"];
  /**
   * Names the content, which then takes the `dialog` role: a name is only
   * announced on an element with a role. Leave it out when the content is
   * itself a named widget (a `menu`, a `listbox`).
   */
  "aria-label"?: string;
  children: ReactNode;
}

interface PopoverBackdropProps {
  onPress: () => void;
}

// An absolutely-filled sibling behind the content, so it catches outside
// presses without wrapping it — a `Pressable` around the content is
// `accessible` by default and would collapse the whole popover into one
// element for assistive tech (the listbox rows, the sheet's input).
// aria-hidden + focusable={false} keep this dismiss target out of the
// accessibility tree and the tab order.
function PopoverBackdrop({ onPress }: PopoverBackdropProps): ReactNode {
  return (
    <Pressable
      aria-hidden
      focusable={false}
      className="absolute inset-0 bg-translucent"
      onPress={onPress}
    />
  );
}

interface PopoverOverlayProps extends Pick<
  PopoverProps,
  "aria-label" | "children"
> {
  placement: "center" | "top";
  onOutsidePress: () => void;
}

// Split out of `Popover` so the insets are read *under* the Modal's own
// SafeAreaProvider — see the comment on it below.
function PopoverOverlay({
  placement,
  "aria-label": ariaLabel,
  onOutsidePress,
  children,
}: PopoverOverlayProps): ReactNode {
  const reducedMotion = useReducedMotion();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  // The same gap below the content as above it, inside the safe area.
  const availableHeight = Math.max(
    0,
    windowHeight - insets.top - insets.bottom - 2 * statusBarGap,
  );
  return (
    <View
      className={
        placement === "top"
          ? "flex-1 justify-start px-xl"
          : "flex-1 justify-center px-xl"
      }
      style={
        placement === "top"
          ? { paddingTop: insets.top + statusBarGap }
          : undefined
      }
    >
      <PopoverBackdrop onPress={onOutsidePress} />
      <View
        role={ariaLabel === undefined ? undefined : "dialog"}
        aria-label={ariaLabel}
        className={reducedMotion ? "w-full" : "w-full animate-rise-in"}
      >
        <PopoverAvailableHeightContext value={availableHeight}>
          {children}
        </PopoverAvailableHeightContext>
      </View>
    </View>
  );
}

interface PopoverAnchoredOverlayProps extends Pick<
  PopoverOverlayProps,
  "aria-label" | "children" | "onOutsidePress"
> {
  anchorRect: EdgeRect;
}

function PopoverAnchoredOverlay({
  anchorRect,
  "aria-label": ariaLabel,
  onOutsidePress,
  children,
}: PopoverAnchoredOverlayProps): ReactNode {
  const reducedMotion = useReducedMotion();
  const insets = useSafeAreaInsets();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const [panelHeight, setPanelHeight] = useState<number>();
  const bounds: EdgeRect = {
    left: insets.left + statusBarGap,
    top: insets.top + statusBarGap,
    right: windowWidth - insets.right - statusBarGap,
    bottom: windowHeight - insets.bottom - statusBarGap,
  };
  const panelWidth = Math.min(anchoredPanelWidth, bounds.right - bounds.left);
  const placement = placePanel({
    anchor: anchorRect,
    panel: { width: panelWidth, height: panelHeight ?? 0 },
    bounds,
  });
  return (
    <View className="flex-1">
      <PopoverBackdrop onPress={onOutsidePress} />
      <View
        role={ariaLabel === undefined ? undefined : "dialog"}
        aria-label={ariaLabel}
        className="absolute"
        style={{
          ...placement,
          width: panelWidth,
          // Laid out once before its height says where it goes.
          opacity: panelHeight === undefined ? 0 : 1,
        }}
        onLayout={(event) => {
          setPanelHeight(event.nativeEvent.layout.height);
        }}
      >
        <View className={reducedMotion ? undefined : "animate-rise-in"}>
          <PopoverAvailableHeightContext
            value={Math.max(0, bounds.bottom - bounds.top)}
          >
            {children}
          </PopoverAvailableHeightContext>
        </View>
      </View>
    </View>
  );
}

/**
 * Renders `children` above everything, outside the clipping of any
 * `overflow-hidden` ancestor (`surface` is one by design). Web portals into
 * `document.body`, or the panel of the `Modal` it is in, and anchors to
 * `anchorRef`; native uses a transparent `Modal`.
 */
export function Popover({
  open,
  onClose,
  anchorRect,
  placement = "center",
  accent,
  "aria-label": ariaLabel,
  children,
}: PopoverProps): ReactNode {
  const reducedMotion = useReducedMotion();
  useHoldWhile(open);
  const closeOnOutsidePress = (): void => {
    onClose("outsidePress");
  };
  return (
    <Modal
      transparent
      visible={open}
      animationType={reducedMotion ? "none" : "fade"}
      onRequestClose={() => {
        onClose("escape");
      }}
    >
      {/* A Modal is its own window: insets measured by an app-level provider
          describe the app's view, not this overlay — they are wrong whenever
          that provider is itself inset (the on-device Storybook renders the
          story below its own header, so it reports top: 0) and on Android,
          where the modal window has its own insets. A provider nested inside
          the Modal measures the overlay itself. It seeds from the parent
          insets, so there is no unmeasured first frame. */}
      <SafeAreaProvider>
        <PortalAccentScope accent={accent}>
          {anchorRect ? (
            <PopoverAnchoredOverlay
              anchorRect={anchorRect}
              aria-label={ariaLabel}
              onOutsidePress={closeOnOutsidePress}
            >
              {children}
            </PopoverAnchoredOverlay>
          ) : (
            <PopoverOverlay
              placement={placement}
              aria-label={ariaLabel}
              onOutsidePress={closeOnOutsidePress}
            >
              {children}
            </PopoverOverlay>
          )}
        </PortalAccentScope>
      </SafeAreaProvider>
    </Modal>
  );
}
