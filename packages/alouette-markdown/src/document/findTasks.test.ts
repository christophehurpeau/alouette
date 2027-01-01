import { describe, expect, it } from "vitest";
import { findTasks, toggleTask } from "./findTasks.ts";

const toggle = (source: string, index: number, joinLines = false) => {
  const place = findTasks(source, { joinLines })[index];
  return place === undefined ? null : toggleTask(source, place);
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
      "- [ ] **bold\n  text** and `code\n  on two lines`\n- [ ] [a link][guide]\n- [ ]\n- [ ] \n- - [x] in two lists\n- [ ] a note[^1]\n\n[^1]: here\n    - [ ] in it";
    const places = findTasks(source, {
      definitions: "[guide]: https://a.test",
    });
    expect(places).toHaveLength(6);
    expect(
      places.map((place) => place && source.slice(place, place + 3)),
    ).toEqual(["[ ]", "[ ]", "[ ]", "[x]", "[ ]", "[ ]"]);
  });

  it("is not misled by what only looks like a task", () => {
    expect(toggle("text\n2. [ ] a\n\n- [ ] b", 0)).toBe(
      "text\n2. [ ] a\n\n- [x] b",
    );
    expect(toggle("- [ ] [x] a\n- [ ] b", 1)).toBe("- [ ] [x] a\n- [x] b");
  });

  it("toggles the same task when the lines are joined", () => {
    expect(toggle("- [ ]  \n- [ ] real", 1, true)).toBe("- [ ]  \n- [x] real");
  });

  it("ends on a line of many markers", () => {
    const startedAt = performance.now();
    findTasks(`${"-    ".repeat(500)}x`);
    expect(performance.now() - startedAt).toBeLessThan(1000);
  });
});
