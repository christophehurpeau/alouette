import {
  type CSSProperties,
  type ReactNode,
  use,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "../../core/ReducedMotionContext";
import { tv } from "../../core/tv";
import { useHoldWhile } from "./ListHoldContext";
import type { PopoverProps } from "./Popover";
import { PopoverAvailableHeightContext } from "./PopoverAvailableHeight";
import { PortalAccentScope } from "./PortalAccentScope";
import { PortalClickBoundary } from "./PortalClickBoundary";
import { PortalHostContext } from "./PortalHostContext";
import { type EdgeRect, placePanel } from "./placePanel";
import { swallowNextEscapeKeyUp } from "./swallowNextEscapeKeyUp";
import { enterAnimationClassName, useExitGhost } from "./useExitGhost";

type PopoverSide = NonNullable<PopoverProps["side"]>;
type PopoverAlign = NonNullable<PopoverProps["align"]>;
type PopoverWidth = NonNullable<PopoverProps["width"]>;

function isLateral(side: PopoverSide): side is "left" | "right" {
  return side === "left" || side === "right";
}

// Anchored, the box sits against the side of the anchor it opens on, as long
// as the anchor across that side, and the panel is laid out inside it: a flex
// item longer than its line overflows away from the edge it is justified
// against — `justify-end` therefore pins the panel's far edge (right below or
// above the anchor, bottom beside it) to the anchor's. A `content` panel is
// `shrink-0`, or it would shrink to the line down to its min-content width and
// wrap a tooltip after every word. Beside the anchor, the box itself takes the
// panel's width, which the translate of a `left` box is a percentage of.
//
// Without an anchor, the overlay fill is click-through, so a press outside the
// content still reaches the page and closes the popover.
//
// The motion is on an element of its own inside the panel, growing from the
// corner next to the anchor: the box and the panel carry the translates of the
// placement, and are measured, which a scale would distort.
//
// `z-[10000]`: above react-native-web's `Modal`, which positions its own portal
// at `zIndex: 9999`, for a popover of the page still open under a dialog.
const popoverVariants = tv({
  slots: {
    box: "absolute flex z-[10000]",
    panel: "",
    overlay: "pointer-events-none fixed inset-0 flex flex-col px-xl z-[10000]",
    overlayContent: "pointer-events-auto",
    motion: "",
    overlayMotion: "",
  },
  variants: {
    side: {
      bottom: { box: "flex-row" },
      top: { box: "flex-row -translate-y-full" },
      left: { box: "flex-col -translate-x-full" },
      right: { box: "flex-col" },
    },
    animated: {
      true: {
        motion: enterAnimationClassName,
        overlayMotion: enterAnimationClassName,
      },
    },
    align: {
      start: { box: "justify-start" },
      end: { box: "justify-end" },
      center: { box: "justify-center" },
    },
    width: {
      anchor: { panel: "w-full" },
      content: { panel: "w-max shrink-0" },
      atLeastAnchor: { panel: "w-max shrink-0" },
    },
    // The box stays where the panel would open unflipped: with the panel's
    // height, it would make the page scroll past its bottom edge.
    anchoredToRect: {
      true: { box: "h-0 items-start" },
    },
    placement: {
      top: { overlay: "justify-start pt-xl", overlayMotion: "origin-top" },
      center: { overlay: "justify-center" },
    },
  },
  compoundVariants: [
    {
      side: ["left", "right"],
      width: ["content", "atLeastAnchor"],
      class: { box: "w-max" },
    },
    { side: "bottom", align: "start", class: { motion: "origin-top-left" } },
    { side: "bottom", align: "end", class: { motion: "origin-top-right" } },
    { side: "top", align: "start", class: { motion: "origin-bottom-left" } },
    { side: "top", align: "end", class: { motion: "origin-bottom-right" } },
    { side: "left", align: "start", class: { motion: "origin-top-right" } },
    { side: "left", align: "end", class: { motion: "origin-bottom-right" } },
    { side: "right", align: "start", class: { motion: "origin-top-left" } },
    { side: "right", align: "end", class: { motion: "origin-bottom-left" } },
    { side: "bottom", align: "center", class: { motion: "origin-top" } },
    { side: "top", align: "center", class: { motion: "origin-bottom" } },
    { side: "left", align: "center", class: { motion: "origin-right" } },
    { side: "right", align: "center", class: { motion: "origin-left" } },
    // As wide as the anchor, the panel unrolls from the whole edge.
    { side: "bottom", width: "anchor", class: { motion: "origin-top" } },
    { side: "top", width: "anchor", class: { motion: "origin-bottom" } },
  ],
});

interface AnchorPosition {
  top: number;
  bottom: number;
  left: number;
  right: number;
  width: number;
  height: number;
  /** Between the anchor and the left edge of the viewport. */
  spaceLeft: number;
  /** Between the anchor and the right edge of the viewport. */
  spaceRight: number;
  /** Between the anchor and the top edge of the viewport. */
  spaceTop: number;
  /** Between the anchor and the bottom edge of the viewport. */
  spaceBottom: number;
  /** Without a classic scrollbar, unlike `100vw`. */
  viewportWidth: number;
  viewportHeight: number;
}

function readViewportSize(): Pick<
  AnchorPosition,
  "viewportHeight" | "viewportWidth"
> {
  const { clientWidth, clientHeight } = document.documentElement;
  return { viewportWidth: clientWidth, viewportHeight: clientHeight };
}

interface Point {
  x: number;
  y: number;
}

/** Where the coordinates of a popover start, in the viewport. */
function readOrigin(host: HTMLElement | undefined): Point {
  // Page coordinates in `body`: an absolutely positioned popover then follows
  // the page as it scrolls and only needs recomputing when the anchor itself
  // moves.
  if (!host) return { x: -window.scrollX, y: -window.scrollY };
  const { left, top } = host.getBoundingClientRect();
  return { x: left, y: top };
}

function readAnchorPosition(
  rect: EdgeRect,
  host: HTMLElement | undefined,
): AnchorPosition {
  const { viewportWidth, viewportHeight } = readViewportSize();
  const origin = readOrigin(host);
  return {
    top: rect.top - origin.y,
    bottom: rect.bottom - origin.y,
    left: rect.left - origin.x,
    right: rect.right - origin.x,
    width: rect.right - rect.left,
    height: rect.bottom - rect.top,
    spaceLeft: rect.left,
    spaceRight: viewportWidth - rect.right,
    spaceTop: rect.top,
    spaceBottom: viewportHeight - rect.bottom,
    viewportWidth,
    viewportHeight,
  };
}

const viewportGutterPx = 8;
// Room for a menu's header and a few rows: an anchor close to the viewport
// edge it opens towards leaves less than that, and a panel capped to it would
// shrink to a sliver, or to nothing. It runs past the edge instead, and the
// page scrolls to it.
const minAvailableHeightPx = 200;

// Beside the anchor the panel slides vertically back inside the viewport, so
// all of it is available; below or above, only the room left on that side is,
// since the side is never flipped.
function availableHeightFor(
  side: PopoverSide,
  position: AnchorPosition,
): number {
  if (isLateral(side)) {
    return Math.max(
      minAvailableHeightPx,
      position.viewportHeight - 2 * viewportGutterPx,
    );
  }
  const space = side === "top" ? position.spaceTop : position.spaceBottom;
  return Math.max(minAvailableHeightPx, space - viewportGutterPx);
}

function offsetIntoViewport(
  naturalStart: number,
  panelSize: number,
  viewportSize: number,
): number {
  const maxStart = viewportSize - viewportGutterPx - panelSize;
  return (
    Math.max(viewportGutterPx, Math.min(naturalStart, maxStart)) - naturalStart
  );
}

/** Where the alignment puts the panel, along an edge of its box. */
function alignedStart(
  align: PopoverAlign,
  boxStart: number,
  boxSize: number,
  panelSize: number,
): number {
  if (align === "start") return boxStart;
  const slack = boxSize - panelSize;
  return boxStart + (align === "center" ? slack / 2 : slack);
}

interface PanelOffsetParams {
  side: PopoverSide;
  align: PopoverAlign;
  box: DOMRect;
  panel: DOMRect;
  position: AnchorPosition;
}

/**
 * How far to slide the panel across its side (vertically beside the anchor,
 * horizontally below or above it) to keep it inside the viewport. Where it
 * would sit untranslated follows from the box and the alignment, never from
 * the offset already applied, so a measure is right whatever was rendered.
 */
function crossAxisOffset({
  side,
  align,
  box,
  panel,
  position,
}: PanelOffsetParams): Point {
  if (isLateral(side)) {
    const naturalTop = alignedStart(align, box.top, box.height, panel.height);
    return {
      x: 0,
      y: offsetIntoViewport(naturalTop, panel.height, position.viewportHeight),
    };
  }
  const naturalLeft = alignedStart(align, box.left, box.width, panel.width);
  return {
    x: offsetIntoViewport(naturalLeft, panel.width, position.viewportWidth),
    y: 0,
  };
}

/**
 * How far to move the panel from the bottom left corner of an `anchorRect`,
 * read off the box, which follows the page as it scrolls.
 */
function anchorRectOffset({
  box,
  panel,
  position,
}: Pick<PanelOffsetParams, "box" | "panel" | "position">): Point {
  const { left, top } = placePanel({
    anchor: {
      left: box.left,
      right: box.left + position.width,
      top: box.top - position.height,
      bottom: box.top,
    },
    panel,
    bounds: {
      left: viewportGutterPx,
      top: viewportGutterPx,
      right: position.viewportWidth - viewportGutterPx,
      bottom: position.viewportHeight - viewportGutterPx,
    },
  });
  return { x: left - box.left, y: top - box.top };
}

function boxStyleFor(
  side: PopoverSide,
  width: PopoverWidth,
  position: AnchorPosition,
): CSSProperties {
  if (isLateral(side)) {
    return {
      top: position.top,
      left: side === "left" ? position.left : position.right,
      height: position.height,
      width: width === "anchor" ? position.width : undefined,
    };
  }
  return {
    top: side === "top" ? position.top : position.bottom,
    left: position.left,
    width: position.width,
  };
}

// Never wider than the viewport, nor, beside the anchor, than the room left
// on that side.
function maxPanelWidth(side: PopoverSide, position: AnchorPosition): number {
  if (side === "left") {
    return Math.max(0, position.spaceLeft - viewportGutterPx);
  }
  if (side === "right") {
    return Math.max(0, position.spaceRight - viewportGutterPx);
  }
  return position.viewportWidth - 2 * viewportGutterPx;
}

interface PanelStyleParams {
  side: PopoverSide;
  width: PopoverWidth;
  position: AnchorPosition;
  offset: Point;
}

// The minimum is capped to the maximum, since CSS lets a `min-width` win over a
// `max-width`.
function panelStyleFor({
  side,
  width,
  position,
  offset,
}: PanelStyleParams): CSSProperties {
  const maxWidth = maxPanelWidth(side, position);
  return {
    maxWidth,
    minWidth:
      width === "atLeastAnchor"
        ? Math.min(position.width, maxWidth)
        : undefined,
    translate: `${offset.x}px ${offset.y}px`,
  };
}

export function Popover({
  open,
  onClose,
  anchorRef,
  anchorRect,
  align = "start",
  width = "anchor",
  side = "bottom",
  placement = "center",
  accent,
  "aria-label": ariaLabel,
  children,
}: PopoverProps): ReactNode {
  const contentRef = useRef<HTMLDivElement>(null);
  const contentRefCallback = useExitGhost(contentRef);
  const reducedMotion = useReducedMotion();
  const portalHost = use(PortalHostContext);
  const panelRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<AnchorPosition>();
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });
  // Portaled outside the scope's node: the pointer "leaves" the list while
  // it is on the popover, so the popover holds it through context.
  useHoldWhile(open);

  useLayoutEffect(() => {
    if (!open || portalHost === null) return undefined;
    if (anchorRect) {
      setPosition(readAnchorPosition(anchorRect, portalHost));
      // The rect was read in the viewport as it opened: only the bounds are
      // read again, the box keeping its place in the page.
      const updateBounds = (): void => {
        setPosition(
          (previous) => previous && { ...previous, ...readViewportSize() },
        );
      };
      window.addEventListener("resize", updateBounds);
      return () => {
        window.removeEventListener("resize", updateBounds);
      };
    }
    const anchor = anchorRef?.current as HTMLElement | null | undefined;
    if (!anchor) return undefined;
    const update = (): void => {
      setPosition(
        readAnchorPosition(anchor.getBoundingClientRect(), portalHost),
      );
    };
    // The popover's own scroll (a long menu's items) does not move the anchor:
    // following it would re-measure and re-render on every frame.
    const onScroll = (event: Event): void => {
      if (contentRef.current?.contains(event.target as Node)) return;
      update();
    };
    update();
    // Capture phase, so the popover also follows a nested scroll container
    // between the anchor and the page — those events do not bubble to window.
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", update);
    };
  }, [anchorRef, anchorRect, open, portalHost]);

  // Measured once laid out, before paint, and again whenever the content
  // resizes it: the panel's size across its side is its content's.
  useLayoutEffect(() => {
    const box = contentRef.current;
    const panel = panelRef.current;
    if (!position || !box || !panel) return undefined;
    const slideIntoViewport = (): void => {
      const rects = {
        box: box.getBoundingClientRect(),
        panel: panel.getBoundingClientRect(),
        position,
      };
      const next = anchorRect
        ? anchorRectOffset(rects)
        : crossAxisOffset({ side, align, ...rects });
      setOffset((previous) =>
        previous.x === next.x && previous.y === next.y ? previous : next,
      );
    };
    slideIntoViewport();
    const observer = new ResizeObserver(slideIntoViewport);
    observer.observe(panel);
    return () => {
      observer.disconnect();
    };
  }, [anchorRect, position, side, align, width]);

  useEffect(() => {
    if (!open) return undefined;
    // On `window` in the capture phase: the owner may close the popover on
    // this very keydown (downshift does), which unmounts it before the
    // event reaches a document listener.
    const onKeyDownCapture = (event: KeyboardEvent): void => {
      if (event.key === "Escape") swallowNextEscapeKeyUp();
    };
    window.addEventListener("keydown", onKeyDownCapture, true);
    return () => {
      window.removeEventListener("keydown", onKeyDownCapture, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") onClose("escape");
    };
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target as Node;
      const anchor = anchorRef?.current as HTMLElement | null | undefined;
      // A press on the anchor is the trigger's own business — closing here
      // would fight the toggle that press is about to run.
      if (contentRef.current?.contains(target) || anchor?.contains(target)) {
        return;
      }
      onClose("outsidePress");
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, onClose, anchorRef]);

  // A dialog mounting with an open popover: its host comes right after.
  if (!open || portalHost === null) return null;

  const portalContainer = portalHost ?? document.body;
  const content = (
    <PortalClickBoundary>
      <PortalAccentScope accent={accent}>{children}</PortalAccentScope>
    </PortalClickBoundary>
  );
  const styles = popoverVariants({
    side,
    align,
    width,
    placement,
    anchoredToRect: anchorRect !== undefined,
    animated: !reducedMotion,
  });
  // A name is only announced on an element with a role: a labelled popover is
  // a non-modal dialog, its content kept in the page's flow of focus.
  const role = ariaLabel === undefined ? undefined : "dialog";

  if (!anchorRef && !anchorRect) {
    // Nothing to measure against: present the overlay native renders, rather
    // than rendering nothing at all.
    return createPortal(
      <div ref={contentRefCallback} className={styles.overlay()}>
        <div
          role={role}
          aria-label={ariaLabel}
          className={styles.overlayContent()}
        >
          <div className={styles.overlayMotion()}>{content}</div>
        </div>
      </div>,
      portalContainer,
    );
  }

  if (!position) return null;

  const anchoredContent = (
    <PopoverAvailableHeightContext
      value={
        anchorRect
          ? position.viewportHeight - 2 * viewportGutterPx
          : availableHeightFor(side, position)
      }
    >
      <div
        className={styles.motion()}
        style={
          anchorRect
            ? { transformOrigin: `${-offset.x}px ${-offset.y}px` }
            : undefined
        }
      >
        {content}
      </div>
    </PopoverAvailableHeightContext>
  );

  // Where the panel's overflow crosses an edge of the viewport, `offset`
  // slides it back in. Below or above the anchor, an `anchor` panel is the
  // anchor's width and has nothing to slide.
  return createPortal(
    <div
      ref={contentRefCallback}
      role={role}
      aria-label={ariaLabel}
      className={styles.box()}
      style={boxStyleFor(side, width, position)}
    >
      {isLateral(side) || width !== "anchor" ? (
        <div
          ref={panelRef}
          className={styles.panel()}
          style={panelStyleFor({ side, width, position, offset })}
        >
          {anchoredContent}
        </div>
      ) : (
        <div className={styles.panel()}>{anchoredContent}</div>
      )}
    </div>,
    portalContainer,
  );
}
