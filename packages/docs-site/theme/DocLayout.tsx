import { Content, usePage } from "@rspress/core/runtime";
import {
  DocContent,
  type DocLayoutProps,
  SearchPanel,
} from "@rspress/core/theme-original";
import {
  AlouetteProvider,
  AppHeader,
  AppHeaderActions,
  AppHeaderBrand,
  AppSidebar,
  AppSidebarLayout,
  BrandLogo,
  ColorModePicker,
  IconButton,
  Modal,
  SafeAreaProvider,
  TableOfContents,
  TableOfContentsItem,
  Text,
  View,
} from "alouette";
import { themeVariables } from "alouette/defaultThemeVariables";
import { BirdRegularIcon } from "alouette-icons/phosphor-icons/Bird";
import { ListRegularIcon } from "alouette-icons/phosphor-icons/List";
import { MagnifyingGlassRegularIcon } from "alouette-icons/phosphor-icons/MagnifyingGlass";
import { type ReactNode, useRef, useState } from "react";
import { DocsNavigation } from "./DocsNavigation.tsx";
import { PageFooter } from "./PageFooter.tsx";
import { SearchTrigger } from "./SearchTrigger.tsx";
import { ColorModeScope, useColorModePreference } from "./colorMode.tsx";
import { hrefOf } from "./hrefOf.ts";
import { mdxComponents } from "./mdxComponents.tsx";
import { useScrollOnNavigation } from "./useScrollOnNavigation.ts";

function Brand(): ReactNode {
  return (
    <AppHeaderBrand
      title="alouette"
      brandLogo={<BrandLogo icon={<BirdRegularIcon />} />}
      href={hrefOf("/")}
    />
  );
}

function ColorModeRow(): ReactNode {
  const [preference, setPreference] = useColorModePreference();
  return (
    <View className="flex-row items-center justify-between gap-sm">
      <Text className="text-sm text-muted">Color mode</Text>
      <ColorModePicker value={preference} onValueChange={setPreference} />
    </View>
  );
}

function PageTableOfContents(): ReactNode {
  const { page } = usePage();
  const sections = page.toc.filter(({ depth }) => depth === 2);
  if (sections.length < 2) return null;

  return (
    <TableOfContents
      // Another page is another table, whose first section is the current one.
      key={page.routePath}
      defaultValue={sections[0]?.id}
      className="hidden w-[220px] shrink-0 xl:flex web:sticky web:top-l web:max-h-[calc(100dvh-80px)]"
    >
      {sections.map(({ id, text }) => (
        // The text of a heading keeps its markdown: `code` loses its marks.
        <TableOfContentsItem
          key={id}
          value={id}
          label={text.replaceAll("`", "")}
        />
      ))}
    </TableOfContents>
  );
}

function Site({ components }: DocLayoutProps): ReactNode {
  const contentRef = useRef<HTMLDivElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useScrollOnNavigation(contentRef);

  function openSearch(): void {
    setSearchOpen(true);
  }

  return (
    <>
      <AppSidebarLayout
        aria-label="Documentation"
        className="h-dvh"
        sidebar={
          <AppSidebar
            brand={<Brand />}
            header={<SearchTrigger onPress={openSearch} />}
            footer={
              // The track of the picker is the ground of the sidebar: it
              // needs a raised one to show.
              <View className="surface rounded-full py-xxs pl-m pr-xxs">
                <ColorModeRow />
              </View>
            }
          >
            <DocsNavigation />
          </AppSidebar>
        }
        header={
          <AppHeader
            brand={<Brand />}
            actions={
              <AppHeaderActions>
                <IconButton
                  variant="soft"
                  icon={<MagnifyingGlassRegularIcon />}
                  aria-label="Search"
                  onPress={openSearch}
                />
                <IconButton
                  variant="soft"
                  icon={<ListRegularIcon />}
                  aria-label="Menu"
                  onPress={() => {
                    setMenuOpen(true);
                  }}
                />
              </AppHeaderActions>
            }
          />
        }
      >
        <View className="flex-row items-start justify-center gap-l p-m md:p-l">
          <div
            ref={contentRef}
            className="flex min-w-0 max-w-[820px] flex-1 flex-col gap-m"
          >
            <DocContent components={{ ...mdxComponents, ...components }} />
            <PageFooter />
          </div>
          <PageTableOfContents />
        </View>
      </AppSidebarLayout>
      <Modal
        title="Documentation"
        size="sm"
        visible={menuOpen}
        onClose={() => {
          setMenuOpen(false);
        }}
      >
        <View className="gap-m">
          <ColorModeRow />
          {/* The ground of the sidebar, which the current page stands out of:
              its chip is the white of the modal. */}
          <View className="lowered rounded-sm p-xs">
            <DocsNavigation
              onNavigate={() => {
                setMenuOpen(false);
              }}
            />
          </View>
        </View>
      </Modal>
      <SearchPanel focused={searchOpen} setFocused={setSearchOpen} />
    </>
  );
}

/** A page of the documentation, in an application of alouette. */
export function DocLayout(props: DocLayoutProps): ReactNode {
  // The markdown of a page, for the agents, is its content alone.
  if (import.meta.env.SSG_MD) return <Content />;

  return (
    <AlouetteProvider themeVariables={themeVariables}>
      <ColorModeScope>
        <SafeAreaProvider>
          <Site {...props} />
        </SafeAreaProvider>
      </ColorModeScope>
    </AlouetteProvider>
  );
}
