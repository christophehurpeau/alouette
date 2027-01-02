import { Text, type TextProps, twMerge } from "alouette";
import type { ReactNode } from "react";

export interface StoryTitleProps extends TextProps {
  level?: 1 | 2 | 3 | 4;
}

/** The title of a section or of a column, under those of the page. */
export function StoryTitle({
  level = 1,
  className,
  ...props
}: StoryTitleProps): ReactNode {
  return (
    <Text
      className={twMerge(
        level < 4
          ? "mb-sm font-body-bold text-base"
          : "mb-xs text-sm text-muted",
        className,
      )}
      {...props}
    />
  );
}
