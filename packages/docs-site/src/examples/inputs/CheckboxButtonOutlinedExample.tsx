import { Box, CheckboxButton } from "alouette";
import type { ReactNode } from "react";

export function CheckboxButtonOutlinedExample(): ReactNode {
  return (
    <Box accent="info" className="surface items-start">
      <CheckboxButton variant="outlined" label="Show archived" />
    </Box>
  );
}
