import { createContext, use } from "react";

/** The `total` of the `ScrollMap`, which its marks are placed in. */
const ScrollMapTotalContext = createContext<number | undefined>(undefined);

export const ScrollMapTotalProvider = ScrollMapTotalContext.Provider;

export function useScrollMapTotal(): number {
  const total = use(ScrollMapTotalContext);
  if (total === undefined) {
    throw new Error("ScrollMapMark must be rendered inside a ScrollMap.");
  }
  return total;
}
