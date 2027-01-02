import { Box, Stat, StatTrend, View } from "alouette";
import type { ReactNode } from "react";

export function StatExample(): ReactNode {
  return (
    <View className="flex-row flex-wrap gap-md">
      <Box className="surface grow basis-full sm:basis-0">
        <Stat
          label="Active users"
          value="48,200"
          trend={
            <StatTrend
              direction="up"
              sentiment="positive"
              label="12% vs last month"
            />
          }
        />
      </Box>
      <Box className="surface grow basis-full sm:basis-0">
        <Stat
          label="Response time"
          value={412}
          unit="ms"
          trend={
            <StatTrend
              direction="up"
              sentiment="negative"
              label="38 ms vs last month"
            />
          }
        />
      </Box>
    </View>
  );
}
