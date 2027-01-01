import { createContext } from "react";

/**
 * What toggles the task of an index, `undefined` when it is only read: its place
 * in the text is not known. `null` where all of them are.
 */
export const TaskToggleContext = createContext<
  ((taskIndex: number) => (() => void) | undefined) | null
>(null);
