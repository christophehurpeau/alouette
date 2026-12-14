import { describe, expect, it } from "vitest";
import {
  filterListboxSections,
  listboxSectionsOptions,
  toListboxSections,
} from "./selectItems.ts";

const none = { label: "No project", value: "none" };
const checkout = { label: "Checkout redesign", value: "checkout" };
const search = { label: "Search v2", value: "search" };
const auditLog = { label: "Audit log", value: "audit-log" };
const sso = { label: "SSO", value: "sso" };
const inProgress = { label: "In Progress", options: [checkout, search] };
const backlog = { label: "Backlog", options: [auditLog] };

describe("toListboxSections", () => {
  it("keeps a flat list as one untitled section", () => {
    expect(toListboxSections([none, sso])).toEqual([
      { index: 0, group: undefined, options: [none, sso] },
    ]);
  });

  it("splits ungrouped runs around groups, in order", () => {
    expect(toListboxSections([none, inProgress, sso, backlog])).toEqual([
      { index: 0, group: undefined, options: [none] },
      { index: 1, group: inProgress, options: [checkout, search] },
      { index: 2, group: undefined, options: [sso] },
      { index: 3, group: backlog, options: [auditLog] },
    ]);
  });
});

describe("listboxSectionsOptions", () => {
  it("flattens the options of every section", () => {
    expect(
      listboxSectionsOptions(toListboxSections([none, inProgress, backlog])),
    ).toEqual([none, checkout, search, auditLog]);
  });
});

describe("filterListboxSections", () => {
  it("keeps a section while one of its options matches, under its index", () => {
    const sections = toListboxSections([none, inProgress, backlog]);
    expect(
      filterListboxSections(sections, (option) => option.value === "search"),
    ).toEqual([{ index: 1, group: inProgress, options: [search] }]);
  });
});
