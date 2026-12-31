import {
  AlouetteProvider,
  AppHeader,
  AppHeaderBrand,
  AppSidebar,
  AppSidebarLayout,
  BrandLogo,
  ColorModePicker,
  type ColorModePreference,
  NavBar,
  NavBarItem,
  SafeAreaProvider,
  ScopedTheme,
  SidebarNav,
  SidebarNavItem,
  SidebarNavSection,
  Text,
  View,
} from "alouette";
import { themeVariables } from "alouette/defaultThemeVariables";
import { BirdRegularIcon } from "alouette-icons/phosphor-icons/Bird";
import {
  CursorClickDuotoneIcon,
  CursorClickRegularIcon,
} from "alouette-icons/phosphor-icons/CursorClick";
import {
  PaletteDuotoneIcon,
  PaletteRegularIcon,
} from "alouette-icons/phosphor-icons/Palette";
import {
  RocketLaunchDuotoneIcon,
  RocketLaunchRegularIcon,
} from "alouette-icons/phosphor-icons/RocketLaunch";
import { type ReactNode, useState } from "react";
// eslint-disable-next-line import-x/no-relative-packages -- the skills are files of alouette, not an export
import ThemingGuide from "../../alouette/skills/alouette-theming/SKILL.md";
import { mdxComponents } from "./mdxComponents.tsx";
import ButtonPage from "./pages/button.mdx";
import GettingStartedPage from "./pages/getting-started.mdx";
import { navigate, useHashPath } from "./router.ts";

interface PageProps {
  path: string;
}

function Page({ path }: PageProps): ReactNode {
  switch (path) {
    case "#/guides/theming":
      // The skill shipped to AI agents, as it is: one source for both readers.
      return <ThemingGuide components={mdxComponents} />;
    case "#/components/button":
      return <ButtonPage components={mdxComponents} />;
    default:
      return <GettingStartedPage components={mdxComponents} />;
  }
}

function Brand(): ReactNode {
  return (
    <AppHeaderBrand
      title="alouette"
      brandLogo={<BrandLogo icon={<BirdRegularIcon />} />}
      href="#/"
    />
  );
}

export function App(): ReactNode {
  const path = useHashPath();
  const [preference, setPreference] = useState<ColorModePreference>("system");

  return (
    <SafeAreaProvider>
      <AlouetteProvider themeVariables={themeVariables}>
        <ScopedTheme theme={preference}>
          <AppSidebarLayout
            aria-label="Documentation"
            className="h-screen"
            sidebar={
              <AppSidebar
                brand={<Brand />}
                footer={
                  <View className="flex-row items-center justify-between gap-sm px-m py-sm">
                    <Text className="text-sm text-muted">Color mode</Text>
                    <ColorModePicker
                      value={preference}
                      onValueChange={setPreference}
                    />
                  </View>
                }
              >
                <SidebarNav
                  aria-label="Documentation"
                  value={path}
                  onValueChange={navigate}
                >
                  <SidebarNavSection>
                    <SidebarNavItem
                      href="#/"
                      label="Getting started"
                      icon={<RocketLaunchRegularIcon />}
                      activeIcon={<RocketLaunchDuotoneIcon />}
                    />
                  </SidebarNavSection>
                  <SidebarNavSection title="Guides">
                    <SidebarNavItem
                      href="#/guides/theming"
                      label="Theming"
                      icon={<PaletteRegularIcon />}
                      activeIcon={<PaletteDuotoneIcon />}
                    />
                  </SidebarNavSection>
                  <SidebarNavSection title="Components">
                    <SidebarNavItem
                      href="#/components/button"
                      label="Button"
                      icon={<CursorClickRegularIcon />}
                      activeIcon={<CursorClickDuotoneIcon />}
                    />
                  </SidebarNavSection>
                </SidebarNav>
              </AppSidebar>
            }
            header={
              <AppHeader
                brand={<Brand />}
                actions={
                  <ColorModePicker
                    value={preference}
                    onValueChange={setPreference}
                  />
                }
              >
                <NavBar
                  stretch
                  aria-label="Documentation"
                  value={path}
                  onValueChange={navigate}
                >
                  <NavBarItem href="#/" label="Start" />
                  <NavBarItem href="#/guides/theming" label="Theming" />
                  <NavBarItem href="#/components/button" label="Button" />
                </NavBar>
              </AppHeader>
            }
          >
            <View className="w-full max-w-[820px] gap-m self-center p-m md:p-l">
              <Page path={path} />
            </View>
          </AppSidebarLayout>
        </ScopedTheme>
      </AlouetteProvider>
    </SafeAreaProvider>
  );
}
