import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { View } from "../primitives/View";

/** The bar `LinearProgress` and `Meter` share: its thickness and its clip. */
export const linearBarVariants = tv({
  base: "overflow-hidden",
  variants: {
    size: {
      xs: "h-[2px]",
      sm: "h-[4px]",
      md: "h-[6px]",
      lg: "h-[8px]",
    },
  },
  defaultVariants: { size: "md" },
});

const linearBarFillVariants = tv({
  base: "h-full bg-accent transition-[width] duration-progress ease-out",
});

export interface LinearBarFillProps {
  /** Share of the bar covered, 0-100. */
  percent: number;
  className?: string;
}

export function LinearBarFill({
  percent,
  className,
}: LinearBarFillProps): ReactNode {
  return (
    <View
      className={linearBarFillVariants({ className })}
      style={{ width: `${percent}%` }}
    />
  );
}
