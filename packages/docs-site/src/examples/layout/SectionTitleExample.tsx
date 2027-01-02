import { Box, SectionTitle, Text, View } from "alouette";
import type { ReactNode } from "react";

export function SectionTitleExample(): ReactNode {
  return (
    <View className="gap-xs">
      <SectionTitle>Members</SectionTitle>
      <Box className="surface surface-sm">
        <Text>Ada Lovelace</Text>
      </Box>
      <Box className="surface surface-sm">
        <Text>Grace Hopper</Text>
      </Box>
    </View>
  );
}
