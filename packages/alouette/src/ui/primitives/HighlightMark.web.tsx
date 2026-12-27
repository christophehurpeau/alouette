import type { ReactNode } from "react";
import { twMerge } from "../../core/twMerge";
import type { HighlightMarkProps } from "./HighlightMark";
import { highlightMarkClassName } from "./highlightMarkClassName";

export type { HighlightMarkProps } from "./HighlightMark";

export function HighlightMark({
  children,
  className,
}: HighlightMarkProps): ReactNode {
  return (
    <mark className={twMerge(highlightMarkClassName, className)}>
      {children}
    </mark>
  );
}
