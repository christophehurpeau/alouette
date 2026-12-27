import { describe, expect, it } from "vitest";
import { Fragment, type ReactNode, createElement } from "react";
import { listboxSectionsOptions } from "../inputs/selectItems.ts";
import {
  CommandPaletteItem,
  type CommandPaletteItemProps,
} from "./CommandPaletteItem.tsx";
import { CommandPaletteSection } from "./CommandPaletteSection.tsx";
import {
  filterCommandPaletteSections,
  toCommandPaletteSections,
} from "./commandPaletteOptions.ts";

function item(
  label: string,
  props: Partial<CommandPaletteItemProps> = {},
): ReactNode {
  return createElement(CommandPaletteItem, {
    key: label,
    label,
    onSelect: () => {},
    ...props,
  });
}

function section(title: string, ...children: ReactNode[]): ReactNode {
  return createElement(CommandPaletteSection, { key: title, title }, children);
}

function summary(
  sections: ReturnType<typeof toCommandPaletteSections>,
): [title: string | undefined, labels: string[]][] {
  return sections.map(({ group, options }) => [
    group?.label,
    options.map((option) => option.label),
  ]);
}

describe("toCommandPaletteSections", () => {
  it("keeps sections and loose items in order, through fragments", () => {
    const sections = toCommandPaletteSections([
      item("Search"),
      section("Go to", item("Home"), false, item("Settings")),
      createElement(Fragment, { key: "more" }, [
        section("Create", item("New project")),
        null,
      ]),
    ]);
    expect(summary(sections)).toEqual([
      [undefined, ["Search"]],
      ["Go to", ["Home", "Settings"]],
      ["Create", ["New project"]],
    ]);
  });

  it("gives each item its own value, the same label or key included", () => {
    const options = listboxSectionsOptions(
      toCommandPaletteSections([
        section("Projects", item("alouette")),
        section("Repositories", item("alouette")),
        createElement(Fragment, { key: "more" }, [item("alouette")]),
      ]),
    );
    expect(new Set(options.map((option) => option.value)).size).toBe(3);
  });

  it("keeps the value of an item when another one is inserted before it", () => {
    const valueOf = (children: ReactNode): string | undefined =>
      listboxSectionsOptions(toCommandPaletteSections(children)).find(
        (option) => option.label === "Settings",
      )?.value;
    expect(valueOf([item("Home"), item("Settings")])).toBe(
      valueOf([item("Settings")]),
    );
  });

  it("refuses what it cannot read", () => {
    const Commands = (): ReactNode => item("Home");
    expect(() => toCommandPaletteSections(createElement(Commands))).toThrow(
      "without rendering them",
    );
    expect(() =>
      toCommandPaletteSections(section("A", section("B", item("Home")))),
    ).toThrow("nor a section inside a section");
    expect(() => toCommandPaletteSections("Home")).toThrow("not text");
  });
});

describe("filterCommandPaletteSections", () => {
  const filter = (
    toFilter: ReturnType<typeof toCommandPaletteSections>,
    query: string,
  ): ReturnType<typeof toCommandPaletteSections> =>
    filterCommandPaletteSections(toFilter, query, (option, text) =>
      option.label.includes(text),
    );
  const sections = toCommandPaletteSections([
    section(
      "Go to",
      item("Home"),
      item("Settings", { keywords: ["preferences", "account"] }),
    ),
    section("Create", item("New project")),
    section("Recent"),
  ]);

  it("matches the label or a keyword", () => {
    expect(summary(filter(sections, "pref"))).toEqual([
      ["Go to", ["Settings"]],
    ]);
    expect(summary(filter(sections, "proj"))).toEqual([
      ["Create", ["New project"]],
    ]);
  });

  it("never matches a section's title", () => {
    expect(filter(sections, "Create")).toEqual([]);
  });

  it("drops only the empty sections for an empty query", () => {
    expect(summary(filter(sections, ""))).toEqual([
      ["Go to", ["Home", "Settings"]],
      ["Create", ["New project"]],
    ]);
  });
});
