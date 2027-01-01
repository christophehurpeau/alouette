import { InteractiveBox, Text } from "alouette";
import type { ReactNode } from "react";
import { use } from "react";
import { Image } from "react-native";
import { LinkTarget } from "./LinkTarget";
import { MarkdownContext } from "./MarkdownContext";
import { MarkdownInlines } from "./MarkdownInlines";
import type { ShownImage } from "./groupShownImages";
import { markdownVariants } from "./markdownVariants";
import { useImageSize } from "./useImageSize";

/** An image in its own size, or narrower where it does not fit. */
export function MarkdownImage({ node, url, href }: ShownImage): ReactNode {
  const { size: textSize, resolveLink } = use(MarkdownContext);
  const size = useImageSize(url);

  if (size === null || size === "failed") {
    const styles = markdownVariants({ size: textSize });
    return (
      <Text className={size === null ? styles.small() : styles.prose()}>
        {size === null ? (
          node.alt
        ) : (
          <MarkdownInlines
            nodes={
              href === null
                ? [node]
                : [{ type: "link", href, children: [node] }]
            }
          />
        )}
      </Text>
    );
  }

  const image = (
    <Image
      source={{ uri: url }}
      alt={node.alt}
      // react-native-web ignores `alt`, and names the image after this
      aria-label={node.alt}
      aria-hidden={node.alt === ""}
      resizeMode="contain"
      // the size of the file, known once it is loaded
      style={{
        width: size.width,
        maxWidth: "100%",
        aspectRatio: size.width / size.height,
      }}
    />
  );
  if (href === null) return image;
  const link = resolveLink(href);
  if (link === null) return image;
  return (
    <LinkTarget
      withFocusVisibleOutline
      as={InteractiveBox}
      link={link}
      role="link"
      aria-label={node.alt === "" ? href : node.alt}
      className="max-w-full rounded-xs"
    >
      {image}
    </LinkTarget>
  );
}
