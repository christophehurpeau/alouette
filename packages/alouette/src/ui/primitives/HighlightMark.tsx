import type { ReactNode } from "react";
import { twMerge } from "../../core/twMerge";
import { Text } from "./Text";
import { highlightMarkClassName } from "./highlightMarkClassName";

export interface HighlightMarkProps {
  children: string;
  className?: string;
}

/**
 * Without a role nor a handler, which would make it an accessible element of
 * its own and cut the sentence it belongs to.
 */
export function HighlightMark({
  children,
  className,
}: HighlightMarkProps): ReactNode {
  return (
    <Text className={twMerge(highlightMarkClassName, className)}>
      {children}
    </Text>
  );
}
