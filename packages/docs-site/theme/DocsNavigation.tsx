import { usePage, useSidebar } from "@rspress/core/runtime";
import { SidebarNav, SidebarNavItem, SidebarNavSection } from "alouette";
import { type ReactNode, useEffect, useRef } from "react";
import { hrefOf } from "./hrefOf.ts";
import { usePageNavigation } from "./usePageNavigation.ts";

type SidebarEntry = ReturnType<typeof useSidebar>[number];

interface SectionEntry {
  title: string;
  entries: readonly SidebarEntry[];
}

/** One section per directory: the one of a directory of directories is left out. */
function sectionsOf(entries: readonly SidebarEntry[]): SectionEntry[] {
  return entries.flatMap((entry) => {
    if (!("items" in entry)) return [];
    const pages = entry.items.filter((item) => !("items" in item));
    return [
      ...(pages.length > 0 ? [{ title: entry.text, entries: pages }] : []),
      ...sectionsOf(entry.items),
    ];
  });
}

interface DocsNavigationItemsProps {
  entries: readonly SidebarEntry[];
}

function DocsNavigationItems({ entries }: DocsNavigationItemsProps): ReactNode {
  return entries.map((entry) =>
    "link" in entry && entry.link && "text" in entry ? (
      <SidebarNavItem
        key={entry.link}
        href={hrefOf(entry.link)}
        label={entry.text}
      />
    ) : null,
  );
}

export interface DocsNavigationProps {
  onNavigate?: () => void;
}

/** The pages of the site, from the `_meta.json` files. */
export function DocsNavigation({ onNavigate }: DocsNavigationProps): ReactNode {
  const { page } = usePage();
  const entries = useSidebar();
  const navigate = usePageNavigation();

  // A long navigation: the current page is brought into view when it is not.
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    listRef.current
      ?.querySelector("[aria-current=page]")
      ?.scrollIntoView({ block: "nearest" });
  }, [page.routePath]);

  return (
    <div ref={listRef} className="contents">
      <SidebarNav
        aria-label="Documentation"
        value={hrefOf(page.routePath)}
        onValueChange={(href) => {
          onNavigate?.();
          navigate(href);
        }}
      >
        <SidebarNavSection>
          <DocsNavigationItems
            entries={entries.filter((entry) => !("items" in entry))}
          />
        </SidebarNavSection>
        {sectionsOf(entries).map((section) => (
          <SidebarNavSection key={section.title} title={section.title}>
            <DocsNavigationItems entries={section.entries} />
          </SidebarNavSection>
        ))}
      </SidebarNav>
    </div>
  );
}
