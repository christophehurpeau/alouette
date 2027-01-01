import { Paragraph, View } from "alouette";
import type { ReactNode } from "react";
import { use } from "react";
import { MarkdownContext } from "./MarkdownContext";
import { MarkdownImage } from "./MarkdownImage";
import { MarkdownInlines } from "./MarkdownInlines";
import type { MarkdownInline } from "./document/nodes";
import { groupShownImages } from "./groupShownImages";
import { markdownVariants } from "./markdownVariants";

export interface MarkdownParagraphProps {
  nodes: readonly MarkdownInline[];
}

/** A paragraph, in several ones around the images it shows. */
export function MarkdownParagraph({
  nodes,
}: MarkdownParagraphProps): ReactNode {
  const { size, resolveImage } = use(MarkdownContext);
  const styles = markdownVariants({ size });
  return groupShownImages(nodes, resolveImage).map((part, index) => {
    const key = `${part.type}-${String(index)}`;
    return part.type === "text" ? (
      <Paragraph key={key} className={styles.prose()}>
        <MarkdownInlines nodes={part.nodes} />
      </Paragraph>
    ) : (
      <View key={key} className="flex-row flex-wrap items-center gap-xs">
        {part.images.map((image, imageIndex) => (
          <MarkdownImage key={`image-${String(imageIndex)}`} {...image} />
        ))}
      </View>
    );
  });
}
