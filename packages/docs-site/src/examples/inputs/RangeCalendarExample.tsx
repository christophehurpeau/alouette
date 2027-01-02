import { type DateRange, RangeCalendar } from "alouette";
import { type ReactNode, useState } from "react";

export function RangeCalendarExample(): ReactNode {
  const [stay, setStay] = useState<DateRange | null>({
    start: "2026-12-10",
    end: "2026-12-22",
  });
  return (
    <RangeCalendar
      aria-label="Stay"
      locale="en-GB"
      today="2026-12-07"
      value={stay}
      onValueChange={setStay}
    />
  );
}
