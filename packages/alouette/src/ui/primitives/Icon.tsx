import {
  type ReactElement,
  type ReactNode,
  type SVGProps,
  cloneElement,
} from "react";
import type { ColorClassName } from "../../core/useColorToken";
import { useColorToken } from "../../core/useColorToken";

export type SVGIconElement = ReactElement<SVGProps<SVGSVGElement>>;

export interface IconProps {
  /**
   * A glyph of `alouette-icons`, or an SVG element drawn with `currentColor`.
   */
  icon: SVGIconElement;
  /** Square size in px. Defaults to 20. */
  size?: number;
  /**
   * Text-color className driving the icon tint, e.g. `text-sharp`,
   * `text-muted`, `text-accent`, `text-on-accent`, `text-disabled-muted`.
   * Defaults to `text-sharp`.
   */
  className?: ColorClassName;
}

export function Icon({
  icon,
  size = 20,
  className = "text-sharp",
}: IconProps): ReactNode {
  // RN SVG needs a concrete color, not a className. Resolve the text-* color
  // class to its --color-* token value via the active theme.
  const color = useColorToken(className);
  return cloneElement(icon, {
    color,
    width: size,
    height: size,
    // A glyph never handles a touch: it goes to the pressable around it, or
    // through to what lies under the glyph (an `InputText` slot over its field).
    pointerEvents: "none",
  });
}
