import type { VariantProps } from "tailwind-variants";
import { tv } from "../../core/tv";

// The link treatment of the whole system, shared with ExternalLinkText: an
// underlined label drawn from the `interactive-*` foreground tokens, tinted on
// hover and press. Native resolves the icon tint through useColorToken, which
// reads the base `text-*` only, so the group-driven hover/active tint is
// web-only.
//
// `inline` (web only, a link inside a Text): react-native-web renders the frame
// `inline-flex`, one block the line can break around: a long link would not wrap
// between its words, and the full stop after it would start a line alone. It is
// `inline` instead, over react-native-web's own style, and so is the icon, which
// a reset makes a block. Native renders an inline link as a nested Text.
//
// `span`: the frame of an inline link without an href on web, a nested Text
// rather than a Pressable, whose <div> is invalid inside a text.
export const linkTextVariants = tv({
  slots: {
    frame:
      "group flex-row items-center gap-xxs self-start focus-visible:focus-ring",
    span: "group focus-visible:focus-ring",
    text: "shrink font-body-bold underline transition-[color] duration-fast ease-standard",
    icon: "",
  },
  variants: {
    size: {
      xs: { text: "text-xs" },
      sm: { text: "text-sm" },
      md: { text: "text-base" },
    },
    inline: {
      true: { frame: "web:inline!", icon: "web:inline web:align-middle" },
      false: {},
    },
    disabled: {
      true: {
        span: "cursor-not-allowed",
        text: "text-disabled-muted",
        icon: "text-disabled-muted",
      },
      false: {
        text: "text-interactive-pressable group-hover:text-interactive-hover group-active:text-interactive-active",
        icon: "text-interactive-pressable group-hover:text-interactive-hover group-active:text-interactive-active",
      },
    },
  },
  defaultVariants: { size: "md", disabled: false, inline: false },
});

export type LinkTextSizeProps = Pick<
  VariantProps<typeof linkTextVariants>,
  "size"
>;

/** Icon size matching a link's text size. */
export function linkTextIconSize(size: LinkTextSizeProps["size"]): number {
  if (size === "xs") return 14;
  return size === "sm" ? 16 : 20;
}
