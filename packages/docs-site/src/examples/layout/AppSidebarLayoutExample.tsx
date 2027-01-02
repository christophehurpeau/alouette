import {
  AppHeader,
  AppHeaderBrand,
  AppSidebar,
  AppSidebarLayout,
  Box,
  HeaderNav,
  HeaderNavItem,
  SidebarNav,
  SidebarNavItem,
  SidebarNavSection,
  Text,
  View,
} from "alouette";
import { ArchiveRegularIcon } from "alouette-icons/phosphor-icons/Archive";
import { NoteRegularIcon } from "alouette-icons/phosphor-icons/Note";
import { type ReactNode, useState } from "react";

export function AppSidebarLayoutExample(): ReactNode {
  const [pathname, setPathname] = useState("/notes");

  return (
    <AppSidebarLayout
      aria-label="Application"
      sidebar={
        <AppSidebar brand={<AppHeaderBrand title="Notebook" />}>
          <SidebarNav
            aria-label="Main"
            value={pathname}
            onValueChange={setPathname}
          >
            <SidebarNavSection>
              <SidebarNavItem
                href="/notes"
                label="Notes"
                icon={<NoteRegularIcon />}
              />
              <SidebarNavItem
                href="/archive"
                label="Archive"
                icon={<ArchiveRegularIcon />}
              />
            </SidebarNavSection>
          </SidebarNav>
        </AppSidebar>
      }
      header={
        <AppHeader brand={<AppHeaderBrand title="Notebook" />}>
          <HeaderNav
            aria-label="Main"
            value={pathname}
            onValueChange={setPathname}
          >
            <HeaderNavItem href="/notes" label="Notes" />
            <HeaderNavItem href="/archive" label="Archive" />
          </HeaderNav>
        </AppHeader>
      }
    >
      <View className="gap-sm p-m">
        <Text className="font-heading-bold text-xl">
          {pathname === "/notes" ? "Notes" : "Archive"}
        </Text>
        <Box className="surface surface-sm">
          <Text>Monday meeting</Text>
        </Box>
      </View>
    </AppSidebarLayout>
  );
}
