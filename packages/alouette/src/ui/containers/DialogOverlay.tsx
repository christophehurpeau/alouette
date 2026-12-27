import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Modal as RNModal,
} from "react-native";
import type { Accent } from "../../core/AlouetteConfig";
import { twMerge } from "../../core/twMerge";
import { View } from "../primitives/View";
import { PortalAccentScope } from "./PortalAccentScope";
import { PortalClickBoundary } from "./PortalClickBoundary";
import { removeHostDialogRole } from "./removeHostDialogRole";

// iOS lays the keyboard over the modal: padding the overlay by its height
// shrinks the panel above it, the footer with it. Android resizes the modal's
// window itself, and web has no keyboard to avoid.
const keyboardAvoidingBehavior = Platform.OS === "ios" ? "padding" : undefined;

export interface DialogOverlayProps {
  visible: boolean;
  animationType: "fade" | "none";
  onClose: () => void;
  accent?: Accent;
  /** Lays the panel out; its padding is the backdrop kept around the panel. */
  className: string;
  tintClassName?: string;
  /** The panel, which takes a `z-10` to stay above the backdrop. */
  children: ReactNode;
}

/**
 * The layer a dialog opens in: the portal and its focus trap, the theme of the
 * caller, the tinted backdrop dismissing on press, the room of the keyboard.
 */
export function DialogOverlay({
  visible,
  animationType,
  onClose,
  accent,
  className,
  tintClassName,
  children,
}: DialogOverlayProps): ReactNode {
  return (
    <RNModal
      ref={removeHostDialogRole}
      transparent
      visible={visible}
      animationType={animationType}
      onRequestClose={onClose}
    >
      <PortalClickBoundary>
        <PortalAccentScope accent={accent}>
          <KeyboardAvoidingView
            behavior={keyboardAvoidingBehavior}
            className="flex-1"
          >
            {/* The tint spans the whole modal, under the keyboard too, rather
                than the backdrop the keyboard padding shortens. */}
            <View
              className={twMerge(
                "absolute inset-0 bg-translucent",
                tintClassName,
              )}
            />
            <View className={className}>
              {children}
              {/* Backdrop is an absolutely-filled sibling behind the panel, so
                  it catches outside clicks without wrapping the panel — clicks
                  inside the panel never reach it. aria-hidden keeps this
                  dismiss target out of the accessibility tree, and
                  focusable={false} (native) / tabIndex={-1} (web) out of the
                  tab order. It comes after the panel: react-native-web's focus
                  trap focuses the first element that takes the focus on
                  opening, which a tabIndex={-1} one does. */}
              <Pressable
                aria-hidden
                focusable={false}
                tabIndex={-1}
                className="absolute inset-0"
                onPress={onClose}
              />
            </View>
          </KeyboardAvoidingView>
        </PortalAccentScope>
      </PortalClickBoundary>
    </RNModal>
  );
}
