import { SwitchBreakpointsUsingDisplayNone, Text } from "alouette";
import type { ReactNode } from "react";

export function BreakpointsExample(): ReactNode {
  return (
    <SwitchBreakpointsUsingDisplayNone
      base={<Text>Under 768px</Text>}
      medium={<Text>From 768px</Text>}
      large={<Text>From 1024px</Text>}
    />
  );
}
