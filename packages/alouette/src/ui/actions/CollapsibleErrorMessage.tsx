import type { ReactNode } from "react";
import { animationDurationsMs } from "../../animationDurationsMs";
import { tv } from "../../core/tv";
import { useFoldingValue } from "../../core/useFoldingValue";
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
    frame: "overflow-hidden will-change-animation",
    inset: "p-sm",
  },
  variants: {
    phase: {
      idle: { region: "absolute" },
      present: {},
      entering: { frame: "animate-collapse-in" },
      leaving: { frame: "animate-collapse-out" },
    },
  },
});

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
  const { shown: shownError, phase } = useFoldingValue(
    error,
    animationDurationsMs.collapse,
  );
  const styles = collapsibleErrorMessageVariants({ phase });

  return (
    <View role="alert" className={styles.region()}>
      {/* Mounted empty rather than filled-and-hidden: a live region only
          announces content added after it exists, and `errorToMessage` is never
          called with a null error. */}
      {shownError === null ? null : (
        <View aria-hidden={phase === "leaving"} className={styles.frame()}>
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
