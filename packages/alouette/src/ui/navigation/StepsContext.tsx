import { createContext, use } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import type { StepStatus, StepsCollapse } from "./stepsState";

export type StepsOrientation = "horizontal" | "vertical";

export interface StepContextValue {
  index: number;
  total: number;
  /** `-1` when no step matches the value. */
  currentIndex: number;
  accent: Accent;
  orientation: StepsOrientation;
  collapse: StepsCollapse;
  statusLabel: (status: StepStatus) => string;
  /** Unset when the sequence is not navigable: the steps are display-only. */
  onSelect?: (value: string) => void;
}

const StepContext = createContext<StepContextValue | undefined>(undefined);

export const StepContextProvider = StepContext.Provider;

export function useStepContext(): StepContextValue {
  const context = use(StepContext);
  if (!context) {
    throw new Error("Step must be rendered inside Steps.");
  }
  return context;
}
