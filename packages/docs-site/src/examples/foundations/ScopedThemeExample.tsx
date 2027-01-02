import {
  Box,
  ColorModePicker,
  type ColorModePreference,
  ScopedTheme,
  Text,
} from "alouette";
import { type ReactNode, useState } from "react";

export function ScopedThemeExample(): ReactNode {
  const [preference, setPreference] = useState<ColorModePreference>("system");

  return (
    <ScopedTheme theme={preference}>
      <Box className="surface items-start gap-m">
        <Text>Appearance</Text>
        <ColorModePicker value={preference} onValueChange={setPreference} />
      </Box>
    </ScopedTheme>
  );
}
