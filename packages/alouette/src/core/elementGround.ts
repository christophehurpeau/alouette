// What an element is painted on, read from the computed styles: web only, for
// the development warnings of `useGroundWarningRef.web.ts`.

// Only a zero alpha channel: `rgba(r, g, b, 0)` or `… / 0)`, never an opaque
// `rgb(255, 200, 0)` whose blue channel happens to be 0.
const transparentAlpha = /^rgba\((?:[^,]*,){3}\s*0\)$|\/\s*0\)$/;

const isTransparent = (color: string): boolean =>
  color === "" || color === "transparent" || transparentAlpha.test(color);

// A computed color only spells its alpha when it is below 1.
const isOpaque = (color: string): boolean =>
  !isTransparent(color) && !color.startsWith("rgba(") && !color.includes("/");

interface SharedGround {
  ground: string;
  /** The ancestor painting the ground. */
  behind: HTMLElement;
}

/**
 * The first ground behind `element`, when it is the color `element` is painted
 * with. A translucent ground or an image in between leaves the color unknown.
 */
export function findSharedGround(
  element: HTMLElement,
): SharedGround | undefined {
  const ground = getComputedStyle(element).backgroundColor;
  if (!isOpaque(ground)) return undefined;
  for (
    let behind = element.parentElement;
    behind;
    behind = behind.parentElement
  ) {
    const { backgroundColor, backgroundImage } = getComputedStyle(behind);
    if (backgroundImage !== "none") return undefined;
    if (isTransparent(backgroundColor)) continue;
    return backgroundColor === ground ? { ground, behind } : undefined;
  }
  return undefined;
}

interface ShadowLayers {
  hasInset: boolean;
  hasDrop: boolean;
}

function readShadowLayers(boxShadow: string): ShadowLayers {
  const layers: ShadowLayers = { hasInset: false, hasDrop: false };
  // The commas between the layers, not those of their colors.
  for (const layer of boxShadow.split(/,(?![^(]*\))/)) {
    const [color = ""] = /[a-z]+\([^)]*\)/.exec(layer) ?? [];
    // Neither offset nor blur: a ring, or a layer Tailwind leaves empty.
    const [x, y, blur] = (layer.match(/-?[\d.]+px/g) ?? []).map(
      Number.parseFloat,
    );
    if (isTransparent(color) || (!x && !y && !blur)) continue;
    if (layer.includes("inset")) layers.hasInset = true;
    else layers.hasDrop = true;
  }
  return layers;
}

let colorParser: CanvasRenderingContext2D | null | undefined;

/** A token is written in hex or oklch, a computed color in rgb or oklch. */
function normalizeColor(color: string): string {
  colorParser ??= document.createElement("canvas").getContext("2d");
  if (!colorParser) return color;
  colorParser.fillStyle = color;
  return colorParser.fillStyle;
}

function isPaintedWith(
  style: CSSStyleDeclaration,
  token: "--color-lowered" | "--color-screen",
): boolean {
  const color = style.getPropertyValue(token);
  return (
    color !== "" &&
    normalizeColor(color) === normalizeColor(style.backgroundColor)
  );
}

/** The recessed material: an inset shadow alone, on a ground. */
export function isLowered(element: HTMLElement): boolean {
  const style = getComputedStyle(element);
  if (isTransparent(style.backgroundColor)) return false;
  const { hasInset, hasDrop } = readShadowLayers(style.boxShadow);
  return hasInset && !hasDrop;
}

/**
 * The raised panel `element` is in: an ancestor casting a shadow from its own
 * ground. A `screen` or `lowered` ground ends the search: what it holds is no
 * longer on the panel, as in the raised panel of an `AppSidebarLayout`, which
 * is a screen.
 */
export function findRaisedPanel(element: HTMLElement): HTMLElement | undefined {
  for (
    let ancestor = element.parentElement;
    ancestor;
    ancestor = ancestor.parentElement
  ) {
    const style = getComputedStyle(ancestor);
    if (style.backgroundImage !== "none") return undefined;
    if (isTransparent(style.backgroundColor)) continue;
    if (
      isPaintedWith(style, "--color-screen") ||
      isPaintedWith(style, "--color-lowered")
    ) {
      return undefined;
    }
    if (readShadowLayers(style.boxShadow).hasDrop) return ancestor;
  }
  return undefined;
}

function isLayerOver(element: Element, x: number, y: number): boolean {
  const { display, position } = getComputedStyle(element);
  // A theme scope has no box of its own.
  if (display === "contents") {
    return [...element.children].some((child) => isLayerOver(child, x, y));
  }
  if (position !== "absolute" && position !== "fixed") return false;
  const { left, right, top, bottom } = element.getBoundingClientRect();
  return left <= x && x <= right && top <= y && y <= bottom;
}

/**
 * Whether a layer that is not an ancestor lies under (or over) `element`: its
 * ground may be the one seen, as the sheet of a `SheetWithTabs`, painted
 * beside its content.
 */
export function hasLayerBetween(
  element: HTMLElement,
  behind: HTMLElement,
): boolean {
  const box = element.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  for (
    let branch = element;
    branch !== behind && branch.parentElement;
    branch = branch.parentElement
  ) {
    for (const sibling of branch.parentElement.children) {
      if (sibling !== branch && isLayerOver(sibling, x, y)) return true;
    }
  }
  return false;
}

/** Under way, and with an end to wait for. */
const isEnding = ({ playState, effect }: Animation): boolean =>
  playState === "running" &&
  effect?.getComputedTiming().iterations !== Infinity;

/** The transitions and animations under way on `element`. */
export function findOwnAnimations(element: HTMLElement): Animation[] {
  return element.getAnimations().filter(isEnding);
}

/** Those on `element` and on what it is in. */
export function findSurroundingAnimations(element: HTMLElement): Animation[] {
  return document
    .getAnimations()
    .filter(
      (animation) =>
        animation.effect instanceof KeyframeEffect &&
        animation.effect.target?.contains(element) === true &&
        isEnding(animation),
    );
}
