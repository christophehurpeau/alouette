import {
  Children,
  type ReactElement,
  type ReactNode,
  cloneElement,
} from "react";
import type { VariantProps } from "tailwind-variants";
import { animationDurationsMs } from "../../animationDurationsMs";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { tv } from "../../core/tv";
import { useFoldingValue } from "../../core/useFoldingValue";
import { Box } from "../containers/Box";
import { CountText } from "../primitives/CountText";
import { View } from "../primitives/View";
import { IndicatorHalo } from "./IndicatorHalo";

// root, frame: the root takes whatever stretch the parent applies, so the
// frame keeps the child's own box, which the anchor's offsets are read from.
// anchor: a point, on the edge of the child. The halo is absolute in it and
// centers on it at any width: in flow, Yoga would measure it in the anchor's
// zero width and wrap the digits.
// pill, dot: in the accent's ink rather than its fill, as the counts of the
// navigation items, which holds 3:1 against the neutral and accented grounds.
const indicatorVariants = tv({
  slots: {
    root: "flex-row items-start",
    frame: "relative",
    anchor: "absolute z-1 size-0 flex-row flex-center",
    halo: "absolute web:w-max will-change-animation",
    pill: "flex-center h-[18px] min-w-[18px] px-[5px] rounded-full bg-accent",
    digits: "font-body-bold text-xs text-screen text-trim-cap",
    dot: "size-[10px] rounded-full bg-accent",
  },
  variants: {
    shape: {
      circle: {},
      square: {},
    },
    placement: {
      "top-end": {},
      "bottom-end": {},
    },
    phase: {
      idle: {},
      present: {},
      entering: { halo: "animate-zoom-in" },
      leaving: { halo: "animate-zoom-out" },
    },
  },
  compoundVariants: [
    // A circle meets the diagonal of its box at (1 - cos 45deg) / 2 of its
    // side, whatever its size.
    {
      shape: "circle",
      placement: "top-end",
      class: { anchor: "top-[14.65%] end-[14.65%]" },
    },
    {
      shape: "circle",
      placement: "bottom-end",
      class: { anchor: "bottom-[14.65%] end-[14.65%]" },
    },
    // A rounded corner sits 0.29 radius inside its box: 2px for `rounded-xs`.
    {
      shape: "square",
      placement: "top-end",
      class: { anchor: "top-[2px] end-[2px]" },
    },
    {
      shape: "square",
      placement: "bottom-end",
      class: { anchor: "bottom-[2px] end-[2px]" },
    },
  ],
  defaultVariants: { shape: "circle", placement: "top-end" },
});

type IndicatorVariantProps = VariantProps<typeof indicatorVariants>;

export interface IndicatorProps {
  /** A number to show. Nothing renders below 1, unless `showZero`. */
  count?: number;
  /** A mark without a number: unread, online. A visible `count` wins over it. */
  dot?: boolean;
  /**
   * What the mark says, in full: "3 unread notifications", "Online". Added to
   * the child's `aria-label` when it has one, such as an `IconButton`, and
   * announced after the child otherwise. Not read while there is no mark.
   */
  label: string;
  /** Above it, the count reads `99+`. */
  max?: number;
  showZero?: boolean;
  /** Defaults to the inherited accent, or `brand` outside an accent scope. */
  accent?: AccentOrNeutral;
  /**
   * The outline of the child: the mark is centered on the edge of a circle, or
   * on the corner of a `rounded-xs` square.
   */
  shape?: IndicatorVariantProps["shape"];
  placement?: IndicatorVariantProps["placement"];
  /**
   * The `bg-*` class of the ground behind the child, which the ring around the
   * mark takes: `bg-highlight` in an `AppHeader` or a `Modal`, `bg-screen` on
   * the page. Defaults to `bg-surface`, a card.
   */
  ringClassName?: string;
  /** One element with a size of its own: an `Avatar`, an `IconButton`, an `Icon`. */
  children: ReactElement<{ "aria-label"?: string }>;
}

/**
 * Pins a count or a dot to the corner of another element, over its edge and
 * outside of the layout. Display-only: the press goes to the child.
 */
export function Indicator({
  count,
  dot = false,
  label,
  max = 99,
  showZero = false,
  accent: accentProp,
  shape,
  placement,
  ringClassName = "bg-surface",
  children,
}: IndicatorProps): ReactNode {
  const accent = useAccentOrInheritedOrBrand(accentProp);
  const visibleCount =
    count !== undefined && (count > 0 || (showZero && count === 0))
      ? count
      : null;
  const mark: number | "dot" | null = visibleCount ?? (dot ? "dot" : null);
  const { shown, phase } = useFoldingValue(mark, animationDurationsMs.dismiss);
  const styles = indicatorVariants({ shape, placement, phase });

  const child = Children.only(children);
  const childLabel = child.props["aria-label"];
  const isSpokenByChild = childLabel !== undefined;
  const isSpokenByMark = mark !== null && !isSpokenByChild;

  return (
    <View className={styles.root()}>
      <View className={styles.frame()}>
        {isSpokenByChild && mark !== null
          ? cloneElement(child, { "aria-label": `${childLabel}, ${label}` })
          : child}
        {shown === null ? null : (
          <View className={styles.anchor()}>
            <IndicatorHalo
              className={styles.halo({ className: ringClassName })}
              {...(isSpokenByMark
                ? { accessible: true, role: "img", "aria-label": label }
                : { "aria-hidden": true })}
            >
              {shown === "dot" ? (
                <Box accent={accent} className={styles.dot()} />
              ) : (
                <Box accent={accent} className={styles.pill()}>
                  <CountText
                    count={shown}
                    max={max}
                    className={styles.digits()}
                  />
                </Box>
              )}
            </IndicatorHalo>
          </View>
        )}
      </View>
    </View>
  );
}
