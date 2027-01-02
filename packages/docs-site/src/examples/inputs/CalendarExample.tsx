import { Calendar } from "alouette";
import { type ReactNode, useState } from "react";

export function CalendarExample(): ReactNode {
  const [date, setDate] = useState<string | null>("2026-12-24");
  return (
    <Calendar
      aria-label="Delivery date"
      locale="en-GB"
      today="2026-12-18"
      min="2026-12-18"
      value={date}
      onValueChange={setDate}
    />
  );
}
