import { IconButton, Menu, MenuItem, Separator } from "alouette";
import { CopyRegularIcon } from "alouette-icons/phosphor-icons/Copy";
import { DotsThreeVerticalRegularIcon } from "alouette-icons/phosphor-icons/DotsThreeVertical";
import { PencilSimpleRegularIcon } from "alouette-icons/phosphor-icons/PencilSimple";
import { TrashRegularIcon } from "alouette-icons/phosphor-icons/Trash";
import type { ReactNode } from "react";

export function MenuExample(): ReactNode {
  return (
    <Menu
      label="Document actions"
      align="start"
      render={(trigger) => (
        <IconButton
          {...trigger}
          accent="neutral"
          variant="soft"
          icon={<DotsThreeVerticalRegularIcon />}
          aria-label="Document actions"
        />
      )}
    >
      <MenuItem label="Rename" icon={<PencilSimpleRegularIcon />} />
      <MenuItem label="Duplicate" icon={<CopyRegularIcon />} />
      <Separator className="my-xxs" />
      <MenuItem label="Delete" icon={<TrashRegularIcon />} accent="danger" />
    </Menu>
  );
}
