import type { MarkdownAlertKind } from "./document/nodes";

/** The titles of the alerts (`> [!NOTE]`) which have none of their own. */
export type MarkdownLabels = Record<MarkdownAlertKind, string>;

export const defaultMarkdownLabels: MarkdownLabels = {
  note: "Note",
  tip: "Tip",
  important: "Important",
  warning: "Warning",
  caution: "Caution",
};
