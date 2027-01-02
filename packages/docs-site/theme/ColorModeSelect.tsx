import {
  type ColorModePreference,
  type SVGIconElement,
  Select,
} from "alouette";
import { DesktopRegularIcon } from "alouette-icons/phosphor-icons/Desktop";
import { MoonRegularIcon } from "alouette-icons/phosphor-icons/Moon";
import { SunRegularIcon } from "alouette-icons/phosphor-icons/Sun";
import type { ReactNode } from "react";
import { useColorModePreference } from "./colorMode.tsx";

function iconOf(preference: ColorModePreference): SVGIconElement {
  switch (preference) {
    case "light":
      return <SunRegularIcon />;
    case "dark":
      return <MoonRegularIcon />;
    case "system":
    default:
      return <DesktopRegularIcon />;
  }
}

/**
 * A `Select` as the others of a sidebar: the track of a `ColorModePicker` is
 * the very ground it would stand on.
 */
export function ColorModeSelect(): ReactNode {
  const [preference, setPreference] = useColorModePreference();
  return (
    <Select
      variant="tonal"
      aria-label="Color mode"
      icon={iconOf(preference)}
      options={[
        { value: "system", label: "System" },
        { value: "light", label: "Light" },
        { value: "dark", label: "Dark" },
      ]}
      value={preference}
      onValueChange={(value) => {
        setPreference(value as ColorModePreference);
      }}
    />
  );
}
