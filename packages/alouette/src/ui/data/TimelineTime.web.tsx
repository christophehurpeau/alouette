import type { ReactNode } from "react";
import { Text } from "../primitives/Text";
import type { TimelineTimeProps } from "./TimelineTime";

export function TimelineTime({
  time,
  dateTime,
  className,
}: TimelineTimeProps): ReactNode {
  return (
    <Text className={className}>
      {/* Without a `dateTime`, the content of a `<time>` has to be machine-readable itself. */}
      {dateTime === undefined ? time : <time dateTime={dateTime}>{time}</time>}
    </Text>
  );
}
