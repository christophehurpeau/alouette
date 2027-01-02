import { NavBar, NavBarItem } from "alouette";
import {
  FolderDuotoneIcon,
  FolderRegularIcon,
} from "alouette-icons/phosphor-icons/Folder";
import {
  HouseDuotoneIcon,
  HouseRegularIcon,
} from "alouette-icons/phosphor-icons/House";
import { type ReactNode, useState } from "react";

export function NavBarExample(): ReactNode {
  // The app's router holds the path, and its `push` is `onValueChange`.
  const [pathname, setPathname] = useState("/home");
  return (
    <NavBar aria-label="Main" value={pathname} onValueChange={setPathname}>
      <NavBarItem
        href="/home"
        label="Home"
        icon={<HouseRegularIcon />}
        activeIcon={<HouseDuotoneIcon />}
      />
      <NavBarItem
        href="/projects"
        label="Projects"
        icon={<FolderRegularIcon />}
        activeIcon={<FolderDuotoneIcon />}
      />
    </NavBar>
  );
}
