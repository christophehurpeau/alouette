import type { ReactNode } from "react";
import { twMerge } from "../../core/twMerge";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { Paragraph, Text } from "../primitives/Text";
import { View } from "../primitives/View";

export interface EmptyStateProps {
  /** What is missing, as a glyph over the title. */
  icon: SVGIconElement;
  title: string;
  /** Muted prose under the title: why there is nothing, or what would fill it. */
  children?: string;
  /** Heading level of the title announced to assistive tech (an `<h2>` on web
   * by default). */
  level?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}

/**
 * Stands in for a list or a section with nothing to show, centered on the
 * screen ground: a muted icon, a title and an optional explanation.
 */
export function EmptyState({
  icon,
  title,
  children,
  level = 2,
  className,
}: EmptyStateProps): ReactNode {
  return (
    <View className={twMerge("items-center gap-sm py-xl", className)}>
      <Icon icon={icon} size={48} className="text-muted" />
      <Text
        role="heading"
        aria-level={level}
        className="text-center font-heading-bold text-lg"
      >
        {title}
      </Text>
      {children ? (
        <Paragraph className="text-center text-muted">{children}</Paragraph>
      ) : null}
    </View>
  );
}
