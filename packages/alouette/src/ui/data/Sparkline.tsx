import type { ReactNode } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { twMerge } from "../../core/twMerge";
import { AccentScope } from "../containers/AccentScope";
import { View } from "../primitives/View";
import { SparklineChart } from "./SparklineChart";

interface SparklineBaseProps {
  /**
   * The series, oldest first, at regular intervals. `null` or a non-finite
   * number is a missing value: a gap in the line, keeping its place.
   */
  data: readonly (number | null)[];
  /** Ink of the line. Defaults to the inherited accent, or `brand` outside an
   * accent scope. */
  accent?: AccentOrNeutral;
  /** Tints the area under the line. */
  area?: boolean;
  /** Puts a dot on the latest known value. */
  showLast?: boolean;
  /**
   * Value at the bottom of the box. Defaults to the lowest of `data`: give
   * the same `min` and `max` to sparklines that are compared. A value out of
   * them is drawn on the edge.
   */
  min?: number;
  /** Value at the top of the box. Defaults to the highest of `data`. */
  max?: number;
  /** In px. Defaults to 80, or to the `w-*` of `className`. */
  width?: number;
  /** In px. Defaults to 24, or to the `h-*` of `className`. */
  height?: number;
  className?: string;
}

interface LabelledSparklineProps extends SparklineBaseProps {
  /** The trend in words ("Sessions over the last 30 days, rising"): assistive
   * tech reads nothing else of the picture. */
  "aria-label": string;
  "aria-hidden"?: never;
}

interface DecorativeSparklineProps extends SparklineBaseProps {
  /** For a sparkline beside a text that already says the same. */
  "aria-hidden": true;
  "aria-label"?: never;
}

export type SparklineProps = DecorativeSparklineProps | LabelledSparklineProps;

/**
 * Word-sized line showing the shape of a series beside its figure. A picture,
 * not a chart to read values from: the figure is a text next to it.
 */
export function Sparkline({
  data,
  accent: accentProp,
  area = false,
  showLast = false,
  min,
  max,
  width,
  height,
  className,
  "aria-label": ariaLabel,
  "aria-hidden": ariaHidden,
}: SparklineProps): ReactNode {
  const accent = useAccentOrInheritedOrBrand(accentProp);

  return (
    <AccentScope accent={accent}>
      <View
        // Without it, iOS and Android skip a view that holds no text.
        accessible={!ariaHidden}
        role={ariaHidden ? undefined : "img"}
        aria-label={ariaLabel}
        aria-hidden={ariaHidden}
        className={twMerge("h-[24px] w-[80px]", className)}
        style={{ width, height }}
      >
        <SparklineChart
          data={data}
          min={min}
          max={max}
          area={area}
          showLast={showLast}
        />
      </View>
    </AccentScope>
  );
}
