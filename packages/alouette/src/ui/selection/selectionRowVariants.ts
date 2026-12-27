import { tv } from "../../core/tv";

// A bare label row (Radio, Checkbox) wears the `soft` material: no ground at
// rest, a surface tone on hover and press, and the inset focus ring that goes
// with it (the row passes `withFocusVisibleOutline="inset"`). Its indicator
// takes the press alone, so the label never moves. A grouped row stretches to
// its group, which shrinks to its widest row, so every option of a group has
// the same target; a standalone one keeps its own width. The label shrinks so
// a long one wraps inside the row (native Text does not shrink by default),
// and `py-control-inset` frames the lines it wraps to. The 22px indicator is a
// line tall, so it tops the label's first line, and the pair centers in the
// row, so a single line stays centered in the control height.
export const selectionRowVariants = tv({
  slots: {
    row: "group flex-row items-center rounded-xs px-xs py-control-inset min-h-control-md",
    content: "shrink flex-row items-start gap-xs",
    label: "shrink text-base",
  },
  variants: {
    standalone: {
      true: { row: "self-start" },
      false: {},
    },
    disabled: {
      true: { label: "text-disabled-sharp" },
      false: {
        row: "bg-interactive-soft-pressable hover:bg-interactive-soft-hover active:bg-interactive-soft-active",
        label: "text-sharp",
      },
    },
  },
});
