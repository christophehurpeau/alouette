import { type ReactNode, useCallback, useMemo, useState } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { AccentScope } from "../containers/AccentScope";
import { Box } from "../containers/Box";
import { CollapsedTableOfContents } from "./CollapsedTableOfContents";
import {
  TableOfContentsContextProvider,
  type TableOfContentsContextValue,
} from "./TableOfContentsContext";
import { TableOfContentsList } from "./TableOfContentsList";
import { useSectionNavigation } from "./useSectionNavigation";

export interface TableOfContentsProps {
  /** Names the landmark. Defaults to "On this page". */
  "aria-label"?: string;
  /** Names the landmark from a visible title, instead of `aria-label`. */
  "aria-labelledby"?: string;
  /**
   * Controlled id of the current section. On web the table follows the scroll
   * by itself and needs none; native has nothing to follow, so the app sets it.
   */
  value?: string;
  /** Section marked before anything is scrolled, in a prerendered page. */
  defaultValue?: string;
  /**
   * The current section changed: an item was pressed or, on web, the page
   * scrolled. Never scroll from it, it would fight the reader; scroll from
   * `onNavigate`.
   */
  onValueChange?: (value: string) => void;
  /**
   * Native only, where it is required to move at all: an item was pressed,
   * scroll to that section. Web scrolls, updates the URL hash and moves the
   * focus by itself, unless the item's `onPress` prevents it.
   */
  onNavigate?: (value: string) => void;
  /**
   * Web only: space kept above a section when it is scrolled to, in px. Add the
   * height of a sticky header, which would cover its heading.
   */
  scrollOffset?: number;
  /**
   * For a screen with no room for the column: a strip of one mark per section,
   * the current one standing out. Hovered or pressed, it opens the table over
   * the page (in a dialog on native).
   */
  collapsed?: boolean;
  /**
   * Collapsed, the side the table opens on. `left` (the default) is for a strip
   * at the right edge of the screen.
   */
  panelSide?: "left" | "right";
  /** Accent of the current section. Defaults to the inherited one. */
  accent?: AccentOrNeutral;
  /** `TableOfContentsItem`s, one per section of the page. */
  children: ReactNode;
  className?: string;
}

/**
 * The sections of a long page, as links to them, with the one being read
 * marked. For places within the page: routes are a `SidebarNav`.
 */
export function TableOfContents({
  "aria-labelledby": ariaLabelledby,
  "aria-label": ariaLabel = ariaLabelledby === undefined
    ? "On this page"
    : undefined,
  value: controlledValue,
  defaultValue,
  onValueChange,
  onNavigate,
  scrollOffset = 16,
  collapsed = false,
  panelSide = "left",
  accent,
  children,
  className,
}: TableOfContentsProps): ReactNode {
  // Not `useControllableValue`, which reports every change as a user gesture:
  // following the scroll is none.
  const [internalValue, setInternalValue] = useState(defaultValue);
  const value = controlledValue ?? internalValue;

  const onCurrentChange = useCallback(
    (next: string) => {
      if (controlledValue === undefined) setInternalValue(next);
      if (next !== value) onValueChange?.(next);
    },
    [controlledValue, onValueChange, value],
  );
  const { addSection, pressSection } = useSectionNavigation({
    scrollOffset,
    onCurrentChange,
    onNavigate,
  });
  const context = useMemo(
    (): TableOfContentsContextValue => ({
      value,
      addSection,
      pressSection,
      presentation: "link",
    }),
    [value, addSection, pressSection],
  );

  if (collapsed) {
    return (
      <AccentScope accent={accent}>
        <CollapsedTableOfContents
          context={context}
          panelSide={panelSide}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          className={className}
        >
          {children}
        </CollapsedTableOfContents>
      </AccentScope>
    );
  }

  return (
    <TableOfContentsContextProvider value={context}>
      <Box
        role="navigation"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        accent={accent}
        className={className}
      >
        <TableOfContentsList value={value}>{children}</TableOfContentsList>
      </Box>
    </TableOfContentsContextProvider>
  );
}
