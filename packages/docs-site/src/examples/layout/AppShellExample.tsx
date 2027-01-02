import {
  AppHeader,
  AppHeaderBrand,
  AppShell,
  AppShellMain,
  AppShellSidebar,
  HeaderNav,
  HeaderNavItem,
  NavBar,
  NavBarItem,
  Text,
} from "alouette";
import { type ReactNode, useState } from "react";

function HomeRoute(): ReactNode {
  return (
    <AppShellMain className="p-m">
      <Text className="font-heading-bold text-xl">Home</Text>
    </AppShellMain>
  );
}

function ReportsRoute(): ReactNode {
  return (
    <>
      <AppShellSidebar>
        <NavBar
          orientation="vertical"
          className="w-[220px] grow"
          aria-label="Reports"
          defaultValue="/reports/weekly"
        >
          <NavBarItem href="/reports/weekly" label="Weekly" />
          <NavBarItem href="/reports/monthly" label="Monthly" />
        </NavBar>
      </AppShellSidebar>
      <AppShellMain className="p-m">
        <Text className="font-heading-bold text-xl">Reports</Text>
      </AppShellMain>
    </>
  );
}

export function AppShellExample(): ReactNode {
  const [pathname, setPathname] = useState("/reports");

  return (
    <AppShell
      header={
        <AppHeader
          contentWidth="full"
          brand={<AppHeaderBrand title="Notebook" />}
        >
          <HeaderNav
            aria-label="Main"
            value={pathname}
            onValueChange={setPathname}
          >
            <HeaderNavItem href="/home" label="Home" />
            <HeaderNavItem href="/reports" label="Reports" />
          </HeaderNav>
        </AppHeader>
      }
    >
      {pathname === "/reports" ? <ReportsRoute /> : <HomeRoute />}
    </AppShell>
  );
}
