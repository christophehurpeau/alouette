import { Box, SidebarNav, SidebarNavItem, SidebarNavSection } from "alouette";
import {
  FolderDuotoneIcon,
  FolderRegularIcon,
} from "alouette-icons/phosphor-icons/Folder";
import {
  TrayDuotoneIcon,
  TrayRegularIcon,
} from "alouette-icons/phosphor-icons/Tray";
import {
  UsersDuotoneIcon,
  UsersRegularIcon,
} from "alouette-icons/phosphor-icons/Users";
import { type ReactNode, useState } from "react";

export function SidebarNavExample(): ReactNode {
  // The app's router holds the path, and its `push` is `onValueChange`.
  const [pathname, setPathname] = useState("/projects");
  return (
    <Box className="surface lowered surface-sm w-[280px] self-start">
      <SidebarNav
        aria-label="Main"
        value={pathname}
        onValueChange={setPathname}
      >
        <SidebarNavSection>
          <SidebarNavItem
            href="/projects"
            label="Projects"
            icon={<FolderRegularIcon />}
            activeIcon={<FolderDuotoneIcon />}
          />
          <SidebarNavItem
            href="/requests"
            label="Requests"
            icon={<TrayRegularIcon />}
            activeIcon={<TrayDuotoneIcon />}
            count={3}
            countLabel={(count) => `${count} pending`}
          />
        </SidebarNavSection>
        <SidebarNavSection title="Team">
          <SidebarNavItem
            href="/members"
            label="Members"
            icon={<UsersRegularIcon />}
            activeIcon={<UsersDuotoneIcon />}
          />
        </SidebarNavSection>
      </SidebarNav>
    </Box>
  );
}
