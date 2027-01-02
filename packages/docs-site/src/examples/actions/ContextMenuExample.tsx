import {
  ContextMenu,
  IconButton,
  Menu,
  MenuItem,
  PressableListItem,
  Text,
} from "alouette";
import { DotsThreeVerticalRegularIcon } from "alouette-icons/phosphor-icons/DotsThreeVertical";
import type { ReactNode } from "react";

export function ContextMenuExample(): ReactNode {
  const actions = (
    <>
      <MenuItem label="Rename" />
      <MenuItem label="Delete" accent="danger" />
    </>
  );
  return (
    <ContextMenu
      label="Actions for report.pdf"
      render={(target) => (
        <PressableListItem
          {...target}
          aria-label="Open report.pdf"
          trailing={
            <Menu
              label="Actions for report.pdf"
              render={(trigger) => (
                <IconButton
                  {...trigger}
                  accent="neutral"
                  variant="soft"
                  icon={<DotsThreeVerticalRegularIcon />}
                  aria-label="Actions for report.pdf"
                />
              )}
            >
              {actions}
            </Menu>
          }
        >
          <Text className="font-body-bold">report.pdf</Text>
        </PressableListItem>
      )}
    >
      {actions}
    </ContextMenu>
  );
}
