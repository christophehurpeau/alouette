import { Box, Text, View } from "alouette";
import type { ReactNode } from "react";

export function SurfacesExample(): ReactNode {
  return (
    <View className="gap-m">
      <Box className="surface surface-sm">
        <Text>surface surface-sm</Text>
      </Box>
      <Box className="surface surface-sm shadow-m">
        <Text>surface surface-sm shadow-m</Text>
      </Box>
      <Box accent="info" className="surface surface-sm">
        <Text>surface surface-sm, in an accent</Text>
      </Box>
      <Box className="surface-flat surface-sm">
        <Text>surface-flat surface-sm</Text>
      </Box>
      <Box className="surface lowered surface-sm">
        <Text>surface lowered surface-sm</Text>
      </Box>
    </View>
  );
}
