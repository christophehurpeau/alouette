import { CheckCircleRegularIcon } from "alouette-icons/phosphor-icons/CheckCircle";
import { WarningDuotoneIcon } from "alouette-icons/phosphor-icons/Warning";
import { type ReactNode, useEffect, useState } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { tv } from "../../core/tv";
import { AccentScope } from "../containers/AccentScope";
import {
  type CircularProgressSize,
  IndeterminateCircularProgress,
  indeterminateCircularProgressExitDurationMs,
} from "../feedback/CircularProgress";
import { Icon } from "../primitives/Icon";
import { View } from "../primitives/View";

export type ButtonState = "failed" | "loading" | "success";

/**
 * Whether a button showing `state` ignores presses: while its action runs, and
 * while its success shows, so a double press on a quick action runs it once. A
 * failure takes the next press at once, a retry.
 */
export function isButtonStatePending(state: ButtonState | undefined): boolean {
  return state === "loading" || state === "success";
}

/**
 * The accent of a button showing `state`: a failure turns it `danger`, the
 * retry it offers, so its warning icon never sits on a fill of its own color.
 */
export function buttonStateAccent(
  state: ButtonState | undefined,
  accent: AccentOrNeutral | undefined,
): AccentOrNeutral | undefined {
  return state === "failed" ? "danger" : accent;
}

// Pace of the spinner for a `loading` state whose caller gave no
// `expectedDurationMs` — a pressable driven by a store. The lowest order of
// magnitude, as for any unknown duration.
const unknownLoadingDurationMs = 100;

interface ButtonStateOverlayVisibility {
  showSpinner: boolean;
  /** Whether the overlay covers the content, which then dims or hides. */
  visible: boolean;
}

/**
 * Keeps the spinner mounted past `state` leaving "loading" so the ring's
 * complete-then-fade animation can finish, and the ground transitions back in
 * step with it, instead of both being cut off mid-animation.
 */
export function useButtonStateOverlay(
  state: ButtonState | undefined,
): ButtonStateOverlayVisibility {
  const isLoading = state === "loading";
  const [showSpinner, setShowSpinner] = useState(isLoading);
  useEffect(() => {
    if (isLoading) {
      setShowSpinner(true);
      return undefined;
    }
    const timer = setTimeout(() => {
      setShowSpinner(false);
    }, indeterminateCircularProgressExitDurationMs);
    return () => {
      clearTimeout(timer);
    };
  }, [isLoading]);

  return {
    showSpinner,
    visible: showSpinner || state === "success" || state === "failed",
  };
}

interface TerminalStateIconProps {
  state: "failed" | "success";
  size: number;
  failedClassName: string | undefined;
}

function TerminalStateIcon({
  state,
  size,
  failedClassName,
}: TerminalStateIconProps): ReactNode {
  if (state === "failed" && failedClassName !== undefined) {
    return (
      <Icon
        icon={<WarningDuotoneIcon />}
        className={failedClassName}
        size={size}
      />
    );
  }
  if (state === "success") {
    return (
      <AccentScope accent="success">
        <Icon
          icon={<CheckCircleRegularIcon />}
          className="text-accent"
          size={size}
        />
      </AccentScope>
    );
  }
  return (
    <AccentScope accent="danger">
      <Icon icon={<WarningDuotoneIcon />} className="text-accent" size={size} />
    </AccentScope>
  );
}

export interface ButtonStateOverlayProps {
  state: ButtonState | undefined;
  showSpinner: boolean;
  expectedDurationMs: number | undefined;
  accent?: AccentOrNeutral;
  spinnerSize: CircularProgressSize;
  terminalIconSize: number;
  /**
   * The ink of the failure icon over a button's live ground, which
   * `buttonStateAccent` has turned `danger`. Defaults to the danger accent,
   * for a slot without a ground.
   */
  failedIconClassName?: string;
}

/**
 * The spinner, then the success or failure icon, centered over a pressable
 * whose frame is `relative`.
 */
export function ButtonStateOverlay({
  state,
  showSpinner,
  expectedDurationMs,
  accent,
  spinnerSize,
  terminalIconSize,
  failedIconClassName,
}: ButtonStateOverlayProps): ReactNode {
  const terminalState =
    state === "success" || state === "failed" ? state : undefined;
  if (!showSpinner && terminalState === undefined) return null;

  return (
    <View className="absolute inset-0 flex-center">
      {showSpinner || terminalState === undefined ? (
        <IndeterminateCircularProgress
          // The button itself announces the busy state.
          aria-hidden
          loading={state === "loading"}
          expectedDurationMs={expectedDurationMs ?? unknownLoadingDurationMs}
          accent={accent}
          size={spinnerSize}
        />
      ) : (
        <TerminalStateIcon
          state={terminalState}
          size={terminalIconSize}
          failedClassName={failedIconClassName}
        />
      )}
    </View>
  );
}

const actionStateSlotVariants = tv({
  slots: {
    slot: "relative flex-center",
    content: "transition-opacity duration-fade",
  },
  variants: {
    covered: {
      true: { content: "opacity-0" },
      false: { content: "opacity-100" },
    },
  },
});

export interface ActionStateSlotProps {
  state: ButtonState | undefined;
  expectedDurationMs: number | undefined;
  /** The glyph the state covers; without one, the slot only shows while a state does. */
  children?: ReactNode;
  /** Sizes the slot, which centers the spinner and the outcome icon. */
  className: string;
  terminalIconSize: number;
}

/**
 * A glyph slot of a row (a menu item's icon, a list item's caret) that the
 * spinner, then the outcome, take over while `state` is set.
 */
export function ActionStateSlot({
  state,
  expectedDurationMs,
  children,
  className,
  terminalIconSize,
}: ActionStateSlotProps): ReactNode {
  const overlay = useButtonStateOverlay(state);
  if (children == null && !overlay.visible) return null;
  const styles = actionStateSlotVariants({ covered: overlay.visible });
  return (
    <View className={styles.slot({ className })}>
      {children == null ? null : (
        <View className={styles.content()}>{children}</View>
      )}
      <ButtonStateOverlay
        state={state}
        showSpinner={overlay.showSpinner}
        expectedDurationMs={expectedDurationMs}
        spinnerSize="xs"
        terminalIconSize={terminalIconSize}
      />
    </View>
  );
}
