import { Box, ScreenScrollView, Text } from "alouette";
import type { ReactNode } from "react";

export function ScreenScrollViewExample(): ReactNode {
  return (
    <ScreenScrollView contentContainerClassName="p-m gap-sm">
      <Text className="font-heading-bold text-xl">Notes</Text>
      {Array.from({ length: 12 }, (_, index) => (
        <Box key={index} className="surface surface-sm">
          <Text>{`Note ${index + 1}`}</Text>
        </Box>
      ))}
    </ScreenScrollView>
  );
}
