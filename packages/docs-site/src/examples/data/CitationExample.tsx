import { Citation, Paragraph, View } from "alouette";
import type { ReactNode } from "react";

export function CitationExample(): ReactNode {
  return (
    <View className="gap-xs">
      <Paragraph>
        The blockquote element represents a section that is quoted from another
        source.
      </Paragraph>
      <Citation href="https://html.spec.whatwg.org/multipage/grouping-content.html#the-blockquote-element">
        HTML Standard
      </Citation>
    </View>
  );
}
