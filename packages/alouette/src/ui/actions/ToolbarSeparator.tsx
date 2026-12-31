import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { Separator, type SeparatorProps } from "../stacks/Separator";
import { useToolbarOrientation } from "./ToolbarContext";

// Shorter than the controls it stands between, so it reads as a pause in the
// bar rather than as the edge of a surface, and further from them than they
// are from each other.
const toolbarSeparatorVariants = tv({
  variants: {
    orientation: { horizontal: "mx-xxs my-xs", vertical: "mx-xs my-xxs" },
  },
});

export type ToolbarSeparatorProps = Omit<SeparatorProps, "vertical">;

/** The rule between two groups of a `Toolbar`, across its direction. */
export function ToolbarSeparator({
  className,
  ...props
}: ToolbarSeparatorProps): ReactNode {
  const orientation = useToolbarOrientation();
  return (
    <Separator
      vertical={orientation === "horizontal"}
      className={toolbarSeparatorVariants({ orientation, className })}
      {...props}
    />
  );
}
