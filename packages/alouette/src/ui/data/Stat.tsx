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
    figure: "flex-row flex-wrap items-baseline gap-x-xxs",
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

export interface StatProps {
  /** What the figure measures. Names the group for assistive tech. */
  label: string;
  /**
   * The figure, formatted by the app. A number is shown as is, and rises or
   * drops into place when it changes. Left out only while `loading`.
   */
  value?: number | string;
  /** Follows the value, smaller: `"ms"`, `"EUR"`. */
  unit?: string;
  /** A `StatTrend`. */
  trend?: ReactNode;
  /** Leads the label, tinted with the current accent. Decorative. */
  icon?: SVGIconElement;
  /**
   * Replaces the value and the trend with placeholders of the same height.
   * Pass a `trend` while loading too, even an empty one, to hold its line.
   */
  loading?: boolean;
  /** Sizes the figure, its placeholder included: `"text-4xl"`. */
  valueClassName?: string;
  className?: string;
}

/**
 * One key figure: its label, its value and how it moved, announced as one unit.
 * Draws no surface: it sits in the card or the header the app gives it.
 */
export function Stat({
  label,
  value,
  unit,
  trend,
  icon,
  loading = false,
  valueClassName,
  className,
}: StatProps): ReactNode {
  const labelId = useId();
  const styles = statVariants();
  const valueClasses = styles.value({ class: valueClassName });
  const unitText =
    unit === undefined ? null : <Text className={styles.unit()}>{unit}</Text>;

  return (
    <View
      {...statGroupProps(labelId)}
      aria-busy={loading}
      className={styles.frame({ class: className })}
    >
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
      {loading ? (
        <StatPlaceholder line="value">
          <View className={styles.figure()}>
            {/* A no-break space holds the line of a value not known yet. */}
            <Text className={valueClasses}>{value ?? "\u00A0"}</Text>
            {unitText}
          </View>
        </StatPlaceholder>
      ) : (
        <View className={styles.figure()}>
          {typeof value === "number" ? (
            <CountText count={value} className={valueClasses} />
          ) : (
            <Text className={valueClasses}>{value}</Text>
          )}
          {unitText}
        </View>
      )}
      {loading && trend ? (
        <StatPlaceholder line="trend">{trend}</StatPlaceholder>
      ) : (
        trend
      )}
    </View>
  );
}
