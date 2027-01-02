import { Box, Separator, Text } from "alouette";
import type { ReactNode } from "react";

export function SeparatorExample(): ReactNode {
  return (
    <Box className="surface gap-m">
      <Text>Name: Budget</Text>
      <Separator />
      <Text>Owner: Ada Lovelace</Text>
    </Box>
  );
}
