import { tv } from "../../core/tv";

// The shell scrolls as one page: the header and the footer are part of the
// scrolled content, not chrome pinned around it, so the screen keeps the whole
// viewport and the bar comes back by scrolling up.
// `position: sticky` has no React Native equivalent, so the rail's is `web:`-only
// and it scrolls with the page on device — where a bottom NavBar, not a side
// rail, is the navigation anyway.
export const appShellVariants = tv({
  slots: {
    frame: "min-h-full",
    // The page's ground rides with the content, which is opaque and always
    // fills the shell — the frame's own ground shows in one place only: the
    // band a bounce opens past an edge.
    content: "bg-screen",
    body: "flex-col md:flex-row",
    sidebar:
      "shrink-0 self-stretch p-sm md:p-m web:sticky web:top-0 web:max-h-screen",
    // `shrink` is not redundant with `grow`: React Native's shrink is 0, so the
    // screen would otherwise take its content's widest line as its width and
    // widen the row past the shell — and the scroll is vertical, so what leaves
    // the right edge is clipped, not reachable.
    main: "grow shrink",
  },
  variants: {
    // `flex-1` rather than `grow`: a zero basis, so the content is exactly the
    // scroll's height instead of at least it, and the body exactly what the
    // header and the footer leave — a definite height a screen can fill.
    fill: {
      true: { content: "flex-1 overflow-hidden", body: "flex-1" },
      false: { content: "grow", body: "grow" },
    },
    withHeader: {
      // That band bares the scroll container, never the content that slid away,
      // so the frame carries the ground each end needs: the `bar` header's
      // above, the screen's below, split at the middle where no band reaches.
      // React Native cannot paint a gradient on a ScrollView, so native keeps
      // the flat bar ground.
      true: {
        frame:
          "bg-highlight web:bg-linear-to-b web:from-highlight web:from-50% web:to-screen web:to-50%",
      },
      false: { frame: "bg-screen" },
    },
  },
});
