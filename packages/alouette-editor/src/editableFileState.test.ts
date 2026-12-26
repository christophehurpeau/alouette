import { describe, expect, it } from "vitest";
import type {
  EditableFileAction,
  EditableFileState,
} from "./editableFileState.ts";
import {
  editableFileReducer,
  initialEditableFileState,
} from "./editableFileState.ts";

const run = (
  actions: EditableFileAction[],
  initialValue?: string,
): EditableFileState => {
  let state = initialEditableFileState({ source: "base", initialValue });
  for (const action of actions) state = editableFileReducer(state, action);
  return state;
};

const edited: EditableFileAction = { type: "edited", draft: "mine" };
const submitted: EditableFileAction = { type: "submitted" };
const changed = (source: string): EditableFileAction => ({
  type: "sourceChanged",
  source,
});
const saved = (source: string): EditableFileAction => ({
  type: "saved",
  source,
  warnings: [],
});

describe("the file changing", () => {
  it("is adopted without an unsaved edit", () => {
    expect(run([changed("theirs")])).toMatchObject({
      base: "theirs",
      draft: "theirs",
      outcome: { kind: "none" },
    });
  });

  it("is a conflict with one, which typing does not answer", () => {
    expect(
      run([edited, changed("theirs"), { type: "edited", draft: "mine!" }]),
    ).toMatchObject({
      base: "base",
      draft: "mine!",
      outcome: { kind: "conflict", source: "theirs" },
    });
  });

  it("drops the conflict when the file is back to what the draft started from", () => {
    expect(run([edited, changed("theirs"), changed("base")])).toMatchObject({
      base: "base",
      draft: "mine",
      outcome: { kind: "none" },
    });
  });

  it("drops the conflict when it is adopted, the edits undone meanwhile", () => {
    expect(
      run([
        edited,
        changed("theirs"),
        { type: "edited", draft: "base" },
        changed("newer"),
      ]),
    ).toMatchObject({
      base: "newer",
      draft: "newer",
      outcome: { kind: "none" },
    });
  });

  it("is no conflict when it is the save in flight, or the draft itself", () => {
    expect(
      run([
        edited,
        submitted,
        { type: "edited", draft: "mine, more" },
        changed("mine"),
      ]),
    ).toMatchObject({
      base: "mine",
      draft: "mine, more",
      outcome: { kind: "none" },
    });
    expect(run([edited, changed("mine")])).toMatchObject({
      base: "mine",
      outcome: { kind: "none" },
    });
  });
});

describe("resolving a conflict", () => {
  it("reloads what the file holds", () => {
    expect(
      run([edited, changed("theirs"), { type: "reloaded" }]),
    ).toMatchObject({
      base: "theirs",
      draft: "theirs",
      outcome: { kind: "none" },
    });
  });

  it("keeps the draft, the next save replacing what the file holds", () => {
    expect(
      run([edited, changed("theirs"), { type: "editingKept" }]),
    ).toMatchObject({
      base: "theirs",
      draft: "mine",
      outcome: { kind: "none" },
    });
  });
});

describe("a save", () => {
  it("makes the draft what was written, as the caller answered it", () => {
    expect(run([edited, submitted, saved("mine\n")])).toMatchObject({
      source: "base",
      base: "mine\n",
      draft: "mine\n",
      submitted: null,
      outcome: { kind: "saved" },
      settled: true,
    });
  });

  it("keeps what was typed meanwhile, unsaved", () => {
    expect(
      run([
        edited,
        submitted,
        { type: "edited", draft: "mine, more" },
        saved("mine"),
      ]),
    ).toMatchObject({ base: "mine", draft: "mine, more" });
  });

  it("changes neither text when it fails, and typing drops the failure", () => {
    const failed = run([
      edited,
      submitted,
      { type: "failed", message: "refused" },
    ]);
    expect(failed).toMatchObject({
      base: "base",
      draft: "mine",
      submitted: null,
      outcome: { kind: "failed", message: "refused" },
      settled: true,
    });
    expect(
      editableFileReducer(failed, { type: "edited", draft: "mine!" }),
    ).toMatchObject({ outcome: { kind: "none" }, settled: false });
  });

  it("answered with a conflict shows no outcome on the button", () => {
    expect(
      run([edited, submitted, { type: "conflicted", source: "theirs" }]),
    ).toMatchObject({
      submitted: null,
      outcome: { kind: "conflict", source: "theirs" },
      settled: false,
    });
  });
});

it("opens on a suggested text, unsaved", () => {
  expect(run([], "suggested")).toMatchObject({
    base: "base",
    draft: "suggested",
  });
});
