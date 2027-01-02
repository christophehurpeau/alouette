import { createContext, use } from "react";

/** The side of the sheet its tabs stand out of. */
export type SheetTabsSide = "left" | "right" | "top";

/** `label` shows the tabs' labels, `icon` their icons alone. */
export type SheetTabsVariant = "icon" | "label";

export interface SheetWithTabsContextValue {
  /** The shown tab, null while the sheet is folded. */
  value: string | null;
  /**
   * The tabs are rendered twice: the pressables, and under them the shape that
   * joins the shown one to the sheet.
   */
  layer: "pressables" | "shape";
  side: SheetTabsSide;
  variant: SheetTabsVariant;
  stretch: boolean;
  /** The tabs are links between destinations rather than buttons. */
  navigation: boolean;
  disabled: boolean;
  onPressTab: (value: string) => void;
  /** The id of the shown tab, which names the content. */
  shownTabId: string;
  contentId: string;
}

const SheetWithTabsContext = createContext<
  SheetWithTabsContextValue | undefined
>(undefined);

export const SheetWithTabsContextProvider = SheetWithTabsContext.Provider;

export function useSheetWithTabsContext(): SheetWithTabsContextValue {
  const context = use(SheetWithTabsContext);
  if (!context) {
    throw new Error("SheetTab must be rendered in the tabs of SheetWithTabs.");
  }
  return context;
}
