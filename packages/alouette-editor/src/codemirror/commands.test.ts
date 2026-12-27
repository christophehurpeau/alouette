import { describe, expect, it } from "vitest";
import { ensureSyntaxTree } from "@codemirror/language";
import type { StateCommand, Transaction } from "@codemirror/state";
import { EditorSelection, EditorState } from "@codemirror/state";
import {
  insertBlock,
  setLineType,
  toggleCodeBlock,
  toggleInlineFormat,
} from "./commands.ts";
import { markdownLanguage } from "./markdownExtensions.ts";

const run = (
  doc: string,
  selection: EditorSelection,
  command: StateCommand,
): { doc: string; selected: string } | null => {
  const state = EditorState.create({
    doc,
    selection,
    extensions: [
      markdownLanguage(),
      EditorState.allowMultipleSelections.of(true),
    ],
  });
  ensureSyntaxTree(state, state.doc.length, 5000);
  let transaction: Transaction | null = null;
  const ran = command({
    state,
    dispatch: (next) => {
      transaction = next;
    },
  });
  if (!ran || transaction === null) return null;
  const next = (transaction as Transaction).state;
  const { from, to } = next.selection.main;
  return { doc: next.doc.toString(), selected: next.doc.sliceString(from, to) };
};

describe("toggleInlineFormat", () => {
  it("wraps the selection and keeps the same text selected", () => {
    expect(
      run(
        "a word",
        EditorSelection.create([EditorSelection.range(2, 6)]),
        toggleInlineFormat("bold"),
      ),
    ).toEqual({ doc: "a **word**", selected: "word" });
  });

  it("unwraps the construct a collapsed cursor is in", () => {
    expect(
      run(
        "a **word** b",
        EditorSelection.create([EditorSelection.cursor(5)]),
        toggleInlineFormat("bold"),
      ),
    ).toEqual({ doc: "a word b", selected: "" });
  });

  it("does nothing for a collapsed cursor outside any construct", () => {
    expect(
      run(
        "plain",
        EditorSelection.create([EditorSelection.cursor(2)]),
        toggleInlineFormat("italic"),
      ),
    ).toBeNull();
  });
});

describe("setLineType", () => {
  it("rewrites the cursor's line, whatever its current type", () => {
    expect(
      run(
        "- item\nnext",
        EditorSelection.create([EditorSelection.cursor(3)]),
        setLineType("h1"),
      ),
    ).toEqual({ doc: "# item\nnext", selected: "" });
  });

  it("takes the line back to a paragraph when it already is that type", () => {
    expect(
      run(
        "> quote",
        EditorSelection.create([EditorSelection.cursor(1)]),
        setLineType("quote"),
      ),
    ).toEqual({ doc: "quote", selected: "" });
  });

  it("formats every selected line, numbering a list and skipping blanks", () => {
    const doc = "one\ntwo\n\nthree\nfour";
    const threeLines = EditorSelection.create([EditorSelection.range(1, 12)]);
    expect(run(doc, threeLines, setLineType("ol"))?.doc).toBe(
      "1. one\n2. two\n\n3. three\nfour",
    );
    expect(run(doc, threeLines, setLineType("ul"))?.doc).toBe(
      "- one\n- two\n\n- three\nfour",
    );
  });

  it("leaves out a line the selection only reaches the start of", () => {
    expect(
      run(
        "one\ntwo",
        EditorSelection.create([EditorSelection.range(0, 4)]),
        setLineType("ul"),
      ),
    ).toEqual({ doc: "- one\ntwo", selected: "one\n" });
  });

  it("makes mixed lines the same type rather than undoing some", () => {
    expect(
      run(
        "- one\ntwo",
        EditorSelection.create([EditorSelection.range(0, 9)]),
        setLineType("ul"),
      )?.doc,
    ).toBe("- one\n- two");
  });
});

describe("toggleCodeBlock", () => {
  it("fences the selected lines and keeps the selection on them", () => {
    expect(
      run(
        "before\none\ntwo",
        EditorSelection.create([EditorSelection.range(7, 14)]),
        toggleCodeBlock,
      ),
    ).toEqual({ doc: "before\n```\none\ntwo\n```", selected: "one\ntwo" });
  });

  it("drops the fences of the block the cursor is in", () => {
    expect(
      run(
        "a\n\n```ts\nfoo\n```\n\nb",
        EditorSelection.create([EditorSelection.cursor(10)]),
        toggleCodeBlock,
      )?.doc,
    ).toBe("a\n\nfoo\n\nb");
  });

  it("drops the fences of an empty block, and of one never closed", () => {
    const cursor = EditorSelection.create([EditorSelection.cursor(2)]);
    expect(run("```\n```", cursor, toggleCodeBlock)?.doc).toBe("");
    expect(run("```\nfoo", cursor, toggleCodeBlock)?.doc).toBe("foo");
  });
});

describe("insertBlock", () => {
  const block = "```suggestion\nconst a = 1;\n```";
  const insertAt = (doc: string, position: number): string | undefined =>
    run(
      doc,
      EditorSelection.create([EditorSelection.cursor(position)]),
      insertBlock(block),
    )?.doc;

  it("takes the place of a blank line", () => {
    expect(insertAt("", 0)).toBe(block);
    expect(insertAt("one\n\ntwo", 4)).toBe(`one\n${block}\ntwo`);
  });

  it("goes under the cursor's line, without splitting it", () => {
    expect(insertAt("one\ntwo", 1)).toBe(`one\n${block}\ntwo`);
  });

  it("goes under the selected text, which is kept", () => {
    expect(
      run(
        "one\ntwo",
        EditorSelection.create([EditorSelection.range(0, 3)]),
        insertBlock(block),
      ),
    ).toEqual({ doc: `one\n${block}\ntwo`, selected: "" });
  });

  it("goes under the code block the cursor is in", () => {
    expect(insertAt("```\nfoo\n```\nend", 5)).toBe(
      `\`\`\`\nfoo\n\`\`\`\n${block}\nend`,
    );
  });

  it("goes under a selection that starts in a code block and ends out of it", () => {
    const doc = "```\nfoo\n```\nend";
    expect(
      run(
        doc,
        EditorSelection.create([EditorSelection.range(0, doc.length)]),
        insertBlock(block),
      )?.doc,
    ).toBe(`${doc}\n${block}`);
  });

  it("leaves the cursor after the block, for a second one to follow", () => {
    const state = EditorState.create({ extensions: [markdownLanguage()] });
    let next = state;
    insertBlock(block)({
      state,
      dispatch: (transaction) => {
        next = transaction.state;
      },
    });
    expect(next.selection.main.head).toBe(block.length);
  });
});

describe("a read-only editor", () => {
  it("runs no formatting command", () => {
    const state = EditorState.create({
      doc: "text",
      selection: { anchor: 0, head: 4 },
      extensions: [markdownLanguage(), EditorState.readOnly.of(true)],
    });
    const dispatch = (): void => {
      throw new Error("dispatched");
    };
    expect(setLineType("h1")({ state, dispatch })).toBe(false);
    expect(toggleCodeBlock({ state, dispatch })).toBe(false);
    expect(insertBlock("text")({ state, dispatch })).toBe(false);
    expect(toggleInlineFormat("bold")({ state, dispatch })).toBe(false);
  });
});
