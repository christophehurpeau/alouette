import {
  Box,
  ColorModePicker,
  type ColorModePreference,
  ScopedTheme,
} from "alouette";
import { type ReactNode, useState } from "react";

export function ColorModePickerExample(): ReactNode {
  const [preference, setPreference] = useState<ColorModePreference>("system");
  return (
    <ScopedTheme theme={preference}>
      <Box className="surface items-start">
        <ColorModePicker value={preference} onValueChange={setPreference} />
      </Box>
    </ScopedTheme>
  );
}
