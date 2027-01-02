import { Box, GradientScrollView, Text, View } from "alouette";
import type { ReactNode } from "react";

export function GradientScrollViewExample(): ReactNode {
  return (
    <View className="h-[320px]">
      <GradientScrollView accent="brand" contentContainerClassName="gap-m p-m">
        {Array.from({ length: 8 }, (_, index) => (
          <Box key={index} className="surface bg-translucent">
            <Text>{`Note ${index + 1}`}</Text>
          </Box>
        ))}
      </GradientScrollView>
    </View>
  );
}
