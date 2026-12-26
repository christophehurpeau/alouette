import { type ReactNode, useEffect, useState } from "react";
import { animationDurationsMs } from "../../animationDurationsMs";
import { useReducedMotion } from "../../core/ReducedMotionContext";
import { tv } from "../../core/tv";
import { ErrorMessage, type MessageVariant } from "../feedback/Message";
import { View } from "../primitives/View";

// Idle, the region is taken out of the flow rather than merely empty: an
// in-flow child still takes a gap in a parent that spaces its children, and
// in a row (a modal footer) that squeezes the sibling buttons.
// The message unfolds with the collapse keyframes, which the reduced-motion
// tokens zero; the padding is inside the clipped frame, so it folds with it.
const collapsibleErrorMessageVariants = tv({
  slots: {
    region: "",
    frame: "overflow-hidden",
    inset: "p-sm",
  },
  variants: {
    state: {
      idle: { region: "absolute" },
      shown: { frame: "animate-collapse-in" },
      leaving: { frame: "animate-collapse-out" },
    },
  },
});

/** The error cleared last, still shown while its message folds away. */
function useLeavingError(error: Error | null): Error | null {
  const reducedMotion = useReducedMotion();
  const [previousError, setPreviousError] = useState(error);
  const [leavingError, setLeavingError] = useState<Error | null>(null);
  if (error !== previousError) {
    setPreviousError(error);
    setLeavingError(error === null && !reducedMotion ? previousError : null);
  }

  useEffect(() => {
    if (leavingError === null) return undefined;
    const timer = setTimeout(() => {
      setLeavingError(null);
    }, animationDurationsMs.collapse);
    return () => {
      clearTimeout(timer);
    };
  }, [leavingError]);

  return leavingError;
}

export interface CollapsibleErrorMessageProps {
  error: Error | null;
  errorToMessage: (error: unknown) => string;
  /** Forwarded to the message: "flat" when the caller is inside a surface. */
  variant?: MessageVariant;
}

export function CollapsibleErrorMessage({
  error,
  errorToMessage,
  variant,
}: CollapsibleErrorMessageProps): ReactNode {
  const leavingError = useLeavingError(error);
  const shownError = error ?? leavingError;
  const styles = collapsibleErrorMessageVariants({
    state: (() => {
      if (error !== null) return "shown";
      return leavingError === null ? "idle" : "leaving";
    })(),
  });

  return (
    <View role="alert" className={styles.region()}>
      {/* Mounted empty rather than filled-and-hidden: a live region only
          announces content added after it exists, and `errorToMessage` is never
          called with a null error. */}
      {shownError === null ? null : (
        <View className={styles.frame()}>
          <View className={styles.inset()}>
            <ErrorMessage size="sm" variant={variant}>
              {errorToMessage(shownError)}
            </ErrorMessage>
          </View>
        </View>
      )}
    </View>
  );
}
