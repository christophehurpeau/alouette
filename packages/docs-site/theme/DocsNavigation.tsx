import { usePage, useSidebar } from "@rspress/core/runtime";
import { SidebarNav, SidebarNavItem, SidebarNavSection } from "alouette";
import type { ReactNode } from "react";
import { hrefOf } from "./hrefOf.ts";
import { usePageNavigation } from "./usePageNavigation.ts";

type SidebarEntry = ReturnType<typeof useSidebar>[number];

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

  return (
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
      {entries.map((entry) =>
        "items" in entry ? (
          <SidebarNavSection key={entry.text} title={entry.text}>
            <DocsNavigationItems entries={entry.items} />
          </SidebarNavSection>
        ) : null,
      )}
    </SidebarNav>
  );
}
