import { InteractiveIcon, PressableBox, Text } from "alouette";
import {
  FolderDuotoneIcon,
  FolderRegularIcon,
} from "alouette-icons/phosphor-icons/Folder";
import type { ReactNode } from "react";

export function InteractiveIconExample(): ReactNode {
  return (
    <PressableBox
      accent="neutral"
      className="surface-sm flex-row items-center gap-sm"
    >
      <InteractiveIcon
        icon={<FolderRegularIcon />}
        activeIcon={<FolderDuotoneIcon />}
      />
      <Text>Open the project</Text>
    </PressableBox>
  );
}
