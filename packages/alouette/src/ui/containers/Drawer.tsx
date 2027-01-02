import type { ReactNode } from "react";
import type { ViewStyle } from "react-native";
import { animationDurationsMs } from "../../animationDurationsMs";
import type { Accent } from "../../core/AlouetteConfig";
import { useReducedMotion } from "../../core/ReducedMotionContext";
import { tv } from "../../core/tv";
import { useSafeAreaInsets } from "../../core/useSafeAreaInsets";
import { DialogOverlay } from "./DialogOverlay";
import { type DialogContentProps, DialogPanel } from "./DialogPanel";
import { useHoldWhile } from "./ListHoldContext";
import { useDocumentScrollLock } from "./useDocumentScrollLock";
import { useExitHold } from "./useExitHold";

const drawerVariants = tv({
  slots: {
    // The padding keeps a strip of backdrop to press on the narrowest screen.
    overlay: "flex-1",
    // `will-change-animation` from the start: native remounts the children of a
    // view which gains an animation after its first render.
    tint: "will-change-animation",
    panel: "z-10 w-full bg-highlight shadow-l will-change-animation",
    inset: "",
  },
  variants: {
    side: {
      right: {
        overlay: "flex-row justify-end pl-xxl",
        panel: "rounded-l-sm",
      },
      left: {
        overlay: "flex-row justify-start pr-xxl",
        panel: "rounded-r-sm",
      },
      // The shadow only falls under the panel, out of the screen here: the
      // hairline is what sets its top edge apart.
      bottom: {
        overlay: "justify-end pt-xxl",
        panel: "max-h-full rounded-t-sm border-t border-border-muted",
        inset: "shrink",
      },
    },
    size: { sm: {}, md: {}, lg: {} },
    motion: {
      none: {},
      enter: { tint: "animate-fade-in" },
      exit: { overlay: "pointer-events-none", tint: "animate-backdrop-out" },
    },
  },
  compoundVariants: [
    {
      side: ["left", "right"],
      size: "sm",
      class: { panel: "max-w-[320px]" },
    },
    {
      side: ["left", "right"],
      size: "md",
      class: { panel: "max-w-[420px]" },
    },
    {
      side: ["left", "right"],
      size: "lg",
      class: { panel: "max-w-[640px]" },
    },
    {
      side: "right",
      motion: "enter",
      class: { panel: "animate-drawer-in-right" },
    },
    {
      side: "right",
      motion: "exit",
      class: { panel: "animate-drawer-out-right" },
    },
    {
      side: "left",
      motion: "enter",
      class: { panel: "animate-drawer-in-left" },
    },
    {
      side: "left",
      motion: "exit",
      class: { panel: "animate-drawer-out-left" },
    },
    {
      side: "bottom",
      motion: "enter",
      class: { panel: "animate-drawer-in-bottom" },
    },
    {
      side: "bottom",
      motion: "exit",
      class: { panel: "animate-drawer-out-bottom" },
    },
  ],
});

type DrawerMotion = "enter" | "exit" | "none";

export interface DrawerProps extends DialogContentProps {
  visible: boolean;
  /**
   * Called when the user dismisses the drawer — backdrop press, close button,
   * the Android back button, or the Escape key (web).
   */
  onClose: () => void;
  /**
   * The edge of the screen it slides from. A `right` or `left` drawer takes the
   * full height, a `bottom` one the full width and the height of its content.
   */
  side?: "bottom" | "left" | "right";
  /**
   * Caps the width of a side drawer, and sets the paddings of any: `sm` for a
   * navigation, `md` for filters or a form, `lg` for a detail pane.
   */
  size?: "lg" | "md" | "sm";
  accent?: Accent;
}

export interface DrawerPanelProps extends Omit<
  DrawerProps,
  "accent" | "visible"
> {
  /** `true` under `Drawer`; a panel rendered in flow is a non-modal dialog. */
  "aria-modal"?: boolean;
  motion?: DrawerMotion;
  style?: ViewStyle;
}

/**
 * The panel of `Drawer` without its overlay, so a story can render it in flow:
 * a snapshot never captures the portal an open `Drawer` renders into.
 */
export function DrawerPanel({
  side = "right",
  size = "md",
  motion = "none",
  ...panelProps
}: DrawerPanelProps): ReactNode {
  const styles = drawerVariants({ side, size, motion });
  return (
    <DialogPanel
      {...panelProps}
      size={size}
      fill={side !== "bottom"}
      className={styles.panel()}
      insetClassName={styles.inset()}
    />
  );
}

/**
 * The panel reaches the edges of the screen, its content keeps off the status
 * bar, the notch and the home indicator. A component rather than a hook in
 * `Drawer`: on native the insets throw without a `SafeAreaProvider`, which a
 * closed drawer does not need.
 */
function SafeAreaDrawerPanel(props: DrawerPanelProps): ReactNode {
  const { side } = props;
  const { top, right, bottom, left } = useSafeAreaInsets();
  return (
    <DrawerPanel
      {...props}
      style={{
        paddingTop: side === "bottom" ? 0 : top,
        paddingRight: side === "left" ? 0 : right,
        paddingBottom: bottom,
        paddingLeft: side === "right" ? 0 : left,
      }}
    />
  );
}

function getDrawerMotion(
  visible: boolean,
  reducedMotion: boolean,
): DrawerMotion {
  if (reducedMotion) return "none";
  return visible ? "enter" : "exit";
}

/**
 * A dialog attached to an edge of the screen, for what is read or edited beside
 * the page it came from: a detail pane, filters, the navigation of a phone, a
 * bottom sheet. A question or a short task is a `Modal`.
 */
export function Drawer({
  visible,
  onClose,
  side = "right",
  size = "md",
  accent,
  ...panelProps
}: DrawerProps): ReactNode {
  const isPresented = useExitHold(visible, animationDurationsMs.panel);
  const motion = getDrawerMotion(visible, useReducedMotion());
  const styles = drawerVariants({ side, size, motion });
  // Escape and the Android back button still reach a drawer that is leaving.
  const close = (): void => {
    if (visible) onClose();
  };
  useHoldWhile(visible);
  useDocumentScrollLock(visible);
  return (
    <DialogOverlay
      visible={isPresented}
      animationType="none"
      accent={accent}
      className={styles.overlay()}
      tintClassName={styles.tint()}
      onClose={close}
    >
      <SafeAreaDrawerPanel
        {...panelProps}
        aria-modal
        side={side}
        size={size}
        motion={motion}
        onClose={close}
      />
    </DialogOverlay>
  );
}
