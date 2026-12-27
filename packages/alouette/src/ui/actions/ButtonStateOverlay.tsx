import { CheckCircleRegularIcon } from "alouette-icons/phosphor-icons/CheckCircle";
import { WarningDuotoneIcon } from "alouette-icons/phosphor-icons/Warning";
import { type ReactNode, useEffect, useState } from "react";
import { animationDurationsMs } from "../../animationDurationsMs";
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

// Pace of the spinner for a `loading` state whose caller gave no
// `expectedDurationMs` — a pressable driven by a store. The lowest order of
// magnitude, as for any unknown duration.
const unknownLoadingDurationMs = 100;

interface ButtonStateOverlayVisibility {
  showSpinner: boolean;
  showOutcome: boolean;
  /** Whether the overlay covers the content, which then dims or hides. */
  visible: boolean;
  /** Whether what shows came after the mount, and so animates in. */
  animated: boolean;
}

type SpinnerPhase = "closing" | "fading" | "hidden" | "spinning";

/**
 * Keeps the spinner mounted past `state` leaving "loading": the ring closes,
 * then the outcome takes its place, or it fades out when there is none to show.
 */
export function useButtonStateOverlay(
  state: ButtonState | undefined,
): ButtonStateOverlayVisibility {
  const isLoading = state === "loading";
  const [previousState, setPreviousState] = useState(state);
  const [animated, setAnimated] = useState(false);
  if (state !== previousState) {
    setPreviousState(state);
    setAnimated(true);
  }
  const [spinnerPhase, setSpinnerPhase] = useState<SpinnerPhase>(
    isLoading ? "spinning" : "hidden",
  );
  useEffect(() => {
    if (isLoading) {
      setSpinnerPhase("spinning");
      return undefined;
    }
    setSpinnerPhase((phase) => (phase === "hidden" ? "hidden" : "closing"));
    const fadeTimer = setTimeout(() => {
      setSpinnerPhase((phase) => (phase === "hidden" ? "hidden" : "fading"));
    }, animationDurationsMs.progress);
    const hideTimer = setTimeout(() => {
      setSpinnerPhase("hidden");
    }, indeterminateCircularProgressExitDurationMs);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, [isLoading]);

  const hasOutcome = state === "success" || state === "failed";
  const showOutcome =
    hasOutcome && (spinnerPhase === "hidden" || spinnerPhase === "fading");
  const showSpinner = spinnerPhase !== "hidden" && !showOutcome;
  return {
    showSpinner,
    showOutcome,
    visible: showSpinner || hasOutcome,
    animated,
  };
}

const failedIconVariants = tv({
  base: "flex-center rounded-full",
  variants: {
    // Red has no contrast on a filled ground, a danger one least of all: the
    // icon brings its own.
    onFilledGround: { true: "bg-highlight", false: "" },
  },
});

interface TerminalStateIconProps {
  state: "failed" | "success";
  size: number;
  onFilledGround: boolean;
}

function TerminalStateIcon({
  state,
  size,
  onFilledGround,
}: TerminalStateIconProps): ReactNode {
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
      <View
        className={failedIconVariants({ onFilledGround })}
        style={{ width: size, height: size }}
      >
        <Icon
          icon={<WarningDuotoneIcon />}
          className="text-accent"
          size={onFilledGround ? size * 0.7 : size}
        />
      </View>
    </AccentScope>
  );
}

const buttonStateOverlayVariants = tv({
  slots: {
    spinner: "absolute inset-0 flex-center",
    outcome: "absolute inset-0 flex-row flex-center",
  },
  variants: {
    animated: {
      true: { spinner: "animate-fade-in", outcome: "animate-zoom-in" },
      false: {},
    },
  },
});

export interface ButtonStateOverlayProps {
  state: ButtonState | undefined;
  /** What `useButtonStateOverlay` answered for the same `state`. */
  overlay: ButtonStateOverlayVisibility;
  expectedDurationMs: number | undefined;
  accent?: AccentOrNeutral;
  spinnerSize: CircularProgressSize;
  terminalIconSize: number;
  /** Beside the success icon. */
  successLabel?: ReactNode;
  /** The pressable keeps a `filled` ground while it shows a failure. */
  onFilledGround?: boolean;
}

/**
 * The spinner, then the success or failure icon, centered over a pressable
 * whose frame is `relative`.
 */
export function ButtonStateOverlay({
  state,
  overlay: { showSpinner, showOutcome, animated },
  expectedDurationMs,
  accent,
  spinnerSize,
  terminalIconSize,
  successLabel,
  onFilledGround = false,
}: ButtonStateOverlayProps): ReactNode {
  const styles = buttonStateOverlayVariants({ animated });

  return (
    <>
      {showSpinner ? (
        <View className={styles.spinner()}>
          <IndeterminateCircularProgress
            // The button itself announces the busy state.
            aria-hidden
            loading={state === "loading"}
            expectedDurationMs={expectedDurationMs ?? unknownLoadingDurationMs}
            accent={accent}
            size={spinnerSize}
          />
        </View>
      ) : null}
      {showOutcome && (state === "success" || state === "failed") ? (
        <View className={styles.outcome()}>
          <TerminalStateIcon
            state={state}
            size={terminalIconSize}
            onFilledGround={onFilledGround}
          />
          {state === "success" ? successLabel : null}
        </View>
      ) : null}
    </>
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
        overlay={overlay}
        expectedDurationMs={expectedDurationMs}
        spinnerSize="xs"
        terminalIconSize={terminalIconSize}
      />
    </View>
  );
}
