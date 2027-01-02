import { type DateRange, InputDateRange, View } from "alouette";
import { type ReactNode, useState } from "react";

export function InputDateRangeExample(): ReactNode {
  const [period, setPeriod] = useState<DateRange | null>({
    start: "2026-12-10",
    end: "2026-12-22",
  });
  return (
    <View className="w-full max-w-[320px]">
      <InputDateRange
        clearable
        aria-label="Period"
        locale="en-GB"
        value={period}
        onValueChange={setPeriod}
      />
    </View>
  );
}
