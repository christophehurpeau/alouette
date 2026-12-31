import type { ReactNode } from "react";
import type { DecorationTooltipProps } from "./DecorationTooltip";

/** The browser's own tooltip, which is the one the tree gives a decoration. */
export function DecorationTooltip({
  label,
  children,
}: DecorationTooltipProps): ReactNode {
  return (
    <div title={label} style={{ display: "contents" }}>
      {children}
    </div>
  );
}
