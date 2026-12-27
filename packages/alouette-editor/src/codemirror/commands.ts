import { syntaxTree } from "@codemirror/language";
import type {
  EditorState,
  Line,
  SelectionRange,
  StateCommand,
} from "@codemirror/state";
import { EditorSelection } from "@codemirror/state";
import type { KeyBinding } from "@codemirror/view";
import type { SyntaxNode } from "@lezer/common";
import type { InlineFormat, InlineFormatChange } from "./inlineFormat";
import { inlineFormatChange } from "./inlineFormat";
import type { LineType } from "./lineTypes";
import { isLineType, linePrefix, stripLinePrefix } from "./lineTypes";

const formatOfNode: Readonly<Record<string, InlineFormat>> = {
  StrongEmphasis: "bold",
  Emphasis: "italic",
  InlineCode: "code",
  Strikethrough: "strikethrough",
  Link: "link",
};

/**
 * The construct of `format` enclosing `position`, delimiters included: with no
 * selection, a toggle acts on the whole `**bold**` the cursor is in.
 */
export const enclosingFormatRange = (
  state: EditorState,
  position: number,
  format: InlineFormat,
): { from: number; to: number } | null => {
  for (
    let node: SyntaxNode | null = syntaxTree(state).resolveInner(position, -1);
    node;
    node = node.parent
  ) {
    if (formatOfNode[node.name] === format) {
      return { from: node.from, to: node.to };
    }
  }
  return null;
};

/**
 * After a wrap the selected text sits verbatim inside the insert, so the same
 * text stays selected; after an unwrap the whole insert is what remains.
 */
const selectionOverSameText = (
  lineFrom: number,
  selected: string,
  change: InlineFormatChange,
): SelectionRange => {
  const insertFrom = lineFrom + change.from;
  const index =
    change.insert.length > selected.length
      ? change.insert.indexOf(selected)
      : -1;
  return index === -1
    ? EditorSelection.range(insertFrom, insertFrom + change.insert.length)
    : EditorSelection.range(
        insertFrom + index,
        insertFrom + index + selected.length,
      );
};

interface RangeToggle {
  changes: { from: number; to: number; insert: string };
  range: SelectionRange;
}

const rangeToggle = (
  state: EditorState,
  range: SelectionRange,
  format: InlineFormat,
): RangeToggle | null => {
  const target = range.empty
    ? enclosingFormatRange(state, range.head, format)
    : { from: range.from, to: range.to };
  if (target === null) return null;

  const line = state.doc.lineAt(target.from);
  if (state.doc.lineAt(target.to).number !== line.number) return null;

  const change = inlineFormatChange({
    text: line.text,
    from: target.from - line.from,
    to: target.to - line.from,
    format,
  });
  if (change === null) return null;

  return {
    changes: {
      from: line.from + change.from,
      to: line.from + change.to,
      insert: change.insert,
    },
    range: range.empty
      ? EditorSelection.cursor(line.from + change.selection)
      : selectionOverSameText(
          line.from,
          state.doc.sliceString(target.from, target.to),
          change,
        ),
  };
};

const overlaps = (
  a: { from: number; to: number },
  b: { from: number; to: number },
): boolean => a.from < b.to && b.from < a.to;

export const toggleInlineFormat =
  (format: InlineFormat): StateCommand =>
  ({ state, dispatch }) => {
    if (state.readOnly) return false;
    // two cursors in one construct resolve to the same range and would each
    // rewrite it, doubling the markers: the first one wins
    const applied: { from: number; to: number }[] = [];
    const transaction = state.changeByRange((range) => {
      const toggle = rangeToggle(state, range, format);
      if (
        toggle === null ||
        applied.some((span) => overlaps(span, toggle.changes))
      ) {
        return { range };
      }
      applied.push(toggle.changes);
      return toggle;
    });

    if (applied.length === 0) return false;
    dispatch(state.update(transaction, { scrollIntoView: true }));
    return true;
  };

/** Each line a selection covers, once, but not one it only reaches the start of. */
const selectedLines = (state: EditorState): Line[] => {
  const lines = new Map<number, Line>();
  for (const { from, to } of state.selection.ranges) {
    let line = state.doc.lineAt(from);
    lines.set(line.number, line);
    while (line.to + 1 < to) {
      line = state.doc.line(line.number + 1);
      lines.set(line.number, line);
    }
  }
  return [...lines.values()];
};

/**
 * Gives every selected line the type, or takes it back to a paragraph when they
 * all have it already. Among several lines, the blank ones are left alone.
 */
export const setLineType =
  (type: LineType): StateCommand =>
  ({ state, dispatch }) => {
    if (state.readOnly) return false;
    const selected = selectedLines(state);
    const lines =
      selected.length === 1
        ? selected
        : selected.filter((line) => line.text.trim() !== "");
    if (lines.length === 0) return false;

    const remove = lines.every((line) => isLineType(line.text, type));
    const changes = state.changes(
      lines.map((line, index) => ({
        from: line.from,
        to: line.to - stripLinePrefix(line.text).length,
        insert: remove ? "" : linePrefix(type, index),
      })),
    );
    dispatch(
      state.update({
        changes,
        // a cursor at the start of the line ends up after its new prefix
        // oxlint-disable-next-line unicorn/no-array-method-this-argument -- `EditorSelection#map`, not an array's
        selection: state.selection.map(changes, 1),
        scrollIntoView: true,
      }),
    );
    return true;
  };

const enclosingCodeBlock = (
  state: EditorState,
  position: number,
): SyntaxNode | null => {
  for (const side of [-1, 1] as const) {
    for (
      let node: SyntaxNode | null = syntaxTree(state).resolveInner(
        position,
        side,
      );
      node;
      node = node.parent
    ) {
      if (node.name === "FencedCode") return node;
    }
  }
  return null;
};

/** One more backtick than the text's own fences, so they stay its content. */
const fenceAround = (text: string): string => {
  const fences = text.match(/^\s*`{3,}/gmu) ?? [];
  const longest = Math.max(2, ...fences.map((fence) => fence.trim().length));
  return "`".repeat(longest + 1);
};

/** Fences the selected lines, or drops the fences of the block the selection is in. */
export const toggleCodeBlock: StateCommand = ({ state, dispatch }) => {
  if (state.readOnly) return false;

  const block = enclosingCodeBlock(state, state.selection.main.from);
  if (block !== null) {
    const first = state.doc.lineAt(block.from);
    const last = state.doc.lineAt(block.to);
    const contentFrom = Math.min(first.to + 1, state.doc.length);
    const closed = block.getChildren("CodeMark").length > 1;
    dispatch(
      state.update({
        changes: [
          { from: first.from, to: contentFrom },
          ...(closed
            ? [{ from: Math.max(contentFrom, last.from - 1), to: last.to }]
            : []),
        ],
        scrollIntoView: true,
      }),
    );
    return true;
  }

  const { anchor, head, from, to } = state.selection.main;
  const start = state.doc.lineAt(from).from;
  const end = state.doc.lineAt(to).to;
  const text = state.sliceDoc(start, end);
  const fence = fenceAround(text);
  const shift = fence.length + 1;
  dispatch(
    state.update({
      changes: { from: start, to: end, insert: `${fence}\n${text}\n${fence}` },
      selection: { anchor: anchor + shift, head: head + shift },
      scrollIntoView: true,
    }),
  );
  return true;
};

/**
 * Puts `text` on lines of its own: in place of the line the selection ends on
 * when it is blank, under it otherwise, and never inside a code block, whose
 * content it would become. The cursor ends up after it.
 */
export const insertBlock =
  (text: string): StateCommand =>
  ({ state, dispatch }) => {
    if (state.readOnly) return false;

    const { to } = state.selection.main;
    const block = enclosingCodeBlock(state, to);
    const line = state.doc.lineAt(block?.to ?? to);
    const blank = block === null && line.text.trim() === "";
    const changes = state.changes({
      from: blank ? line.from : line.to,
      to: line.to,
      insert: state.toText(blank ? text : `\n${text}`),
    });
    dispatch(
      state.update({
        changes,
        selection: { anchor: changes.mapPos(line.to, 1) },
        scrollIntoView: true,
      }),
    );
    return true;
  };

/**
 * Mod-i is `selectParentSyntax` in the default keymap, so this keymap is
 * installed above it (see `markdownExtensions.ts`).
 */
export const formattingKeymap: KeyBinding[] = [
  { key: "Mod-b", run: toggleInlineFormat("bold") },
  { key: "Mod-i", run: toggleInlineFormat("italic") },
  { key: "Mod-e", run: toggleInlineFormat("code") },
  { key: "Mod-k", run: toggleInlineFormat("link") },
  { key: "Mod-Shift-x", run: toggleInlineFormat("strikethrough") },
];
