import { Button } from "alouette";
import { PlusRegularIcon } from "alouette-icons/phosphor-icons/Plus";
import type { ReactNode } from "react";

export function ButtonExample(): ReactNode {
  return <Button icon={<PlusRegularIcon />} text="New project" />;
}
