import { Box, GradientBackground, Text, View } from "alouette";
import type { ReactNode } from "react";

export function GradientBackgroundExample(): ReactNode {
  return (
    <View className="relative h-[320px]">
      <GradientBackground accent="brand">
        <View className="grow flex-center p-m">
          <Box className="surface bg-translucent">
            <Text>Monday meeting</Text>
          </Box>
        </View>
      </GradientBackground>
    </View>
  );
}
