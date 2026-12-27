import type { ReactNode } from "react";
import { Paragraph, Text } from "../primitives/Text";
import { View } from "../primitives/View";
import type { ClampedParagraphProps } from "./ClampedParagraph.shared";

/**
 * A clamped native text reports the lines it shows and not the ones it cuts, so
 * they are counted on an unclamped copy, out of the flow and of the
 * accessibility tree. It is laid out again on a new width or font scale.
 */
export function ClampedParagraph({
  id,
  className,
  children,
  numberOfLines,
  expanded,
  onOverflowChange,
}: ClampedParagraphProps): ReactNode {
  return (
    <View>
      <Paragraph
        id={id}
        className={className}
        numberOfLines={expanded ? undefined : numberOfLines}
      >
        {children}
      </Paragraph>
      {/* No bottom: a bounded height would bound the lines too. */}
      <View
        aria-hidden
        className="pointer-events-none absolute left-0 right-0 top-0 opacity-0"
      >
        <Text
          className={className}
          onTextLayout={(event) => {
            onOverflowChange(event.nativeEvent.lines.length > numberOfLines);
          }}
        >
          {children}
        </Text>
      </View>
    </View>
  );
}
