import type { ReactNode } from "react";
import type { ViewProps as RNViewProps } from "react-native";
import { tv } from "../../core/tv";
import { View } from "../primitives/View";
import { useToolbarOrientation } from "./ToolbarContext";

const toolbarGroupVariants = tv({
  base: "items-center gap-xxs",
  variants: {
    orientation: { horizontal: "flex-row", vertical: "flex-col" },
  },
});

export interface ToolbarGroupProps extends Omit<
  RNViewProps,
  "role" | "accessibilityRole"
> {
  /** What the controls have in common, when their own names do not say it. */
  "aria-label"?: string;
}

/** Related controls of a `Toolbar`, closer to each other than to the others. */
export function ToolbarGroup({
  className,
  ...props
}: ToolbarGroupProps): ReactNode {
  const orientation = useToolbarOrientation();
  return (
    <View
      role="group"
      className={toolbarGroupVariants({ orientation, className })}
      {...props}
    />
  );
}
