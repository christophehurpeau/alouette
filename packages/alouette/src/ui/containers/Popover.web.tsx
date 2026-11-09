import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import type { PopoverProps } from "./Popover";
import { PortalAccentScope } from "./PortalAccentScope";
import { PortalClickBoundary } from "./PortalClickBoundary";

// Above react-native-web's `Modal`, which positions its own portal at
// `zIndex: 9999` — a popover inside a Modal/AlertDialog would otherwise open
// behind the dialog it belongs to.
const aboveModalClassName = "z-[10000]";

interface AnchorPosition {
  top: number;
  bottom: number;
  left: number;
  width: number;
  /** Without a classic scrollbar, unlike `100vw`. */
  viewportWidth: number;
}

function readAnchorPosition(anchor: HTMLElement): AnchorPosition {
  const rect = anchor.getBoundingClientRect();
  // Page coordinates rather than viewport ones: the portal lands in `body`, so
  // an absolutely positioned popover then follows the page as it scrolls and
  // only needs recomputing when the anchor itself moves.
  return {
    top: rect.top + window.scrollY,
    bottom: rect.bottom + window.scrollY,
    left: rect.left + window.scrollX,
    width: rect.width,
    viewportWidth: document.documentElement.clientWidth,
  };
}

const viewportGutterPx = 8;

function offsetIntoViewport(
  naturalLeft: number,
  panelWidth: number,
  viewportWidth: number,
): number {
  const maxLeft = viewportWidth - viewportGutterPx - panelWidth;
  return (
    Math.max(viewportGutterPx, Math.min(naturalLeft, maxLeft)) - naturalLeft
  );
}

export function Popover({
  open,
  onClose,
  anchorRef,
  align = "start",
  width = "anchor",
  side = "bottom",
  placement = "center",
  accent,
  "aria-label": ariaLabel,
  children,
}: PopoverProps): ReactNode {
  const contentRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<AnchorPosition>();
  const [offsetX, setOffsetX] = useState(0);

  useLayoutEffect(() => {
    const anchor = anchorRef?.current as HTMLElement | null | undefined;
    if (!open || !anchor) return undefined;
    const update = (): void => {
      setPosition(readAnchorPosition(anchor));
    };
    update();
    // Capture phase, so the popover also follows a nested scroll container
    // between the anchor and the page — those events do not bubble to window.
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [anchorRef, open]);

  // Measured once laid out, before paint, and again whenever the content
  // resizes it: the panel's width is its content's. Where the panel would sit
  // untranslated follows from the box and the alignment, never from the
  // offset already applied, so a measure is right whatever was rendered.
  useLayoutEffect(() => {
    const box = contentRef.current;
    const panel = panelRef.current;
    if (!position || !box || !panel) return undefined;
    const slideIntoViewport = (): void => {
      const boxRect = box.getBoundingClientRect();
      const panelWidth = panel.getBoundingClientRect().width;
      const naturalLeft =
        align === "end" ? boxRect.right - panelWidth : boxRect.left;
      setOffsetX(
        offsetIntoViewport(naturalLeft, panelWidth, position.viewportWidth),
      );
    };
    slideIntoViewport();
    const observer = new ResizeObserver(slideIntoViewport);
    observer.observe(panel);
    return () => {
      observer.disconnect();
    };
  }, [position, align, width]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") onClose();
    };
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target as Node;
      const anchor = anchorRef?.current as HTMLElement | null | undefined;
      // A press on the anchor is the trigger's own business — closing here
      // would fight the toggle that press is about to run.
      if (contentRef.current?.contains(target) || anchor?.contains(target)) {
        return;
      }
      onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, onClose, anchorRef]);

  if (!open) return null;

  const content = (
    <PortalClickBoundary>
      <PortalAccentScope accent={accent}>{children}</PortalAccentScope>
    </PortalClickBoundary>
  );

  if (!anchorRef) {
    // Nothing to measure against: present the overlay native renders, rather
    // than rendering nothing at all. The fill is click-through, so a press
    // outside the content still reaches the page and closes the popover.
    return createPortal(
      <div
        ref={contentRef}
        aria-label={ariaLabel}
        className={`pointer-events-none fixed inset-0 flex flex-col px-xl ${aboveModalClassName} ${
          placement === "top" ? "justify-start pt-xl" : "justify-center"
        }`}
      >
        <div className="pointer-events-auto">{content}</div>
      </div>,
      document.body,
    );
  }

  if (!position) return null;

  return createPortal(
    // The box keeps the anchor's own width and the panel is laid out inside it:
    // a flex item wider than its row overflows away from the edge it is
    // justified against — `justify-end` therefore pins the panel's right edge
    // to the anchor's. A `content` panel is `shrink-0`, or it would shrink to
    // the row down to its min-content width and wrap a tooltip after every
    // word; where that overflow crosses an edge of the viewport, `offsetX`
    // slides it back in, and it is never wider than the viewport.
    <div
      ref={contentRef}
      aria-label={ariaLabel}
      className={`absolute flex flex-row ${
        align === "end" ? "justify-end" : "justify-start"
      } ${side === "top" ? "-translate-y-full" : ""} ${aboveModalClassName}`}
      style={{
        top: side === "top" ? position.top : position.bottom,
        left: position.left,
        width: position.width,
      }}
    >
      {width === "content" ? (
        <div
          ref={panelRef}
          className="w-max shrink-0"
          style={{
            maxWidth: position.viewportWidth - 2 * viewportGutterPx,
            translate: `${offsetX}px 0`,
          }}
        >
          {content}
        </div>
      ) : (
        <div className="w-full">{content}</div>
      )}
    </div>,
    document.body,
  );
}
