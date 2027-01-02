import type { MeterAccessibilityProps } from "./meterAccessibilityProps";
import { type MeterRange, clampBetween } from "./meterReading";

export type { MeterAccessibilityProps } from "./meterAccessibilityProps";

/** Web: the ARIA meter pattern, the text completing the numbers. */
export function meterAccessibilityProps(
  { value, min, max }: MeterRange,
  valueText: string,
): MeterAccessibilityProps {
  return {
    role: "meter",
    "aria-valuemin": min,
    "aria-valuemax": max,
    "aria-valuenow": clampBetween(value, min, max),
    "aria-valuetext": valueText,
  };
}
