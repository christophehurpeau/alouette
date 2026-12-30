import { createContext, use } from "react";

export interface MenuContextValue {
  /** Dismisses the menu — an item runs it after its own handler. */
  close: () => void;
}

const MenuContext = createContext<MenuContextValue | undefined>(undefined);

export const MenuContextProvider = MenuContext.Provider;

/** Whether the component renders among the items of a menu. */
export function useIsInMenu(): boolean {
  return use(MenuContext) !== undefined;
}

export function useMenuContext(): MenuContextValue {
  const context = use(MenuContext);
  if (!context) {
    throw new Error(
      "MenuItem must be rendered inside a Menu or a ContextMenu.",
    );
  }
  return context;
}
