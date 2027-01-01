import { getContrastRatio } from "../../config/utils/colorContrast";

export type SwatchInk = "dark" | "light";

// The light theme's `on-accent` and `sharp`, which draw the two inks.
const lightInk = "#ffffff";
const darkInk = "#262626";

export function isHexColor(value: string): boolean {
  return /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(value);
}

/**
 * `#rgb` as `#rrggbb`, the only form `getContrastRatio` and a color input read.
 */
export function expandHex(color: string): string {
  return color.replace(/^#([\da-f])([\da-f])([\da-f])$/i, "#$1$1$2$2$3$3");
}

/** The ink that contrasts the most with a hex fill. */
export function getSwatchInk(color: string): SwatchInk {
  const fill = expandHex(color);
  return getContrastRatio(darkInk, fill) > getContrastRatio(lightInk, fill)
    ? "dark"
    : "light";
}
