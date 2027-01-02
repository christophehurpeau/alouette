export type PanelSide = "bottom" | "left" | "right" | "top";

export interface PanelPlacement {
  side: PanelSide;
  align: "end" | "start";
}

/** What a panel needs to open on a side: `width` beside the trigger, `height` above or below it. */
export interface PanelRoom {
  width: number;
  height: number;
}

function verticalSideFor(
  rect: DOMRect,
  asked: "bottom" | "top",
  height: number,
): "bottom" | "top" {
  const spaceAbove = rect.top;
  const spaceBelow = window.innerHeight - rect.bottom;
  if (asked === "top") {
    return spaceAbove < height && spaceBelow > spaceAbove ? "bottom" : "top";
  }
  return spaceBelow < height && spaceAbove > spaceBelow ? "top" : "bottom";
}

function lateralSideFor(
  rect: DOMRect,
  asked: "left" | "right",
  width: number,
): "left" | "right" | undefined {
  const spaceLeft = rect.left;
  const spaceRight = window.innerWidth - rect.right;
  if (asked === "left") {
    if (spaceLeft >= width) return "left";
    return spaceRight >= width ? "right" : undefined;
  }
  if (spaceRight >= width) return "right";
  return spaceLeft >= width ? "left" : undefined;
}

/**
 * Web only. Where a panel hanging off `trigger` opens, for `Popover`, which
 * never flips a side itself: the asked side, the opposite one when it lacks the
 * room, and above or below when neither side of the trigger has it.
 */
export function panelPlacementFor(
  trigger: HTMLElement,
  asked: PanelSide,
  room: PanelRoom,
): PanelPlacement {
  const rect = trigger.getBoundingClientRect();
  if (asked === "left" || asked === "right") {
    const lateralSide = lateralSideFor(rect, asked, room.width);
    if (lateralSide) return { side: lateralSide, align: "start" };
  }
  return {
    side: verticalSideFor(
      rect,
      asked === "bottom" ? "bottom" : "top",
      room.height,
    ),
    align: rect.left + room.width > window.innerWidth ? "end" : "start",
  };
}
