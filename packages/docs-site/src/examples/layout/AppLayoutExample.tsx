import {
  AppHeader,
  AppHeaderBrand,
  AppLayout,
  Box,
  NavBar,
  NavBarItem,
  Text,
  View,
} from "alouette";
import type { ReactNode } from "react";

export function AppLayoutExample(): ReactNode {
  return (
    <AppLayout
      header={
        <AppHeader
          contentWidth="full"
          brand={<AppHeaderBrand title="Notebook" />}
        />
      }
      sidebar={
        <NavBar
          orientation="vertical"
          className="w-[220px] grow"
          aria-label="Sections"
          defaultValue="/notes"
        >
          <NavBarItem href="/notes" label="Notes" />
          <NavBarItem href="/archive" label="Archive" />
        </NavBar>
      }
      footer={
        <Box role="contentinfo" className="px-m py-sm">
          <Text className="text-sm text-muted">Version 2.4.0</Text>
        </Box>
      }
    >
      <View className="gap-sm p-m">
        <Text className="font-heading-bold text-xl">Notes</Text>
        <Box className="surface surface-sm">
          <Text>Monday meeting</Text>
        </Box>
        <Box className="surface surface-sm">
          <Text>Budget</Text>
        </Box>
      </View>
    </AppLayout>
  );
}
