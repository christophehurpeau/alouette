import { Badge, HeaderNav, HeaderNavItem } from "alouette";
import { type ReactNode, useState } from "react";

export function HeaderNavExample(): ReactNode {
  // The app's router holds the path, and its `push` is `onValueChange`.
  const [pathname, setPathname] = useState("/projects");
  return (
    <HeaderNav aria-label="Main" value={pathname} onValueChange={setPathname}>
      <HeaderNavItem href="/projects" label="Projects" />
      <HeaderNavItem
        href="/inbox"
        label="Inbox"
        aria-label="Inbox, 3 unread"
        badge={<Badge size="sm">3</Badge>}
      />
      <HeaderNavItem href="/settings" label="Settings" />
    </HeaderNav>
  );
}
