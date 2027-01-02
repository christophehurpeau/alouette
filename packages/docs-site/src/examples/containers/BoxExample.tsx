import { Box, Text } from "alouette";
import type { ReactNode } from "react";

export function BoxExample(): ReactNode {
  return (
    <Box className="surface gap-m">
      <Text className="font-heading-bold text-xl">Plan</Text>
      <Box className="surface-flat surface-sm">
        <Text>Team, 12 members</Text>
      </Box>
    </Box>
  );
}
