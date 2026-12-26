import { type ReactNode, useSyncExternalStore } from "react";
import { animationDurationsMs } from "../../animationDurationsMs";
import type { Accent } from "../../core/AlouetteConfig";
import {
  PendingUpdatesPill,
  PendingUpdatesRegion,
  formatPendingUpdates,
} from "./PendingUpdatesNotice";
import { PresenceOne } from "./Presence";
import type { ListHoldStore, PendingSummary } from "./listHoldStore";

export interface ListHoldScopeProps {
  children: ReactNode;
  className?: string;
  /** the notice's label; `"N updates · M urgent"` by default */
  formatNotice?: (summary: PendingSummary) => string;
  /** the notice's accent while urgent rows are pending; `"warning"` by default */
  urgentAccent?: Accent;
}

interface ListHoldNoticeProps {
  store: ListHoldStore;
  formatNotice?: (summary: PendingSummary) => string;
  urgentAccent?: Accent;
}

/** Subscribes on its own, so a new pending count re-renders the notice and not the list. */
export function ListHoldNotice({
  store,
  formatNotice = formatPendingUpdates,
  urgentAccent,
}: ListHoldNoticeProps): ReactNode {
  const summary = useSyncExternalStore(
    store.subscribe,
    store.getSummary,
    store.getSummary,
  );
  // The region stays outside the presence, which remounts the pill each time
  // it appears.
  return (
    <PendingUpdatesRegion>
      <PresenceOne
        activeKey={summary.count > 0 ? "pending" : "none"}
        exitDurationMs={animationDurationsMs.fade}
        enterClassName="animate-fade-in"
        exitClassName="animate-fade-out"
        className="mt-xs"
      >
        <PendingUpdatesPill
          count={summary.count}
          urgent={summary.urgent}
          label={formatNotice(summary)}
          accent={urgentAccent}
          onApply={store.flush}
        />
      </PresenceOne>
    </PendingUpdatesRegion>
  );
}
