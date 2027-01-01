import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Popover, type PopoverProps } from "./Popover";
import type { TooltipPlacement } from "./tooltipPlacement";

const tooltipPanelVariants = tv({
  base: "surface-popover max-w-[280px]",
  variants: {
    side: {
      top: "mb-xxs",
      bottom: "mt-xxs",
      left: "mr-xxs",
      right: "ml-xxs",
    },
  },
});

export interface TooltipPanelProps {
  open: boolean;
  content: string;
  placement: TooltipPlacement;
  anchorRef: NonNullable<PopoverProps["anchorRef"]>;
  onClose: PopoverProps["onClose"];
  onPointerEnter: () => void;
  onPointerLeave: () => void;
}

/**
 * Web only: the panel of a `Tooltip` and of the mark read in a chart. What it
 * describes already carries the content for assistive tech: the panel is its
 * visual twin, hidden so it is not read twice.
 */
export function TooltipPanel({
  open,
  content,
  placement,
  anchorRef,
  onClose,
  onPointerEnter,
  onPointerLeave,
}: TooltipPanelProps): ReactNode {
  return (
    <Popover
      open={open}
      side={placement.side}
      align={placement.align}
      width="content"
      anchorRef={anchorRef}
      onClose={onClose}
    >
      <View
        aria-hidden
        role="tooltip"
        className={tooltipPanelVariants({ side: placement.side })}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
      >
        <Text className="text-sm">{content}</Text>
      </View>
    </Popover>
  );
}
