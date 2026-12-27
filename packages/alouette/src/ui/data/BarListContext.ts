import { createContext, use } from "react";
import type { BarListRowsSummary } from "./barListRows";

export interface BarListContextValue extends BarListRowsSummary {
  /** `max` was read from the rows, not given by the app. */
  isMaxDerived: boolean;
}

const BarListContext = createContext<BarListContextValue | undefined>(
  undefined,
);

export const BarListContextProvider = BarListContext.Provider;

export function useBarListContext(): BarListContextValue {
  const context = use(BarListContext);
  if (!context) {
    throw new Error("BarListItem must be rendered inside BarList.");
  }
  return context;
}
