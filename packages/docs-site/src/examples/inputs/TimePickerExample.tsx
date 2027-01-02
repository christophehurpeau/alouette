import { TimePicker } from "alouette";
import { type ReactNode, useState } from "react";

export function TimePickerExample(): ReactNode {
  const [startTime, setStartTime] = useState<string | null>("14:30");
  return (
    <TimePicker
      aria-label="Start time"
      locale="en-GB"
      minuteStep={15}
      min="09:00"
      max="18:00"
      value={startTime}
      onValueChange={setStartTime}
    />
  );
}
