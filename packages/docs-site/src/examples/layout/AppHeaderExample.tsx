import {
  AppHeader,
  AppHeaderAccount,
  AppHeaderActions,
  AppHeaderBrand,
  BrandLogo,
  HeaderNav,
  HeaderNavItem,
  IconButton,
  MenuItem,
} from "alouette";
import { BellRegularIcon } from "alouette-icons/phosphor-icons/Bell";
import { NotebookRegularIcon } from "alouette-icons/phosphor-icons/Notebook";
import type { ReactNode } from "react";

export function AppHeaderExample(): ReactNode {
  return (
    <AppHeader
      brand={
        <AppHeaderBrand
          title="Notebook"
          href="/"
          brandLogo={<BrandLogo icon={<NotebookRegularIcon />} />}
        />
      }
      actions={
        <AppHeaderActions>
          <IconButton
            variant="soft"
            icon={<BellRegularIcon />}
            aria-label="Notifications"
          />
          <AppHeaderAccount name="Ada Lovelace">
            <MenuItem label="Profile" />
            <MenuItem label="Log out" accent="danger" />
          </AppHeaderAccount>
        </AppHeaderActions>
      }
    >
      <HeaderNav aria-label="Main" defaultValue="/notes">
        <HeaderNavItem href="/notes" label="Notes" />
        <HeaderNavItem href="/archive" label="Archive" />
      </HeaderNav>
    </AppHeader>
  );
}
