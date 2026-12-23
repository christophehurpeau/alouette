import { describe, expect, it } from "vitest";
import {
  type SelectionDraft,
  applySelectionDraft,
  emptySelectionDraft,
  selectionDraftChanges,
  toggleInSelectionDraft,
} from "./selectionDraft.ts";

const toggleAll = (values: string[], ...toggled: string[]): SelectionDraft => {
  let draft = emptySelectionDraft;
  for (const value of toggled) {
    draft = toggleInSelectionDraft(values, draft, value);
  }
  return draft;
};

describe("selection draft", () => {
  it("adds what was checked and removes what was unchecked", () => {
    const draft = toggleAll(["ada", "linus"], "grace", "ada");
    expect(applySelectionDraft(["ada", "linus"], draft)).toEqual([
      "linus",
      "grace",
    ]);
    expect(selectionDraftChanges(["ada", "linus"], draft)).toBe(true);
  });

  it("changes nothing once a value is back to where it was", () => {
    const draft = toggleAll(["ada"], "grace", "ada", "grace", "ada");
    expect(applySelectionDraft(["ada"], draft)).toEqual(["ada"]);
    expect(selectionDraftChanges(["ada"], draft)).toBe(false);
  });

  it("keeps the values applied from elsewhere while the panel was open", () => {
    const draft = toggleAll(["ada"], "grace");
    expect(applySelectionDraft(["ada", "linus"], draft)).toEqual([
      "ada",
      "linus",
      "grace",
    ]);
    expect(applySelectionDraft(["ada", "grace"], draft)).toEqual([
      "ada",
      "grace",
    ]);
    expect(selectionDraftChanges(["ada", "grace"], draft)).toBe(false);
  });
});
