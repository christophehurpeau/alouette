import { createContext, use } from "react";

export type AccordionHeadingLevel = 2 | 3 | 4 | 5 | 6;

export interface AccordionContextValue {
  /** The expanded items: at most one in a single accordion. */
  values: readonly string[];
  onToggle: (value: string) => void;
  /** Whether a press on the header of an expanded item closes it. */
  collapsible: boolean;
  disabled: boolean;
  level: AccordionHeadingLevel;
}

const AccordionContext = createContext<AccordionContextValue | undefined>(
  undefined,
);

export const AccordionContextProvider = AccordionContext.Provider;

export function useAccordion(): AccordionContextValue {
  const context = use(AccordionContext);
  if (!context) {
    throw new Error("AccordionItem must be rendered inside Accordion");
  }
  return context;
}
