import { createContext } from "react";

export type FormSubmissionListener = (submission: Promise<void>) => void;

export interface FormSubmission {
  /**
   * Calls `listener` with the promise of every submission the form starts,
   * whatever started it, until the returned function is called.
   */
  subscribe: (listener: FormSubmissionListener) => () => void;
}

/**
 * The nearest `Form`'s submissions. React context crosses portals, so a
 * modal's own `Form` shadows the screen's.
 */
export const FormSubmissionContext = createContext<FormSubmission | null>(null);
