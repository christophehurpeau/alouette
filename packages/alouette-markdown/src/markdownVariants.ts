import { tv } from "alouette";

// `leading-*` goes after `text-*`, which drops it when merged after it.
export const markdownVariants = tv({
  slots: {
    blocks: "",
    heading: "select-auto web:wrap-anywhere",
    prose: "web:wrap-anywhere",
    list: "",
    itemBlocks: "min-w-0 flex-1",
    // As high as a line of prose, for the marker to sit on the first one.
    marker: "shrink-0 items-end justify-center",
    markerText: "text-muted",
    row: "flex-row gap-sm px-sm py-xs",
    // As high as a line, for a row of empty cells.
    cell: "min-h-[20px] select-auto web:wrap-anywhere",
    alertIcon: "h-[20px] justify-center",
    alertTitle: "shrink font-body-bold text-accent",
    small: "text-muted",
  },
  variants: {
    size: {
      sm: {
        blocks: "gap-xs",
        prose: "text-sm leading-[22px]",
        list: "gap-xxs",
        itemBlocks: "gap-xxs",
        marker: "h-[22px] min-w-[16px]",
        markerText: "text-sm leading-[22px]",
        cell: "text-sm",
        alertTitle: "text-sm leading-[20px]",
        small: "text-xs",
      },
      md: {
        blocks: "gap-sm",
        prose: "text-base leading-[26px]",
        list: "gap-xs",
        itemBlocks: "gap-xs",
        marker: "h-[26px] min-w-[18px]",
        markerText: "text-base leading-[26px]",
        cell: "text-sm",
        alertTitle: "text-base leading-[20px]",
        small: "text-sm",
      },
    },
    depth: {
      1: { heading: "font-heading-bold" },
      2: { heading: "font-heading-bold" },
      3: { heading: "font-body-bold" },
      4: { heading: "font-body-bold" },
      5: { heading: "font-body-bold" },
      6: { heading: "font-body-bold" },
    },
    // Set apart from the section before it.
    opensSection: { true: { heading: "pt-xs" } },
    // A list in an item is as far from its text as two items are.
    loose: { true: { list: "gap-sm", itemBlocks: "gap-sm" } },
    align: {
      left: { cell: "text-left" },
      center: { cell: "text-center" },
      right: { cell: "text-right" },
    },
    header: {
      true: { cell: "font-body-bold" },
      false: { row: "border-t border-border-muted" },
    },
  },
  compoundVariants: [
    { size: "md", depth: 1, class: { heading: "text-xl" } },
    { size: "md", depth: 2, class: { heading: "text-lg" } },
    { size: "md", depth: 3, class: { heading: "text-base" } },
    { size: "md", depth: 4, class: { heading: "text-sm" } },
    { size: "md", depth: [5, 6], class: { heading: "text-sm text-muted" } },
    { size: "sm", depth: 1, class: { heading: "text-lg" } },
    { size: "sm", depth: 2, class: { heading: "text-base" } },
    { size: "sm", depth: 3, class: { heading: "text-sm" } },
    { size: "sm", depth: 4, class: { heading: "text-sm text-muted" } },
    { size: "sm", depth: [5, 6], class: { heading: "text-xs text-muted" } },
  ],
  defaultVariants: { size: "md", align: "left" },
});
