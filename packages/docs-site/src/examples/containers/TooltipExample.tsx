import { Button, Tooltip } from "alouette";
import type { ReactNode } from "react";

export function TooltipExample(): ReactNode {
  return (
    <Tooltip
      content="The project becomes read-only. It can be restored."
      render={(triggerProps) => <Button {...triggerProps} text="Archive" />}
    />
  );
}
