import { getBlocksText } from "./getMarkdownText";
import type { MarkdownBlock } from "./nodes";
import { parseBlocks } from "./parseBlocks";
import { scanLines } from "./scanLines";

export interface LocatedTask {
  checked: boolean;
  /** Where the character between its brackets is in the source. */
  at: number;
}

interface TaskContent {
  checked: boolean;
  /** The letters of its first line. */
  text: string;
}

const taskMarker =
  /^([\s>]*(?:(?:[*+-]|\d{1,9}[).])[\t ]+)+\[)([ x])\](\s[\s\S]*)$/i;
const footnoteReference = /\[\^[^\n\]]+\]/g;

/** What is left of a line once parsed, whatever its markup was. */
const getFirstLineLetters = (blocks: readonly MarkdownBlock[]): string =>
  (getBlocksText(blocks).split("\n")[0] ?? "").replaceAll(
    /[^\p{L}\p{N}]+/gu,
    "",
  );

const collectTasks = (blocks: readonly MarkdownBlock[]): TaskContent[] =>
  blocks.flatMap((block): TaskContent[] => {
    switch (block.type) {
      case "list":
        return block.items.flatMap(({ task, children }) => [
          ...(task === null
            ? []
            : [
                {
                  checked: task.checked,
                  text: getFirstLineLetters(children),
                },
              ]),
          ...collectTasks(children),
        ]);
      case "quote":
      case "alert":
        return collectTasks(block.children);
      case "footnotes":
        return block.items.flatMap(({ children }) => collectTasks(children));
      case "paragraph":
      case "heading":
      case "code":
      case "table":
      case "separator":
      default:
        return [];
    }
  });

/**
 * Where the tasks of a source are, in the order they are drawn, or `null` when it
 * cannot be told.
 *
 * The parser says which items are tasks, not where: their markers are found
 * again line by line. The two can disagree, and two disagreements can cancel out
 * in a count, so each marker has to match the parser's task of the same rank, its
 * state and its text. Checking the wrong box in someone's text is worse than
 * checking none.
 */
export const findTasks = (
  source: string,
  definitions = "",
): LocatedTask[] | null => {
  const expected = collectTasks(parseBlocks(source, { definitions }) ?? []);
  const found = scanLines(source).lines.flatMap(({ from, text, isCode }) => {
    const match = isCode ? null : taskMarker.exec(text);
    if (match === null) return [];
    const [, before = "", state, content = ""] = match;
    const blocks = parseBlocks(content.replaceAll(footnoteReference, ""), {
      definitions,
    });
    return [
      {
        at: from + before.length,
        checked: state !== " ",
        text: getFirstLineLetters(blocks ?? []),
      },
    ];
  });

  const isSame =
    found.length === expected.length &&
    found.every(
      ({ checked, text }, rank) =>
        checked === expected[rank]?.checked && text === expected[rank].text,
    );
  return isSame ? found.map(({ at, checked }) => ({ at, checked })) : null;
};

/** The source with a task checked, or unchecked when it was. */
export const toggleTask = (
  source: string,
  { at, checked }: LocatedTask,
): string =>
  `${source.slice(0, at)}${checked ? " " : "x"}${source.slice(at + 1)}`;
