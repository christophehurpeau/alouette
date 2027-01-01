import { createContext, use } from "react";
import type { ToolbarOrientation } from "./toolbarKeys";

const ToolbarContext = createContext<ToolbarOrientation | undefined>(undefined);

export const ToolbarContextProvider = ToolbarContext.Provider;

export function useToolbarOrientation(): ToolbarOrientation {
  const orientation = use(ToolbarContext);
  if (!orientation) {
    throw new Error(
      "ToolbarGroup and ToolbarSeparator must be rendered inside a Toolbar.",
    );
  }
  return orientation;
}
