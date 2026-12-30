import type { VariantProps } from "tailwind-variants";
import { tv } from "../../core/tv";

export const avatarVariants = tv({
  slots: {
    frame: "flex-center shrink-0 overflow-hidden",
    label: "font-body-bold text-trim-cap",
    icon: "",
    // The "+N" of an AvatarGroup: an avatar's frame, growing into a pill for a
    // number a disc cannot hold.
    overflow: "flex-row flex-center shrink-0 px-xxs bg-lowered",
    overflowLabel: "font-body-bold text-trim-cap text-sharp",
  },
  variants: {
    size: {
      sm: {
        frame: "size-[28px]",
        overflow: "h-[28px] min-w-[28px]",
        overflowLabel: "text-[10px]",
      },
      md: {
        frame: "size-[32px]",
        overflow: "h-[32px] min-w-[32px]",
        overflowLabel: "text-xs",
      },
      lg: {
        frame: "size-[40px]",
        overflow: "h-[40px] min-w-[40px]",
        overflowLabel: "text-sm",
      },
    },
    shape: {
      circle: { frame: "rounded-full", overflow: "rounded-full" },
      square: { frame: "rounded-xs", overflow: "rounded-xs" },
    },
    variant: {
      solid: {
        frame: "bg-emphasis",
        label: "text-on-emphasis",
        icon: "text-on-emphasis",
      },
      enabled: {
        frame: "bg-enabled",
        label: "text-on-accent",
        icon: "text-on-accent",
      },
    },
    // In an AvatarGroup, where the next avatar covers the end of this one: the
    // initials are a step smaller, for the widest two to stay whole.
    grouped: { true: {}, false: {} },
    // Followed by another in its group.
    covered: { true: {}, false: {} },
    // The accent disc would show through a picture with a transparent ground.
    pictured: {
      true: { frame: "bg-transparent" },
      false: {},
    },
  },
  compoundVariants: [
    { size: "sm", grouped: false, class: { label: "text-xs" } },
    { size: "md", grouped: false, class: { label: "text-sm" } },
    { size: "lg", grouped: false, class: { label: "text-base" } },
    { size: "sm", grouped: true, class: { label: "text-[10px]" } },
    { size: "md", grouped: true, class: { label: "text-xs" } },
    { size: "lg", grouped: true, class: { label: "text-sm" } },
    // The width the next avatar and its ring hide (`avatarGroupVariants`),
    // which centers the initials in what is left in view.
    { size: "sm", covered: true, class: { label: "mr-[5px]" } },
    { size: "md", covered: true, class: { label: "mr-[5px]" } },
    { size: "lg", covered: true, class: { label: "mr-[8px]" } },
  ],
  defaultVariants: {
    size: "md",
    shape: "circle",
    variant: "solid",
    grouped: false,
    covered: false,
  },
});

export type AvatarVariantProps = Pick<
  VariantProps<typeof avatarVariants>,
  "shape" | "size" | "variant"
>;
