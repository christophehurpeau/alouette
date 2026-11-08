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
