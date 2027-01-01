import { type ReactNode, useId } from "react";
import { tv } from "../../core/tv";
import { CountText } from "../primitives/CountText";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { statGroupProps } from "./statGroupProps";

const statVariants = tv({
  slots: {
    frame: "shrink gap-xxs",
    header: "flex-row items-start gap-xxs",
    // One text-sm line tall (--text-sm × --text-sm--line-height): the icon
    // stays on the first line of a label that wraps.
    icon: "h-[1.225rem] shrink-0 justify-center",
    label: "shrink text-sm text-muted",
    figure: "shrink flex-row flex-wrap items-baseline gap-x-xxs",
    // The figure and a trend at its end, which wraps below when out of room.
    line: "flex-row flex-wrap items-baseline gap-x-m gap-y-xxs",
    value: "shrink font-heading-bold text-2xl tabular-nums",
    unit: "shrink text-base text-muted",
  },
});

const statPlaceholderVariants = tv({
  slots: {
    frame: "relative self-stretch",
    bar: "skeleton absolute left-0 rounded-xs",
  },
  variants: {
    line: {
      value: { bar: "inset-y-xxs w-3/5" },
      trend: { bar: "inset-y-[2px] w-4/5" },
    },
  },
});

interface StatPlaceholderProps {
  line: "trend" | "value";
  children: ReactNode;
}

/** A skeleton bar over the line it stands for, which keeps its own height. */
function StatPlaceholder({ line, children }: StatPlaceholderProps): ReactNode {
  const styles = statPlaceholderVariants({ line });
  return (
    <View aria-hidden className={styles.frame()}>
      <View className="opacity-0">{children}</View>
      <View className={styles.bar()} />
    </View>
  );
}

export type StatTrendPlacement = "below" | "end";

interface StatBaseProps {
  /**
   * BCP 47 tag whose decimal separator a number `value` is written with
   * (`fr-FR` shows `2,5`), the app's own. Defaults to a point.
   */
  locale?: string;
  /** Follows the value, smaller: `"ms"`, `"EUR"`. */
  unit?: string;
  /** A `StatTrend`. */
  trend?: ReactNode;
  /**
   * `"end"` puts the trend after the figure, on its baseline, and below it only
   * when they do not fit on one line. Defaults to `"below"`.
   */
  trendPlacement?: StatTrendPlacement;
  /** Sizes the figure, its placeholder included: `"text-4xl"`. */
  valueClassName?: string;
  className?: string;
}

interface StatLabelProps {
  /** What the figure measures. Names the group for assistive tech. */
  label: string;
  /** Leads the label, tinted with the current accent. Decorative. */
  icon?: SVGIconElement;
  "aria-labelledby"?: never;
}

interface StatLabelledbyProps {
  label?: never;
  icon?: never;
  /**
   * The `id` of a text already on screen that says what the figure measures, as
   * the heading of its card, in place of `label`. Native does not link the two:
   * put that text right before the `Stat`.
   */
  "aria-labelledby": string;
}

interface StatLoadedProps {
  /**
   * The figure, formatted by the app. A number is shown as is, but for the
   * decimal separator of `locale`, and rises or drops into place when it
   * changes.
   */
  value: number | string;
  loading?: false;
}

interface StatLoadingProps {
  /** The last known figure, if any: hidden, it only holds its room. */
  value?: number | string;
  /**
   * Replaces the value and the trend with placeholders of the same height.
   * Pass a `trend` while loading too, even an empty one, to hold its line.
   */
  loading: true;
}

export type StatProps = StatBaseProps &
  (StatLabelledbyProps | StatLabelProps) &
  (StatLoadedProps | StatLoadingProps);

/**
 * One key figure: its label, its value and how it moved, announced as one unit.
 * Draws no surface: it sits in the card or the header the app gives it.
 */
export function Stat({
  label,
  value,
  locale,
  unit,
  trend,
  trendPlacement = "below",
  icon,
  loading = false,
  valueClassName,
  className,
  "aria-labelledby": ariaLabelledby,
}: StatProps): ReactNode {
  const labelId = useId();
  const styles = statVariants();
  const valueClasses = styles.value({ class: valueClassName });
  const unitText =
    unit === undefined ? null : <Text className={styles.unit()}>{unit}</Text>;

  const figure = (
    <View className={styles.figure()}>
      {typeof value === "number" && !loading ? (
        <CountText count={value} locale={locale} className={valueClasses} />
      ) : (
        // A no-break space holds the line of a value not known yet.
        <Text className={valueClasses}>{value ?? "\u00A0"}</Text>
      )}
      {unitText}
    </View>
  );
  const isTrendAtEnd = Boolean(trend) && trendPlacement === "end";
  const valueLine = isTrendAtEnd ? (
    <View className={styles.line()}>
      {figure}
      {trend}
    </View>
  ) : (
    figure
  );
  const trendLine = isTrendAtEnd ? null : trend;

  return (
    <View
      {...statGroupProps(ariaLabelledby ?? labelId)}
      aria-busy={loading}
      className={styles.frame({ class: className })}
    >
      {label === undefined ? null : (
        <View className={styles.header()}>
          {icon ? (
            <View aria-hidden className={styles.icon()}>
              <Icon icon={icon} size={16} className="text-accent" />
            </View>
          ) : null}
          <Text id={labelId} className={styles.label()}>
            {label}
          </Text>
        </View>
      )}
      {loading ? (
        <StatPlaceholder line="value">{valueLine}</StatPlaceholder>
      ) : (
        valueLine
      )}
      {loading && trendLine ? (
        <StatPlaceholder line="trend">{trendLine}</StatPlaceholder>
      ) : (
        trendLine
      )}
    </View>
  );
}
