import { unifiedMergeView } from "@codemirror/merge";
import type { Extension } from "@codemirror/state";

/**
 * Shows in the text how it differs from `original`: the lines only `original`
 * has above the lines that differ, the lines `original` has not marked, and the
 * long runs of equal lines folded. The text stays editable, the marks following.
 */
export const comparison = (original: string): Extension =>
  unifiedMergeView({
    original,
    mergeControls: false,
    collapseUnchanged: { margin: 3, minSize: 4 },
    // their inks are not checked on the ground of a removed line
    syntaxHighlightDeletions: false,
  });
