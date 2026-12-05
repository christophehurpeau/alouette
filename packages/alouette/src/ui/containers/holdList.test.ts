import { describe, expect, it } from "vitest";
import { type HeldEntry, applyList, holdList } from "./holdList.ts";

interface Row {
  id: string;
  label: string;
  group?: string;
  urgent?: boolean;
}

const keyOf = (row: Row): string => row.id;
const placementOf = (row: Row): string => row.group ?? "default";
const isUrgent = (row: Row): boolean => row.urgent === true;

function row(id: string, extra: Partial<Row> = {}): Row {
  return { id, label: id, ...extra };
}

function live(rows: Row[]): HeldEntry<Row>[] {
  return rows.map((item) => ({
    key: item.id,
    item,
    placement: placementOf(item),
    status: "live",
  }));
}

function summarize(entries: HeldEntry<Row>[]): string[] {
  return entries.map((entry) => `${entry.key}:${entry.status}`);
}

describe("applyList", () => {
  it("marks every row added on the first apply", () => {
    const entries = applyList({
      shown: [],
      incoming: [row("a"), row("b")],
      keyOf,
      placementOf,
    });
    expect(summarize(entries)).toEqual(["a:added", "b:added"]);
    expect(entries[0]?.placement).toBe("default");
  });

  it("follows the upstream order, adds new rows and keeps removed ones leaving in place", () => {
    const entries = applyList({
      shown: live([row("a"), row("b"), row("c")]),
      incoming: [row("c"), row("a"), row("d")],
      keyOf,
      placementOf,
    });
    // b stays just before c, the row that followed it.
    expect(summarize(entries)).toEqual([
      "b:leaving",
      "c:live",
      "a:live",
      "d:added",
    ]);
  });

  it("turns a ghost into a leaving row", () => {
    const shown = holdList({
      shown: live([row("a"), row("b")]),
      incoming: [row("a")],
      keyOf,
    }).entries;
    expect(
      summarize(applyList({ shown, incoming: [row("a")], keyOf })),
    ).toEqual(["a:live", "b:leaving"]);
  });
});

describe("holdList", () => {
  it("hides an insert and counts it", () => {
    const { entries, pending } = holdList({
      shown: live([row("a"), row("b")]),
      incoming: [row("a"), row("new"), row("b")],
      keyOf,
    });
    expect(summarize(entries)).toEqual(["a:live", "b:live"]);
    expect(pending).toEqual({ added: 1, removed: 0, moved: 0, urgent: 0 });
  });

  it("keeps a removed row as a ghost in place and counts it", () => {
    const { entries, pending } = holdList({
      shown: live([row("a"), row("b"), row("c")]),
      incoming: [row("a"), row("c")],
      keyOf,
    });
    expect(summarize(entries)).toEqual(["a:live", "b:gone", "c:live"]);
    expect(entries[1]?.item.label).toBe("b");
    expect(pending).toEqual({ added: 0, removed: 1, moved: 0, urgent: 0 });
  });

  it("keeps the order when one row moves and counts one move", () => {
    const { entries, pending } = holdList({
      shown: live([row("a"), row("b"), row("c"), row("d")]),
      incoming: [row("b"), row("c"), row("d"), row("a")],
      keyOf,
    });
    expect(summarize(entries)).toEqual([
      "a:live",
      "b:live",
      "c:live",
      "d:live",
    ]);
    expect(pending.moved).toBe(1);
  });

  it("holds the placement of a row whose group changed and counts it moved", () => {
    const { entries, pending } = holdList({
      shown: live([row("a", { group: "todo" }), row("b", { group: "todo" })]),
      incoming: [row("a", { group: "done" }), row("b", { group: "todo" })],
      keyOf,
      placementOf,
    });
    expect(entries[0]?.placement).toBe("todo");
    expect(entries[0]?.item.group).toBe("done");
    expect(pending).toEqual({ added: 0, removed: 0, moved: 1, urgent: 0 });
  });

  it("shows a content-only update live with nothing pending", () => {
    const { entries, pending } = holdList({
      shown: live([row("a"), row("b")]),
      incoming: [row("a", { label: "A!" }), row("b")],
      keyOf,
      placementOf,
    });
    expect(entries[0]?.item.label).toBe("A!");
    expect(summarize(entries)).toEqual(["a:live", "b:live"]);
    expect(pending).toEqual({ added: 0, removed: 0, moved: 0, urgent: 0 });
  });

  it("brings a removed row back to life", () => {
    const shown = live([row("a"), row("b")]);
    const ghosted = holdList({ shown, incoming: [row("a")], keyOf });
    expect(summarize(ghosted.entries)).toEqual(["a:live", "b:gone"]);
    const back = holdList({ shown, incoming: [row("a"), row("b")], keyOf });
    expect(summarize(back.entries)).toEqual(["a:live", "b:live"]);
    expect(back.pending).toEqual({ added: 0, removed: 0, moved: 0, urgent: 0 });
  });

  it("leaves nothing pending for a row added then removed while held", () => {
    const shown = live([row("a")]);
    expect(
      holdList({ shown, incoming: [row("a"), row("x")], keyOf }).pending.added,
    ).toBe(1);
    const { entries, pending } = holdList({
      shown,
      incoming: [row("a")],
      keyOf,
    });
    expect(summarize(entries)).toEqual(["a:live"]);
    expect(pending).toEqual({ added: 0, removed: 0, moved: 0, urgent: 0 });
  });

  it("counts as urgent only the pending added and moved rows", () => {
    const { pending } = holdList({
      shown: live([
        row("a", { urgent: true }),
        row("b", { urgent: true }),
        row("c"),
      ]),
      incoming: [
        // a: unchanged, urgent — not pending
        row("a", { urgent: true }),
        // c moved before b: one move, c is not urgent
        row("c"),
        row("b", { urgent: true, group: "other" }),
        row("new-urgent", { urgent: true }),
        row("new-calm"),
      ],
      keyOf,
      placementOf,
      isUrgent,
    });
    // b is both out of order and in another placement: one move.
    expect(pending.added).toBe(2);
    expect(pending.moved).toBe(1);
    expect(pending.urgent).toBe(2);
  });

  it("does not count an urgent removed row", () => {
    const { pending } = holdList({
      shown: live([row("a", { urgent: true }), row("b")]),
      incoming: [row("b")],
      keyOf,
      isUrgent,
    });
    expect(pending).toEqual({ added: 0, removed: 1, moved: 0, urgent: 0 });
  });

  it("keeps a row the last apply added marked added while held", () => {
    const shown = applyList({
      shown: live([row("a")]),
      incoming: [row("a"), row("b")],
      keyOf,
    });
    expect(
      summarize(
        holdList({ shown, incoming: [row("a"), row("b")], keyOf }).entries,
      ),
    ).toEqual(["a:live", "b:added"]);
  });
});
