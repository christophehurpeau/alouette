import type { TooltipProps } from "./Tooltip";

// Matches the panel's `max-w-[280px]`, and is the room a side beside the
// trigger needs for the panel to open there.
const panelMaxWidth = 280;
// Below this much room above or below the trigger, the panel opens on the
// other one when it has more.
const minVerticalSpace = 120;

export type TooltipSide = NonNullable<TooltipProps["side"]>;

export interface TooltipPlacement {
  side: TooltipSide;
  align: "center" | "end" | "start";
}

function verticalSideFor(
  rect: DOMRect,
  asked: "bottom" | "top",
): "bottom" | "top" {
  const spaceAbove = rect.top;
  const spaceBelow = window.innerHeight - rect.bottom;
  if (asked === "top") {
    return spaceAbove < minVerticalSpace && spaceBelow > spaceAbove
      ? "bottom"
      : "top";
  }
  return spaceBelow < minVerticalSpace && spaceAbove > spaceBelow
    ? "top"
    : "bottom";
}

function lateralSideFor(
  rect: DOMRect,
  asked: "left" | "right",
): "left" | "right" | undefined {
  const spaceLeft = rect.left;
  const spaceRight = window.innerWidth - rect.right;
  if (asked === "left") {
    if (spaceLeft >= panelMaxWidth) return "left";
    return spaceRight >= panelMaxWidth ? "right" : undefined;
  }
  if (spaceRight >= panelMaxWidth) return "right";
  return spaceLeft >= panelMaxWidth ? "left" : undefined;
}

/** Web only: where a `TooltipPanel` opens around its trigger. */
export function tooltipPlacementFor(
  trigger: HTMLElement,
  asked: TooltipSide,
): TooltipPlacement {
  const rect = trigger.getBoundingClientRect();
  if (asked === "left" || asked === "right") {
    const lateralSide = lateralSideFor(rect, asked);
    if (lateralSide) return { side: lateralSide, align: "center" };
  }
  return {
    side: verticalSideFor(rect, asked === "bottom" ? "bottom" : "top"),
    align: rect.left + panelMaxWidth > window.innerWidth ? "end" : "start",
  };
}
