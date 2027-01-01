import type { MarkdownAlertKind } from "./document/nodes";

/** The titles of the alerts (`> [!NOTE]`) which have none of their own. */
export interface MarkdownLabels extends Record<MarkdownAlertKind, string> {
  /** What a screen reader calls a task with no text. */
  task: string;
}

export const defaultMarkdownLabels: MarkdownLabels = {
  note: "Note",
  tip: "Tip",
  important: "Important",
  warning: "Warning",
  caution: "Caution",
  task: "Task",
};
