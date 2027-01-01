import { createContext } from "react";

/** Checks or unchecks a task by its index, `null` where tasks are only read. */
export const TaskToggleContext = createContext<
  ((taskIndex: number) => void) | null
>(null);
