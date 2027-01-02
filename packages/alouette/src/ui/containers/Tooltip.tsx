import type { ReactNode } from "react";
import type { TooltipTriggerProps } from "./mergeTooltipTriggerProps";

export interface TooltipProps {
  /**
   * Plain text, since native reads it as the trigger's accessibility hint.
   * `null` or empty renders the trigger alone, in the same tree, so toggling
   * it never remounts the trigger.
   */
  content: string | null | undefined;
  /**
   * `false` shows the panel without describing the element: for content the
   * element's accessible name already carries (an icon-only button's label),
   * which a screen reader would otherwise read twice. Default `true`.
   */
  describes?: boolean;
  /**
   * The side of the element the panel opens on, on web. Unset, it opens above
   * the element, or below it when there is under 120px above and more below.
   * `top` is that same choice and `bottom` its mirror. `left` and `right` open
   * it beside the element, top edges lined up, for an element in a vertical
   * strip pinned to an edge of the screen, where a panel above or below would
   * cover its neighbour. When the asked side has less room than a full panel
   * (280px), it opens on the opposite one, and above or below the element when
   * neither has. Native shows no panel and ignores it.
   */
  side?: "bottom" | "left" | "right" | "top";
  /**
   * Renders the element to describe. Spread the props onto it, or merge them
   * with `mergeTooltipTriggerProps` where it has handlers of its own.
   */
  render: (triggerProps: TooltipTriggerProps) => ReactNode;
}

/**
 * Describes the element `render` returns. Web shows `content` in a panel next
 * to it on hover and keyboard focus; native has no hover, so it only announces
 * `content` as the element's accessibility hint. Nesting tooltips around one
 * element is not supported.
 */
export function Tooltip({
  content,
  describes = true,
  render,
}: TooltipProps): ReactNode {
  return render(content && describes ? { accessibilityHint: content } : {});
}
