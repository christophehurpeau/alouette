import {
  AppHeaderBrand,
  AppSidebar,
  AppSidebarAccount,
  MenuItem,
  Select,
  SidebarNav,
  SidebarNavItem,
  SidebarNavSection,
  View,
} from "alouette";
import { ArchiveRegularIcon } from "alouette-icons/phosphor-icons/Archive";
import { NoteRegularIcon } from "alouette-icons/phosphor-icons/Note";
import { UsersRegularIcon } from "alouette-icons/phosphor-icons/Users";
import type { ReactNode } from "react";

export function AppSidebarExample(): ReactNode {
  return (
    // The ground and the height an AppSidebarLayout gives it.
    <View className="h-[480px] self-start bg-lowered">
      <AppSidebar
        brand={<AppHeaderBrand title="Notebook" />}
        header={
          <Select
            variant="tonal"
            aria-label="Team"
            icon={<UsersRegularIcon />}
            options={[
              { value: "design", label: "Design" },
              { value: "support", label: "Support" },
            ]}
            defaultValue="design"
          />
        }
        footer={
          <AppSidebarAccount name="Ada Lovelace" description="ada@example.com">
            <MenuItem label="Log out" accent="danger" />
          </AppSidebarAccount>
        }
      >
        <SidebarNav aria-label="Main" defaultValue="/notes">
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
    </View>
  );
}
