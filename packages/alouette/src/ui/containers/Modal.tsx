import type { ReactNode } from "react";
import type { VariantProps } from "tailwind-variants";
import type { Accent } from "../../core/AlouetteConfig";
import { useReducedMotion } from "../../core/ReducedMotionContext";
import { tv } from "../../core/tv";
import { useSafeAreaInsets } from "../../core/useSafeAreaInsets";
import { View } from "../primitives/View";
import { DialogOverlay } from "./DialogOverlay";
import { type DialogContentProps, DialogPanel } from "./DialogPanel";
import { useHoldWhile } from "./ListHoldContext";
import { useDocumentScrollLock } from "./useDocumentScrollLock";

const modalVariants = tv({
  slots: {
    // The backdrop's padding is the margin kept around the panel.
    overlay: "flex-1 flex-center",
    // w-full so the panel shrinks on small screens; max-w caps it on wide
    // viewports. z-10 keeps it above the backdrop rendered after it.
    panel: "w-full max-h-full z-10",
    inset: "bg-highlight shadow-l",
  },
  variants: {
    size: {
      sm: { overlay: "p-l", panel: "max-w-[360px]", inset: "rounded-sm" },
      md: { overlay: "p-l", panel: "max-w-[520px]", inset: "rounded-sm" },
      lg: { overlay: "p-l", panel: "max-w-[720px]", inset: "rounded-md" },
      full: { overlay: "p-xs md:p-l", panel: "flex-1", inset: "rounded-sm" },
    },
    // Moves only: the modal around it already fades.
    animated: {
      true: { panel: "animate-rise-in" },
    },
  },
  defaultVariants: { size: "md" },
});

type ModalVariantProps = VariantProps<typeof modalVariants>;

export interface ModalProps extends DialogContentProps {
  visible: boolean;
  /**
   * Called when the user dismisses the modal — backdrop press, close button, the
   * Android back button, or the Escape key (web).
   */
  onClose: () => void;
  accent?: Accent;
  /**
   * `sm`, `md` and `lg` cap the width and follow the content's height. `full`
   * takes the whole screen but a margin, whatever the content, for what needs
   * the room (a diff, a document, a map).
   */
  size?: ModalVariantProps["size"];
  /**
   * `alertdialog` for interruptions that require an explicit response
   * (destructive confirmation, errors). Defaults to `dialog`.
   */
  role?: "alertdialog" | "dialog";
}

export interface ModalPanelProps extends Omit<
  ModalProps,
  "accent" | "visible"
> {
  /** `true` under `Modal`; a panel rendered in flow is a non-modal dialog. */
  "aria-modal"?: boolean;
  /** The panel rises into place as it mounts. */
  animated?: boolean;
}

/**
 * The dialog panel of `Modal` without its overlay, so a story can render it in
 * flow: a snapshot never captures the portal an open `Modal` renders into.
 */
export function ModalPanel({
  size = "md",
  animated = false,
  ...panelProps
}: ModalPanelProps): ReactNode {
  const styles = modalVariants({ size, animated });
  return (
    <DialogPanel
      {...panelProps}
      size={size === "full" ? "md" : size}
      fill={size === "full"}
      className={styles.panel()}
      insetClassName={styles.inset()}
    />
  );
}

interface SafeAreaFrameProps {
  children: ReactNode;
}

/**
 * Keeps a `full` panel off the status bar and the home indicator. A component
 * rather than a hook in `Modal`: on native the insets throw without a
 * `SafeAreaProvider`, which the other sizes do not need.
 */
function SafeAreaFrame({ children }: SafeAreaFrameProps): ReactNode {
  const { top, right, bottom, left } = useSafeAreaInsets();
  return (
    <View
      pointerEvents="box-none"
      className="z-10 w-full flex-1"
      style={{
        paddingTop: top,
        paddingRight: right,
        paddingBottom: bottom,
        paddingLeft: left,
      }}
    >
      {children}
    </View>
  );
}

export function Modal({
  visible,
  onClose,
  accent,
  size = "md",
  ...panelProps
}: ModalProps): ReactNode {
  const reducedMotion = useReducedMotion();
  const styles = modalVariants({ size });
  const panel = (
    <ModalPanel
      aria-modal
      size={size}
      animated={!reducedMotion}
      {...panelProps}
      onClose={onClose}
    />
  );
  useHoldWhile(visible);
  useDocumentScrollLock(visible);
  return (
    <DialogOverlay
      visible={visible}
      animationType={reducedMotion ? "none" : "fade"}
      accent={accent}
      className={styles.overlay()}
      onClose={onClose}
    >
      {size === "full" ? <SafeAreaFrame>{panel}</SafeAreaFrame> : panel}
    </DialogOverlay>
  );
}
