import { describe, expect, it } from "vitest";
import { findTasks, toggleTask } from "./findTasks.ts";

const toggle = (source: string, index: number, definitions?: string) => {
  const task = findTasks(source, definitions)?.[index];
  return task === undefined ? null : toggleTask(source, task);
};

describe("findTasks", () => {
  it("toggles the task of the index, and nothing else", () => {
    const source = "- [ ] a\n  - [X] b\n\n1. [x] c";
    expect(toggle(source, 0)).toBe("- [x] a\n  - [X] b\n\n1. [x] c");
    expect(toggle(source, 1)).toBe("- [ ] a\n  - [ ] b\n\n1. [x] c");
    expect(toggle(source, 2)).toBe("- [ ] a\n  - [X] b\n\n1. [ ] c");
  });

  it("leaves out what looks like a task in a code", () => {
    const source = "- [ ] a\n\n  ```\n  - [ ] code\n  ```\n\n- [ ] b";
    expect(toggle(source, 1)).toBe(
      "- [ ] a\n\n  ```\n  - [ ] code\n  ```\n\n- [x] b",
    );
  });

  it("finds them in a quote, an alert, and with Windows line breaks", () => {
    expect(toggle("> - [ ] a\n> - [ ] b", 1)).toBe("> - [ ] a\n> - [x] b");
    expect(toggle("> [!NOTE]\n> - [ ] a", 0)).toBe("> [!NOTE]\n> - [x] a");
    expect(toggle("- [ ] a\r\n- [ ] b\r\n", 1)).toBe("- [ ] a\r\n- [x] b\r\n");
  });

  it("finds them whatever their text is made of", () => {
    const source =
      "- [ ] **bold\n  text** and `code`\n- [ ] [a link][guide]\n- [ ] see https://a.test\n- [ ] a note[^1]\n\n[^1]: here";
    expect(findTasks(source, "[guide]: https://a.test")).toHaveLength(4);
  });

  it("gives none rather than the wrong one", () => {
    // the parser reads a paragraph where the lines look like a task
    expect(findTasks("text\n2. [ ] a\n\n- [ ] b")).toBeNull();
  });

  it("ends on a line of many markers", () => {
    const startedAt = performance.now();
    findTasks(`${"-    ".repeat(500)}x`);
    expect(performance.now() - startedAt).toBeLessThan(1000);
  });
});
