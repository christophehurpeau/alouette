import type { ViewProps } from "../primitives/View";
import type { MeterRange } from "./meterReading";

export type MeterAccessibilityProps = Pick<
  ViewProps,
  | "accessible"
  | "aria-valuemax"
  | "aria-valuemin"
  | "aria-valuenow"
  | "aria-valuetext"
  | "role"
>;

/**
 * Native: the text alone. It is what VoiceOver and TalkBack read, neither
 * platform has a meter role for the numbers to complete, and react-native
 * parses them as integers, which a range of decimals (0-1) breaks.
 */
export function meterAccessibilityProps(
  _range: MeterRange,
  valueText: string,
): MeterAccessibilityProps {
  return { accessible: true, role: "meter", "aria-valuetext": valueText };
}
