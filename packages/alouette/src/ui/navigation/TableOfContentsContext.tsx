import { createContext, use } from "react";
import type { SectionNavigation } from "./useSectionNavigation";

export interface TableOfContentsContextValue extends SectionNavigation {
  value: string | undefined;
  /** What an item renders: its link, or its mark in a collapsed table. */
  presentation: "link" | "mark";
}

const TableOfContentsContext = createContext<
  TableOfContentsContextValue | undefined
>(undefined);

export const TableOfContentsContextProvider = TableOfContentsContext.Provider;

export function useTableOfContentsContext(): TableOfContentsContextValue {
  const context = use(TableOfContentsContext);
  if (!context) {
    throw new Error(
      "TableOfContentsItem must be rendered inside a TableOfContents.",
    );
  }
  return context;
}

/** How deep an item is nested, 1 for a section of the page. */
export const TableOfContentsLevelContext = createContext(1);
