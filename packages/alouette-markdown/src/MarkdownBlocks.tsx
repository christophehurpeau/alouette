import { BlockquoteFrame, Separator, Text, View } from "alouette";
import type { ReactNode } from "react";
import { use } from "react";
import { MarkdownAlert } from "./MarkdownAlert";
import { MarkdownCodeBlock } from "./MarkdownCodeBlock";
import { MarkdownContext } from "./MarkdownContext";
import { MarkdownInlines } from "./MarkdownInlines";
import { MarkdownListItem } from "./MarkdownListItem";
import { MarkdownParagraph } from "./MarkdownParagraph";
import { MarkdownTable } from "./MarkdownTable";
import type { MarkdownBlock } from "./document/nodes";
import { markdownVariants } from "./markdownVariants";

const lowestHeadingLevel = 6;

export interface MarkdownBlocksProps {
  nodes: readonly MarkdownBlock[];
  /** A heading at the start of the text has no section above it. */
  startsText?: boolean;
}

export function MarkdownBlocks({
  nodes,
  startsText = false,
}: MarkdownBlocksProps): ReactNode {
  const { size, headingLevel, renderCodeBlock } = use(MarkdownContext);
  const styles = markdownVariants({ size });

  return nodes.map((node, index) => {
    const key = `${node.type}-${String(index)}`;
    switch (node.type) {
      case "paragraph":
        return <MarkdownParagraph key={key} nodes={node.children} />;
      case "heading":
        return (
          <Text
            key={key}
            role="heading"
            aria-level={Math.min(
              headingLevel + node.depth - 1,
              lowestHeadingLevel,
            )}
            className={markdownVariants({
              size,
              depth: node.depth,
              opensSection: index > 0 || !startsText,
            }).heading()}
          >
            <MarkdownInlines nodes={node.children} />
          </Text>
        );
      case "code":
        return (
          <View key={key}>
            {renderCodeBlock?.(node) ?? <MarkdownCodeBlock node={node} />}
          </View>
        );
      case "list":
        return (
          <View
            key={key}
            role="list"
            className={markdownVariants({ size, loose: node.loose }).list()}
          >
            {node.items.map((item, itemIndex) => (
              <MarkdownListItem
                key={`item-${String(itemIndex)}`}
                list={node}
                node={item}
                index={itemIndex}
              >
                <MarkdownBlocks nodes={item.children} />
              </MarkdownListItem>
            ))}
          </View>
        );
      case "table":
        return <MarkdownTable key={key} node={node} />;
      case "quote":
        return (
          <BlockquoteFrame key={key}>
            <View className={styles.blocks()}>
              <MarkdownBlocks nodes={node.children} />
            </View>
          </BlockquoteFrame>
        );
      case "alert":
        return (
          <MarkdownAlert key={key} node={node}>
            {node.children.length === 0 ? null : (
              <View className={styles.blocks()}>
                <MarkdownBlocks nodes={node.children} />
              </View>
            )}
          </MarkdownAlert>
        );
      case "separator":
        return <Separator key={key} className="my-xs border-border-muted" />;
      case "footnotes":
        return (
          <View key={key} className="gap-xs border-border-muted border-t pt-sm">
            {node.items.map((item) => (
              <View key={item.number} className="flex-row gap-xs">
                <View className={styles.marker()}>
                  <Text className={styles.markerText()}>{item.number}</Text>
                </View>
                <View className={styles.itemBlocks()}>
                  <MarkdownBlocks nodes={item.children} />
                </View>
              </View>
            ))}
          </View>
        );
      default:
        return null;
    }
  });
}
