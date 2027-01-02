import type { ReactNode } from "react";
import type { TooltipProps } from "./Tooltip";
import type { TooltipTriggerProps } from "./mergeTooltipTriggerProps";

export interface HoverCardProps {
  /**
   * The preview, mounted when the card opens. A supplement: whatever it shows
   * or offers is also found by following the trigger. `null` renders the
   * trigger alone, in the same tree, so toggling it never remounts the trigger.
   */
  content: ReactNode;
  /**
   * The side of the trigger the card opens on, `top` by default. It opens on
   * the opposite one when the card does not fit there, and above or below the
   * trigger when neither `left` nor `right` has room.
   */
  side?: TooltipProps["side"];
  /**
   * How long the pointer rests on the trigger, or the trigger holds the
   * keyboard focus, before the card opens. Default `hoverCardDelaysMs.open`.
   */
  openDelayMs?: number;
  /**
   * How long the card stays once the pointer has left both the trigger and the
   * card. Default `hoverCardDelaysMs.close`.
   */
  closeDelayMs?: number;
  /**
   * Returns the trigger, an interactive element with a press of its own
   * (`LinkText` with an `href`, `Button`), the props spread onto it last or
   * merged with `mergeTooltipTriggerProps`.
   */
  render: (triggerProps: TooltipTriggerProps) => ReactNode;
}

/**
 * Previews what the element `render` returns leads to, in a card beside it on
 * hover and keyboard focus, on web. There is no hover on touch nor on native,
 * and a tap belongs to the trigger: the trigger is rendered alone there, and
 * its press leads to what the card would have shown.
 */
export function HoverCard({ render }: HoverCardProps): ReactNode {
  return render({});
}
