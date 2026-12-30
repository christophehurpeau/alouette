import type { ReactNode } from "react";
import { Text } from "../primitives/Text";

export interface TimelineTimeProps {
  time: string;
  /** Machine-readable form of `time`. Web only: native has no such element. */
  dateTime?: string;
  className?: string;
}

export function TimelineTime({
  time,
  className,
}: TimelineTimeProps): ReactNode {
  return <Text className={className}>{time}</Text>;
}
