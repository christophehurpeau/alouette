import { describe, expect, it } from "vitest";
import {
  type TreeRow,
  type TreeStep,
  isTreeKey,
  resolveSiblingPositions,
  resolveTreeStep,
} from "./treeNavigation.ts";

function row(
  level: number,
  expanded?: boolean,
  { disabled = false }: { disabled?: boolean } = {},
): TreeRow {
  return { level, expanded, disabled };
}

const focus = (index: number): TreeStep => ({ type: "focus", index });
const toggle = (index: number): TreeStep => ({ type: "toggle", index });

// 0 src
// 1   actions
// 2     Button
// 3   containers (collapsed)
// 4 docs (disabled)
// 5 readme
const rows = [
  row(1, true),
  row(2, true),
  row(3),
  row(2, false),
  row(1, false, { disabled: true }),
  row(1),
];

describe("resolveTreeStep", () => {
  it("moves through the visible rows, whatever their level", () => {
    expect(resolveTreeStep(rows, 1, "ArrowDown")).toEqual(focus(2));
    expect(resolveTreeStep(rows, 2, "ArrowDown")).toEqual(focus(3));
    expect(resolveTreeStep(rows, 3, "ArrowUp")).toEqual(focus(2));
  });

  it("skips a disabled row", () => {
    expect(resolveTreeStep(rows, 3, "ArrowDown")).toEqual(focus(5));
    expect(resolveTreeStep(rows, 5, "ArrowUp")).toEqual(focus(3));
  });

  it("stops at both ends", () => {
    expect(resolveTreeStep(rows, 0, "ArrowUp")).toBeUndefined();
    expect(resolveTreeStep(rows, 5, "ArrowDown")).toBeUndefined();
  });

  it("goes to the first and last enabled rows", () => {
    const disabledEnds = [
      row(1, undefined, { disabled: true }),
      row(1),
      row(1),
      row(1, undefined, { disabled: true }),
    ];
    expect(resolveTreeStep(disabledEnds, 2, "Home")).toEqual(focus(1));
    expect(resolveTreeStep(disabledEnds, 1, "End")).toEqual(focus(2));
  });

  it("expands with Right, then goes to the first child", () => {
    expect(resolveTreeStep(rows, 3, "ArrowRight")).toEqual(toggle(3));
    expect(resolveTreeStep(rows, 0, "ArrowRight")).toEqual(focus(1));
    expect(resolveTreeStep(rows, 2, "ArrowRight")).toBeUndefined();
  });

  it("goes with Right to the first enabled child, never a grandchild", () => {
    const disabledChild = [
      row(1, true),
      row(2, true, { disabled: true }),
      row(3),
      row(2),
    ];
    expect(resolveTreeStep(disabledChild, 0, "ArrowRight")).toEqual(focus(3));
    expect(
      resolveTreeStep(disabledChild.slice(0, 3), 0, "ArrowRight"),
    ).toBeUndefined();
  });

  it("collapses with Left, then goes to the parent", () => {
    expect(resolveTreeStep(rows, 1, "ArrowLeft")).toEqual(toggle(1));
    expect(resolveTreeStep(rows, 2, "ArrowLeft")).toEqual(focus(1));
    expect(resolveTreeStep(rows, 3, "ArrowLeft")).toEqual(focus(0));
    expect(resolveTreeStep(rows, 5, "ArrowLeft")).toBeUndefined();
  });

  it("goes with Left past a disabled parent", () => {
    const disabledParent = [
      row(1, true),
      row(2, true, { disabled: true }),
      row(3),
    ];
    expect(resolveTreeStep(disabledParent, 2, "ArrowLeft")).toEqual(focus(0));
  });

  it("ignores another key", () => {
    expect(resolveTreeStep(rows, 0, "Enter")).toBeUndefined();
    expect(isTreeKey("Enter")).toBe(false);
    expect(isTreeKey("ArrowLeft")).toBe(true);
  });
});

describe("resolveSiblingPositions", () => {
  it("counts each row among the children of its own parent", () => {
    // Two parents, whose children are at the same level.
    expect(resolveSiblingPositions([1, 2, 2, 3, 1, 2])).toEqual([
      { position: 1, setSize: 2 },
      { position: 1, setSize: 2 },
      { position: 2, setSize: 2 },
      { position: 1, setSize: 1 },
      { position: 2, setSize: 2 },
      { position: 1, setSize: 1 },
    ]);
  });

  it("has nothing to place in an empty tree", () => {
    expect(resolveSiblingPositions([])).toEqual([]);
  });
});
