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
  /** Text of the button: the app words `count` and `urgent` in it. */
  label: string;
  /** taken while `urgent > 0` (neutral otherwise); `"warning"` by default */
  accent?: Accent;
  /** The button was pressed: apply the waiting changes. */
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

interface PendingUpdatesRegionProps {
  /** Takes the region out of the flow, so an empty one adds no gap. */
  empty?: boolean;
  children: ReactNode;
}

/**
 * The live region announcing the notice. A region is only announced when its
 * content changes, never when it is inserted with it: it is mounted before
 * the first count, and stays mounted through the pill's fade.
 */
export function PendingUpdatesRegion({
  empty = false,
  children,
}: PendingUpdatesRegionProps): ReactNode {
  return (
    <View
      role="status"
      aria-live="polite"
      className={empty ? "absolute" : undefined}
    >
      {children}
    </View>
  );
}

/** The pill alone, for a caller that keeps its own region around it. */
export function PendingUpdatesPill({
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
      <Text className={styles.label()}>{label}</Text>
    </PressableBox>
  );
}

/**
 * The button announcing that a held list has changes waiting, which applies
 * them on press. `ListHoldScope` renders it; export it for an app that places
 * the notice itself. Keep it mounted while `count` is 0: it renders an empty
 * live region then, out of the flow, so the first count is announced.
 */
export function PendingUpdatesNotice(
  props: PendingUpdatesNoticeProps,
): ReactNode {
  return (
    <PendingUpdatesRegion empty={props.count === 0}>
      <PendingUpdatesPill {...props} />
    </PendingUpdatesRegion>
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
