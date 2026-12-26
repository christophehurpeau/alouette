import type { ReactNode } from "react";
import { SegmentedBar } from "../selection/SegmentedBar";
import {
  type SegmentedVariant,
  type SelectionGroupProps,
  useSelectionValue,
} from "../selection/SelectionContext";
import { useRovingFocus } from "../selection/useRovingFocus";
import { TabsContextProvider } from "./TabsContext";

export interface TabsProps extends SelectionGroupProps {
  "aria-label"?: string;
  /**
   * The bar fills the width it is given instead of hugging its tabs, which
   * grow into it.
   */
  stretch?: boolean;
  /**
   * `icon` renders the tabs as square icon-only chips in a pill-shaped bar;
   * each tab's `label` stays its accessible name, so a tab must carry an
   * `icon`.
   */
  variant?: SegmentedVariant;
  className?: string;
}

/** Segmented switch between views rendered on the same screen. */
export function Tabs({
  value,
  defaultValue,
  onValueChange,
  accent,
  disabled,
  stretch,
  variant,
  children,
  ...props
}: TabsProps): ReactNode {
  const context = useSelectionValue({
    value,
    defaultValue,
    onValueChange,
    disabled,
    stretch,
    variant,
  });
  const rovingFocusRef = useRovingFocus("tab");

  return (
    <TabsContextProvider value={context}>
      <SegmentedBar
        ref={rovingFocusRef}
        role="tablist"
        stretch={stretch}
        variant={variant}
        accent={accent}
        {...props}
      >
        {children}
      </SegmentedBar>
    </TabsContextProvider>
  );
}
