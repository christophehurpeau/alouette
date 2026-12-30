import { createContext, use } from "react";
import type { DescriptionListLayout } from "./DescriptionList";

export interface DescriptionListContextValue {
  layout: DescriptionListLayout;
  labelWidth: number | undefined;
  columns: 2 | 3;
  divided: boolean;
  emptyValue: string;
  /** Nothing above it to stand apart from. */
  first: boolean;
}

const DescriptionListContext = createContext<
  DescriptionListContextValue | undefined
>(undefined);

export const DescriptionListContextProvider = DescriptionListContext.Provider;

export function useDescriptionListContext(): DescriptionListContextValue {
  const context = use(DescriptionListContext);
  if (!context) {
    throw new Error(
      "DescriptionItem must be rendered inside a DescriptionList.",
    );
  }
  return context;
}
