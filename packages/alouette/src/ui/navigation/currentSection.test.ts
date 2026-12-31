import { describe, expect, it } from "vitest";
import { type SectionPosition, getCurrentSection } from "./currentSection.ts";

const long: SectionPosition[] = [
  { id: "intro", top: 100 },
  { id: "install", top: 1000 },
  { id: "usage", top: 2000 },
];

describe("getCurrentSection", () => {
  it("has none without a section", () => {
    expect(
      getCurrentSection([], {
        scrollTop: 0,
        maxScrollTop: 1000,
        scrollOffset: 0,
      }),
    ).toBeUndefined();
  });

  it.each([
    { scrollTop: 0, current: "intro" },
    { scrollTop: 50, current: "intro" },
    { scrollTop: 998, current: "intro" },
    { scrollTop: 999.5, current: "install" },
    { scrollTop: 1000, current: "install" },
    { scrollTop: 1900, current: "install" },
    { scrollTop: 2000, current: "usage" },
    { scrollTop: 2600, current: "usage" },
  ])("is $current at $scrollTop", ({ scrollTop, current }) => {
    expect(
      getCurrentSection(long, {
        scrollTop,
        maxScrollTop: 2600,
        scrollOffset: 0,
      }),
    ).toBe(current);
  });

  it("changes under a sticky header, not behind it", () => {
    const scroll = { maxScrollTop: 2600, scrollOffset: 64 };
    expect(getCurrentSection(long, { ...scroll, scrollTop: 930 })).toBe(
      "intro",
    );
    expect(getCurrentSection(long, { ...scroll, scrollTop: 936 })).toBe(
      "install",
    );
  });

  it("does not depend on the order of the items", () => {
    expect(
      getCurrentSection(long.toReversed(), {
        scrollTop: 1200,
        maxScrollTop: 2600,
        scrollOffset: 0,
      }),
    ).toBe("install");
  });

  // An 800px viewport over 2400px of content: the last two headings cannot
  // reach the top.
  it.each([
    { scrollTop: 1000, current: "install" },
    { scrollTop: 1299, current: "install" },
    { scrollTop: 1400, current: "faq" },
    { scrollTop: 1598, current: "faq" },
    { scrollTop: 1600, current: "license" },
  ])(
    "gives each short last section its turn: $current at $scrollTop",
    ({ scrollTop, current }) => {
      expect(
        getCurrentSection(
          [
            { id: "intro", top: 0 },
            { id: "install", top: 1000 },
            { id: "faq", top: 1700 },
            { id: "license", top: 2200 },
          ],
          { scrollTop, maxScrollTop: 1600, scrollOffset: 0 },
        ),
      ).toBe(current);
    },
  );

  it("gives them their turn after a heading that only just reaches the top", () => {
    const sections = [
      { id: "intro", top: 0 },
      { id: "install", top: 1000 },
      { id: "faq", top: 1700 },
      { id: "license", top: 2200 },
    ];
    const seen = new Set<string | undefined>();
    for (let scrollTop = 0; scrollTop <= 1000; scrollTop += 10) {
      seen.add(
        getCurrentSection(sections, {
          scrollTop,
          maxScrollTop: 1000,
          scrollOffset: 0,
        }),
      );
    }
    expect([...seen]).toEqual(["intro", "install", "faq", "license"]);
  });

  it.each([
    { scrollTop: 0, current: "a" },
    { scrollTop: 140, current: "a" },
    { scrollTop: 150, current: "b" },
    { scrollTop: 300, current: "c" },
  ])(
    "shares the whole scroll when no heading reaches the top: $current at $scrollTop",
    ({ scrollTop, current }) => {
      expect(
        getCurrentSection(
          [
            { id: "a", top: 900 },
            { id: "b", top: 950 },
            { id: "c", top: 1000 },
          ],
          { scrollTop, maxScrollTop: 300, scrollOffset: 0 },
        ),
      ).toBe(current);
    },
  );

  it("is the first section when the content fits", () => {
    expect(
      getCurrentSection(long, {
        scrollTop: 0,
        maxScrollTop: 0,
        scrollOffset: 0,
      }),
    ).toBe("intro");
  });

  it("is the first section past the start, on an elastic scroll", () => {
    expect(
      getCurrentSection(long, {
        scrollTop: -40,
        maxScrollTop: 2600,
        scrollOffset: 0,
      }),
    ).toBe("intro");
  });
});
