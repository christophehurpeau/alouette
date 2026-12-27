import { Fragment, type ReactNode, useState } from "react";
import { animationDurationsMs } from "../../animationDurationsMs";
import { View } from "../primitives/View";
import { PresenceList } from "./Presence";

export interface DisclosurePanelProps {
  /** What the header's `aria-controls` names. */
  id: string;
  expanded: boolean;
  children: ReactNode;
}

/**
 * The content a header shows or hides: mounted only while expanded, and
 * animated with the `disclose-*` tokens.
 */
export function DisclosurePanel({
  id,
  expanded,
  children,
}: DisclosurePanelProps): ReactNode {
  // Content open on the first render is already in place: it animates in only
  // once it has been closed.
  const [enterAnimated, setEnterAnimated] = useState(!expanded);
  if (!enterAnimated && !expanded) setEnterAnimated(true);

  // Mounted in both states, so `aria-controls` always resolves.
  return (
    <View id={id}>
      <PresenceList
        exitDurationMs={animationDurationsMs.disclose}
        enterClassName={enterAnimated ? "animate-disclose-in" : undefined}
        exitClassName="animate-disclose-out"
        // Clips for the height animation, and carries no padding: a box cannot
        // be shorter than its padding, so the height would start and end on it.
        className="overflow-hidden"
      >
        {expanded ? <Fragment key="content">{children}</Fragment> : null}
      </PresenceList>
    </View>
  );
}
