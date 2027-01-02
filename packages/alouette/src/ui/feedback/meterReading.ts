export type MeterStatus = "danger" | "success" | "warning";

export interface MeterRange {
  value: number;
  min: number;
  max: number;
}

export interface MeterThresholds {
  /** Upper bound of the low region. */
  low?: number;
  /** Lower bound of the high region. */
  high?: number;
  /**
   * A value inside the region that is good: below `low` for a quota, above
   * `high` for a battery. Defaults to the middle of the range, as in HTML.
   */
  optimum?: number;
}

/** `min` wins over a `max` below it, as in HTML's `<meter>`. */
export function clampBetween(value: number, min: number, max: number): number {
  return Math.max(Math.min(value, max), min);
}

/** Share of the range the value covers, 0-1. */
export function getMeterRatio({ value, min, max }: MeterRange): number {
  if (max <= min) return 0;
  return (clampBetween(value, min, max) - min) / (max - min);
}

/**
 * The region the value falls in, with the semantics of HTML's `<meter>`: the
 * one holding `optimum` is good, the next one a warning, and the one after, on
 * the far side, a danger. `undefined` without `low` nor `high`, which leave a
 * single region and nothing to judge.
 */
export function getMeterStatus({
  value,
  min,
  max,
  low,
  high,
  optimum,
}: MeterRange & MeterThresholds): MeterStatus | undefined {
  if (low === undefined && high === undefined) return undefined;

  const reading = clampBetween(value, min, max);
  const lowBound = clampBetween(low ?? min, min, max);
  const highBound = clampBetween(high ?? max, lowBound, max);
  const best = clampBetween(optimum ?? (min + max) / 2, min, max);

  if (best < lowBound) {
    if (reading <= lowBound) return "success";
    return reading <= highBound ? "warning" : "danger";
  }
  if (best > highBound) {
    if (reading >= highBound) return "success";
    return reading >= lowBound ? "warning" : "danger";
  }
  return reading >= lowBound && reading <= highBound ? "success" : "warning";
}

/** Share of one segment the reading covers, 0-100. */
export function getSegmentPercent(
  ratio: number,
  segments: number,
  index: number,
): number {
  return clampBetween(ratio * segments - index, 0, 1) * 100;
}
