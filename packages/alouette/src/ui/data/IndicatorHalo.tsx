import type { ReactNode } from "react";
import { twMerge } from "../../core/twMerge";
import { View, type ViewProps } from "../primitives/View";

/**
 * The disc under a small mark pinned over another element: 2px wider than the
 * mark on each side and 14px at least. Painted (`bg-*` in `className`) as the
 * ground behind that element, it cuts the mark out of what it overlaps. The
 * press goes through it.
 */
export function IndicatorHalo({ className, ...props }: ViewProps): ReactNode {
  return (
    <View
      className={twMerge(
        "pointer-events-none flex-center min-h-[14px] min-w-[14px] p-[2px] rounded-full",
        className,
      )}
      {...props}
    />
  );
}
