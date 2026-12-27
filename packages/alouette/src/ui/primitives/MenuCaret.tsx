import { CaretDownRegularIcon } from "alouette-icons/phosphor-icons/CaretDown";
import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { Icon } from "./Icon";
import { View } from "./View";

const menuCaretVariants = tv({
  base: "shrink-0 transition-transform duration-fast ease-standard",
  variants: {
    pointsUp: { true: "rotate-180", false: "rotate-0" },
  },
});

export interface MenuCaretProps {
  open: boolean;
  /** Where the panel opens: the caret points there, and back once open. */
  side?: "bottom" | "top";
  size: number;
  /** The `text-*` ink of the glyph. */
  className: string;
}

/** The caret of a trigger that opens a panel. */
export function MenuCaret({
  open,
  side = "bottom",
  size,
  className,
}: MenuCaretProps): ReactNode {
  return (
    <View
      className={menuCaretVariants({ pointsUp: open !== (side === "top") })}
    >
      <Icon icon={<CaretDownRegularIcon />} size={size} className={className} />
    </View>
  );
}
