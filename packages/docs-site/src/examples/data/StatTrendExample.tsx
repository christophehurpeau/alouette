import { StatTrend, View } from "alouette";
import type { ReactNode } from "react";

export function StatTrendExample(): ReactNode {
  return (
    <View className="gap-xs">
      <StatTrend
        direction="down"
        sentiment="positive"
        label="0.4 pts vs last month"
      />
      <StatTrend
        direction="up"
        sentiment="negative"
        label="38 ms vs last month"
      />
      <StatTrend direction="flat" label="Same as last month" />
    </View>
  );
}
