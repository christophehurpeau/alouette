import type { ReactNode } from "react";

export interface DecorationTooltipProps {
  label: string | undefined;
  children: ReactNode;
}

/** Native has no hover: a screen reader hears the label with the row. */
export function DecorationTooltip({
  children,
}: DecorationTooltipProps): ReactNode {
  return children;
}
