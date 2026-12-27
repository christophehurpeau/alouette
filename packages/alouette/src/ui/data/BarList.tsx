import { type ReactNode, useMemo } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { Box } from "../containers/Box";
import { BarListContextProvider } from "./BarListContext";
import { BarListItem } from "./BarListItem";
import { summarizeBarListRows } from "./barListRows";

export interface BarListProps {
  /**
   * The value of a full bar. Defaults to the largest value among the rows; give
   * the total for bars showing a share of it, or a fixed scale to compare two
   * lists. Required when the rows are rendered by a component of the app
   * (`<CountryRow />`), whose values the list cannot read.
   */
  max?: number;
  /** Tints the bars. Defaults to the inherited accent, brand outside one. */
  accent?: AccentOrNeutral;
  /** Names the list: what is ranked, and by what ("Pages by views"). */
  "aria-label"?: string;
  /** The `nativeID` of a visible heading naming the list, in place of
   * `aria-label`. */
  "aria-labelledby"?: string;
  /** `BarListItem`s, in the order they are shown: the app sorts them. */
  children: ReactNode;
  className?: string;
}

/**
 * A ranked list whose rows each lie on a bar showing their share: top pages,
 * sales by country, storage by folder.
 */
export function BarList({
  max: maxProp,
  accent: accentProp,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  children,
  className,
}: BarListProps): ReactNode {
  const accent = useAccentOrInheritedOrBrand(accentProp);
  const summary = summarizeBarListRows(children, BarListItem);
  const isMaxDerived = maxProp === undefined;
  const max = maxProp ?? summary.max;
  const { valueShapes, interactive } = summary;
  const context = useMemo(
    () => ({ max, isMaxDerived, valueShapes, interactive }),
    [max, isMaxDerived, valueShapes, interactive],
  );

  return (
    <BarListContextProvider value={context}>
      <Box
        role="list"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        accent={accent}
        className={className}
      >
        {children}
      </Box>
    </BarListContextProvider>
  );
}
