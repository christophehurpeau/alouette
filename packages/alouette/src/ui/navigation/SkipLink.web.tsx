import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { InternalLinkButton } from "../actions/Button";
import { mainRegionId } from "../layout/mainRegionId";
import type { SkipLinkProps } from "./SkipLink";

// Clipped rather than transparent: a clipped element keeps its Tab stop but
// catches no pointer, so it never covers the header's brand. `active:` holds it
// through a mouse press, which may end `:focus-visible` before the click.
// `z-[10000]` is the level of `Popover`, above any header an app makes sticky.
// Both insets with `w-fit` cap a long label to the viewport, where it wraps;
// `top-sm` puts it on the row of an `AppHeader`, and the panels' `shadow-l`
// lifts it off what it covers there.
const skipLinkVariants = tv({
  base: "fixed inset-x-m top-sm z-[10000] w-fit",
  variants: {
    // A real press flattens it through `active:`, a forced one has no such state.
    pressed: { true: "", false: "shadow-l" },
    forced: {
      true: "",
      false:
        "[clip-path:inset(50%)] focus-visible:[clip-path:none] active:[clip-path:none]",
    },
  },
});

// A stack navigator keeps the previous screens in the document, hidden, each
// with its own main region: only a rendered one can take the focus.
function findTarget(id: string): HTMLElement {
  const target = [
    ...document.querySelectorAll<HTMLElement>(`[id="${CSS.escape(id)}"]`),
  ].find((element) => element.getClientRects().length > 0);
  if (!target) {
    throw new Error(`SkipLink: no visible element has the id "${id}"`);
  }
  return target;
}

// A region is focusable only for as long as it holds this focus: a lasting
// tabindex would let a click anywhere inside it take the focus. Its ring is
// dropped too, the browser's own framing the whole page.
function focusRegion(target: HTMLElement): void {
  const { outline } = target.style;
  target.tabIndex = -1;
  target.style.outline = "none";

  const onBlur = (): void => {
    // The window lost the focus, not the region.
    if (document.activeElement === target) return;
    target.removeEventListener("blur", onBlur);
    target.removeAttribute("tabindex");
    target.style.outline = outline;
  };
  target.addEventListener("blur", onBlur);
  target.focus({ preventScroll: true });
}

function skipTo(id: string): void {
  const target = findTarget(id);
  if (target.tabIndex >= 0 || target.hasAttribute("tabindex")) {
    target.focus({ preventScroll: true });
  } else {
    focusRegion(target);
  }
  // Unlike the scroll of `focus()`, it always brings the start of the target
  // to the top, less its `scroll-margin` and the scroller's `scroll-padding`.
  target.scrollIntoView({ block: "start" });
}

/**
 * The first Tab stop of a page, invisible until the keyboard reaches it, that
 * moves the focus past the header and the navigation (WCAG 2.4.1).
 *
 * It moves the focus itself and leaves the URL alone: followed as a link, a
 * hash adds an entry to the history and goes through the app's router, which
 * may not move the focus.
 *
 * Neutral `tonal` whatever the scope: its ring is drawn on its own ground, so
 * it reads over any header or accent.
 */
export function SkipLink({
  href = `#${mainRegionId}`,
  label = "Skip to main content",
  forceStyle,
}: SkipLinkProps): ReactNode {
  return (
    <InternalLinkButton
      href={href}
      text={label}
      accent="neutral"
      forceStyle={forceStyle}
      className={skipLinkVariants({
        forced: forceStyle !== undefined,
        pressed: forceStyle === "press",
      })}
      onPress={(event) => {
        event.preventDefault();
        skipTo(href.slice(1));
      }}
    />
  );
}
