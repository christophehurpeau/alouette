import type { ReactNode } from "react";
import type { VariantProps } from "tailwind-variants";
import { tv } from "../../core/tv";
import { Box } from "../containers/Box";
import { ScrollView } from "../primitives/ScrollView";
import { Text } from "../primitives/Text";
import { webTextRole } from "../primitives/webTextRole";

const codeBlockVariants = tv({
  slots: {
    frame: "gap-xs",
    title: "font-mono text-xs text-muted",
    code: "font-mono text-sharp select-auto",
  },
  variants: {
    variant: {
      // An inset track sunk below the ground: for a block on the screen.
      lowered: { frame: "surface lowered surface-sm" },
      // Flush with the ground under a hairline: for a block inside a raised
      // surface, where an inset track reads as a hollow dug into the card.
      flat: { frame: "surface-flat surface-sm" },
    },
    size: {
      sm: { code: "text-xs" },
      md: { code: "text-sm" },
    },
    wrap: {
      // web:whitespace-pre so a long line scrolls instead of wrapping; native
      // already keeps the line intact inside the horizontal ScrollView, which
      // gives the Text an unconstrained width.
      false: { code: "web:whitespace-pre" },
      // wrap-anywhere breaks a token longer than the line (a URL, a path);
      // native Text already breaks it.
      true: { code: "web:whitespace-pre-wrap web:wrap-anywhere" },
    },
  },
  defaultVariants: { variant: "lowered", size: "md", wrap: false },
});

type CodeBlockVariantProps = VariantProps<typeof codeBlockVariants>;
export type CodeBlockVariant = NonNullable<CodeBlockVariantProps["variant"]>;

export interface CodeBlockProps extends CodeBlockVariantProps {
  /**
   * Wraps long lines rather than scrolling them, for content read end to end (a
   * shell command). Line breaks and indentation are kept.
   */
  wrap?: CodeBlockVariantProps["wrap"];
  /** Size of the code: `md` (the default) is 14px, `sm` 12px. */
  size?: CodeBlockVariantProps["size"];
  /**
   * "lowered" (default) is an inset track, for a block on the screen. Use
   * "flat" when the block sits inside a raised surface (a `surface` card, a
   * Modal): no inset shadow, the card's own ground under a hairline.
   */
  variant?: CodeBlockVariant;
  /** Label above the code, typically a file name or a language. */
  title?: ReactNode;
  className?: string;
  children?: ReactNode;
}

/**
 * A block of code on the lowered layer: an inset track holding mono text that
 * scrolls horizontally rather than wrapping, unless `wrap` is set.
 * `variant="flat"` lays it flush inside a raised surface instead. Display-only:
 * never wrap it in a pressable to make it copyable, put an IconButton beside it
 * instead.
 *
 * `role="code"` renders a `<code>` element on web; native keeps a plain Text.
 */
export function CodeBlock({
  title,
  variant,
  size,
  wrap = false,
  className,
  children,
}: CodeBlockProps): ReactNode {
  const styles = codeBlockVariants({ variant, size, wrap });
  const code = (
    <Text role={webTextRole("code")} className={styles.code()}>
      {children}
    </Text>
  );
  return (
    <Box className={styles.frame({ className })}>
      {title === undefined ? null : (
        <Text className={styles.title()}>{title}</Text>
      )}
      {wrap ? code : <ScrollView horizontal>{code}</ScrollView>}
    </Box>
  );
}
