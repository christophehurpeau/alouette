import { type ReactNode, useId } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { AccentScope } from "../containers/AccentScope";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import type { LinearProgressSize } from "./LinearProgress";
import { LinearBarFill, linearBarVariants } from "./linearBar";
import { meterAccessibilityProps } from "./meterAccessibilityProps";
import {
  type MeterStatus,
  type MeterThresholds,
  getMeterRatio,
  getMeterStatus,
  getSegmentPercent,
} from "./meterReading";
import type { ProgressLabelProps } from "./progressbar";

export type { MeterStatus } from "./meterReading";

function formatStatusInEnglish(status: MeterStatus): string {
  switch (status) {
    case "success":
      return "Good";
    case "warning":
      return "Warning";
    case "danger":
      return "Critical";
    // no default
  }
}

interface MeterBarProps {
  percent: number;
  accent: AccentOrNeutral;
  size: LinearProgressSize;
}

// The scope is inside the track, which stays on the ambient lowered ground.
function MeterBar({ percent, accent, size }: MeterBarProps): ReactNode {
  return (
    <View
      className={linearBarVariants({
        size,
        className: "min-w-0 flex-1 rounded-full lowered",
      })}
    >
      <AccentScope accent={accent}>
        <LinearBarFill
          percent={percent}
          className="rounded-full transition-[width,background-color]"
        />
      </AccentScope>
    </View>
  );
}

interface MeterHeaderProps {
  label: string | undefined;
  labelId: string;
  valueLabel: string | undefined;
}

function MeterHeader({
  label,
  labelId,
  valueLabel,
}: MeterHeaderProps): ReactNode {
  if (label === undefined && valueLabel === undefined) return null;
  return (
    // Side by side, or the value under a label that leaves it no room.
    <View className="flex-row flex-wrap items-baseline justify-between gap-x-m">
      {label === undefined ? null : (
        <Text
          nativeID={labelId}
          className="max-w-full shrink font-body-bold text-base"
        >
          {label}
        </Text>
      )}
      {valueLabel === undefined ? null : (
        <Text className="max-w-full shrink text-sm text-muted tabular-nums">
          {valueLabel}
        </Text>
      )}
    </View>
  );
}

export interface MeterProps extends ProgressLabelProps, MeterThresholds {
  value: number;
  /** @default 0 */
  min?: number;
  /** @default 100 */
  max?: number;
  /** Visible text above the bar, which also names the meter. Without it, name
   * the meter with `aria-label` or `aria-labelledby`. */
  label?: string;
  /** The reading as text ("42 GB of 100 GB"), shown above the bar and
   * announced. Without it, a percentage of the range is announced. */
  valueLabel?: string;
  /** Names the region the value is in, for `low` / `high`: announced after the
   * value, and shown with `showStatus`. Defaults to English. */
  formatStatus?: (status: MeterStatus) => string;
  /** Shows the status under the bar, whose color alone is easily missed. */
  showStatus?: boolean;
  /** Draws the bar as this many blocks, for a reading in steps (a strength, a
   * score). */
  segments?: number;
  /** Color of the fill, instead of the one of the status. */
  accent?: AccentOrNeutral;
  size?: LinearProgressSize;
}

/**
 * A measurement within a known range: storage used, a quota, a score, a
 * battery level. What advances toward completion is a `LinearProgress`.
 */
export function Meter({
  value,
  min = 0,
  max = 100,
  low,
  high,
  optimum,
  label,
  valueLabel,
  formatStatus = formatStatusInEnglish,
  showStatus = false,
  segments = 1,
  accent: accentProp,
  size = "lg",
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: MeterProps): ReactNode {
  const labelId = useId();
  const range = { value, min, max };
  const ratio = getMeterRatio(range);
  const status = getMeterStatus({ ...range, low, high, optimum });
  const accent = useAccentOrInheritedOrBrand(accentProp ?? status);
  const statusText = status && formatStatus(status);
  const valueText = valueLabel ?? `${Math.round(ratio * 100)}%`;
  const labelledByOwnLabel = label !== undefined && ariaLabel === undefined;

  return (
    // The role is on the whole block, not on the bar: a meter's children are
    // presentational, so its texts are read once, as its name and value.
    <View
      {...meterAccessibilityProps(
        range,
        statusText ? `${valueText}, ${statusText}` : valueText,
      )}
      aria-label={ariaLabel ?? label}
      aria-labelledby={
        ariaLabelledby ?? (labelledByOwnLabel ? labelId : undefined)
      }
      className="gap-xs"
    >
      <MeterHeader label={label} labelId={labelId} valueLabel={valueLabel} />
      <View className="flex-row gap-xxs">
        {Array.from({ length: segments }, (_, index) => (
          <MeterBar
            key={index}
            percent={getSegmentPercent(ratio, segments, index)}
            accent={accent}
            size={size}
          />
        ))}
      </View>
      {showStatus && statusText ? (
        <AccentScope accent={accent}>
          <Text className="font-body-bold text-sm text-accent">
            {statusText}
          </Text>
        </AccentScope>
      ) : null}
    </View>
  );
}
