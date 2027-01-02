import {
  Content,
  useHead,
  usePage,
  withSiteOrigin,
} from "@rspress/core/runtime";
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
  IconButton,
  SafeAreaProvider,
  TableOfContents,
  TableOfContentsItem,
  View,
} from "alouette";
import { themeVariables } from "alouette/defaultThemeVariables";
import { BirdRegularIcon } from "alouette-icons/phosphor-icons/Bird";
import { ListRegularIcon } from "alouette-icons/phosphor-icons/List";
import { MagnifyingGlassRegularIcon } from "alouette-icons/phosphor-icons/MagnifyingGlass";
import { type ReactNode, useRef, useState } from "react";
import { ColorModeSelect } from "./ColorModeSelect.tsx";
import { DocsNavigation } from "./DocsNavigation.tsx";
import { PageFooter } from "./PageFooter.tsx";
import { SearchTrigger } from "./SearchTrigger.tsx";
import { SmallScreenMenu } from "./SmallScreenMenu.tsx";
import { ColorModeScope } from "./colorMode.tsx";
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

interface DocsSidebarProps {
  className?: string;
  actions?: ReactNode;
  onSearch: () => void;
  onNavigate?: () => void;
}

function DocsSidebar({
  className,
  actions,
  onSearch,
  onNavigate,
}: DocsSidebarProps): ReactNode {
  return (
    <AppSidebar
      className={className}
      brand={<Brand />}
      actions={actions}
      header={
        <>
          <SearchTrigger onPress={onSearch} />
          <ColorModeSelect />
        </>
      }
    >
      <DocsNavigation onNavigate={onNavigate} />
    </AppSidebar>
  );
}

function PageTableOfContents(): ReactNode {
  const { page } = usePage();
  const sections = page.toc.filter(({ depth }) => depth === 2);
  if (sections.length < 2) {
    // The column stays, for the text not to move from a page to another.
    return <View className="hidden w-[220px] shrink-0 xl:flex" />;
  }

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

/** A page is served with and without `.html`: search engines keep one. */
function CanonicalLink(): ReactNode {
  const { page } = usePage();
  const href = withSiteOrigin(hrefOf(page.routePath));
  useHead({ link: [{ rel: "canonical", href }] });
  return null;
}

function Site({ components }: DocLayoutProps): ReactNode {
  const contentRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLElement>(null);
  const searchOpenerRef = useRef<Element>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useScrollOnNavigation(contentRef);

  function openSearch(): void {
    searchOpenerRef.current = document.activeElement;
    setSearchOpen(true);
  }

  function onSearchOpenChange(open: boolean): void {
    setSearchOpen(open);
    const opener = searchOpenerRef.current;
    searchOpenerRef.current = null;
    if (open) return;
    // Opened from the small screen menu, which is closed since.
    const target = opener?.isConnected ? opener : menuButtonRef.current;
    if (target instanceof HTMLElement) target.focus();
  }

  function closeMenu(): void {
    setMenuOpen(false);
  }

  return (
    <>
      {/* Out of reach under the menu, where its scroll position stays. */}
      <div className="contents" inert={menuOpen}>
        <AppSidebarLayout
          aria-label="Documentation"
          className="h-dvh"
          sidebar={<DocsSidebar onSearch={openSearch} />}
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
                    ref={menuButtonRef as never}
                    variant="soft"
                    icon={<ListRegularIcon />}
                    aria-label="Menu"
                    aria-expanded={menuOpen}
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
      </div>
      {menuOpen ? (
        <SmallScreenMenu
          render={(closeButton) => (
            <DocsSidebar
              className="w-full"
              actions={closeButton}
              onSearch={() => {
                closeMenu();
                openSearch();
              }}
              onNavigate={closeMenu}
            />
          )}
          onClose={closeMenu}
        />
      ) : null}
      <SearchPanel focused={searchOpen} setFocused={onSearchOpenChange} />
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
          <CanonicalLink />
          <Site {...props} />
        </SafeAreaProvider>
      </ColorModeScope>
    </AlouetteProvider>
  );
}
