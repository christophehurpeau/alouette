import { createContext, use } from "react";

export interface SheetWithTabsContextValue {
  /** The shown tab, null while the sheet is folded. */
  value: string | null;
  /**
   * The tabs are rendered twice: the buttons the user presses, and under them
   * the shape that joins the shown one to the sheet.
   */
  layer: "buttons" | "shape";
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
