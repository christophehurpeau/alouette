import type { ReactNode } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { tv } from "../../core/tv";
import { PressableBox } from "../actions/PressableBox";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";

export interface PendingUpdatesNoticeProps {
  /** added + removed + moved rows waiting to be applied */
  count: number;
  /** the part of `count` the app flagged urgent */
  urgent: number;
  label: string;
  /** taken while `urgent > 0` (neutral otherwise); `"warning"` by default */
  accent?: Accent;
  onApply: () => void;
  className?: string;
}

const pendingUpdatesNoticeVariants = tv({
  slots: {
    // Floats over the rows it announces: lifted one step above a card.
    frame: "flex-row flex-center rounded-full px-sm min-h-control-sm shadow-m",
    label: "font-body-bold text-sm text-on-tonal",
  },
});

/**
 * The button announcing that a held list has changes waiting, which applies
 * them on press. `ListHoldScope` renders it; export it for an app that places
 * the notice itself.
 */
export function PendingUpdatesNotice({
  count,
  urgent,
  label,
  accent,
  onApply,
  className,
}: PendingUpdatesNoticeProps): ReactNode {
  if (count === 0) return null;
  const styles = pendingUpdatesNoticeVariants();
  return (
    <PressableBox
      accent={urgent > 0 ? (accent ?? "warning") : "neutral"}
      className={styles.frame({ className })}
      onPress={onApply}
    >
      <View aria-live="polite">
        <Text className={styles.label()}>{label}</Text>
      </View>
    </PressableBox>
  );
}

export function formatPendingUpdates({
  count,
  urgent,
}: {
  count: number;
  urgent: number;
}): string {
  const updates = count === 1 ? "1 update" : `${count} updates`;
  return urgent > 0 ? `${updates} · ${urgent} urgent` : updates;
}
