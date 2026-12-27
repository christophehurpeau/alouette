import { type ReactNode, useCallback, useMemo, useState } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { Box } from "../containers/Box";
import { View } from "../primitives/View";
import { TableOfContentsContextProvider } from "./TableOfContentsContext";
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
   * An item was pressed: scroll to that section. Required on native to move at
   * all. On web it replaces the built-in navigation (the scroll, the URL hash,
   * the focus), so leave it out there.
   */
  onNavigate?: (value: string) => void;
  /**
   * Web only: space kept above a section when it is scrolled to, in px. Add the
   * height of a sticky header, which would cover its heading.
   */
  scrollOffset?: number;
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
    () => ({ value, addSection, pressSection }),
    [value, addSection, pressSection],
  );

  return (
    <TableOfContentsContextProvider value={context}>
      <Box
        role="navigation"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        accent={accent}
        className={className}
      >
        <View role="list" className="border-l border-border-muted pl-xxs">
          {children}
        </View>
      </Box>
    </TableOfContentsContextProvider>
  );
}
