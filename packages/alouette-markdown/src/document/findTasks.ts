import type { MarkdownBlock } from "./nodes";
import type { ParseBlocksOptions } from "./parseBlocks";
import { parseBlocks } from "./parseBlocks";

/** The box of a task, or anything written as one. */
const boxes = /\[[ x]\](?=\s)/gi;

const toggleBox = (box: string): string => (box === "[ ]" ? "[x]" : "[ ]");

/** Whether each task is checked, by index. */
const readTasks = (blocks: readonly MarkdownBlock[]): boolean[] => {
  const tasks: boolean[] = [];
  const visit = (nodes: readonly MarkdownBlock[]): void => {
    for (const node of nodes) {
      if (node.type === "list" || node.type === "footnotes") {
        for (const item of node.items) {
          if ("task" in item && item.task !== null) {
            tasks[item.task.index] = item.task.checked;
          }
          visit(item.children);
        }
      } else if (node.type === "quote" || node.type === "alert") {
        visit(node.children);
      }
    }
  };
  visit(blocks);
  return tasks;
};

/**
 * Where the box of each task is in the source, by the index of the task:
 * `undefined` for one which cannot be told.
 *
 * The parser does not say where its tasks are, and a source holds boxes which are
 * no task (in a code). So they are toggled to see which task changes: box number
 * 5 (`101`) in the first and the third parse, and so on. The parses in which a
 * task changed spell the number of its box.
 */
export const findTasks = (
  source: string,
  options?: ParseBlocksOptions,
): (number | undefined)[] => {
  const tasks = readTasks(parseBlocks(source, options) ?? []);
  if (tasks.length === 0) return [];
  const places = [...source.matchAll(boxes)].map(({ index }) => index);
  const numbers = tasks.map(() => 0);

  for (let bit = 1; bit <= places.length; bit *= 2) {
    let number = 0;
    const toggled = source.replaceAll(boxes, (box) => {
      number += 1;
      return Math.floor(number / bit) % 2 === 0 ? box : toggleBox(box);
    });
    const toggledTasks = readTasks(parseBlocks(toggled, options) ?? []);
    for (const [index, checked] of tasks.entries()) {
      if (toggledTasks[index] !== checked) {
        numbers[index] = (numbers[index] ?? 0) + bit;
      }
    }
  }
  return numbers.map((number) => places[number - 1]);
};

/** The source with the box of a place checked, or unchecked when it was. */
export const toggleTask = (source: string, at: number): string => {
  const end = at + "[ ]".length;
  return (
    source.slice(0, at) + toggleBox(source.slice(at, end)) + source.slice(end)
  );
};
