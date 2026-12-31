import type { ReactNode } from "react";
import { animationDurationsMs } from "../../animationDurationsMs";
import { tv } from "../../core/tv";
import { useFoldingValue } from "../../core/useFoldingValue";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";

// The message brings its own gap with it, inside the clipped frame, so the
// form below moves by nothing but the fold.
const formItemErrorVariants = tv({
  slots: {
    frame: "overflow-hidden will-change-animation",
    inset: "px-m pt-xxs",
  },
  variants: {
    phase: {
      idle: {},
      present: {},
      entering: { frame: "animate-disclose-in" },
      leaving: { frame: "animate-disclose-out" },
    },
  },
});

export interface FormItemErrorProps {
  error: ReactNode;
  /** For the `aria-describedby` of the input. */
  errorId: string;
}

/** The message under a field in error, folding in and out. */
export function FormItemError({
  error,
  errorId,
}: FormItemErrorProps): ReactNode {
  const { shown, phase } = useFoldingValue(
    error || null,
    animationDurationsMs.disclose,
  );
  if (shown === null) return null;
  const isLeaving = phase === "leaving";
  const styles = formItemErrorVariants({ phase });
  return (
    <View aria-hidden={isLeaving} className={styles.frame()}>
      <View className={styles.inset()}>
        <Text
          nativeID={isLeaving ? undefined : errorId}
          role="alert"
          accent="danger"
          className="text-accent text-sm"
        >
          {shown}
        </Text>
      </View>
    </View>
  );
}
