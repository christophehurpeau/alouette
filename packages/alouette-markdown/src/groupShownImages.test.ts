import { describe, expect, it } from "vitest";
import type { MarkdownInline } from "./document/nodes.ts";
import { groupShownImages } from "./groupShownImages.ts";

const image = (src: string): MarkdownInline => ({
  type: "image",
  src,
  alt: src,
});
const text = (value: string): MarkdownInline => ({ type: "text", text: value });
const link = (...children: MarkdownInline[]): MarkdownInline => ({
  type: "link",
  href: "https://a.test",
  children,
});

describe("groupShownImages", () => {
  it("leaves a paragraph in one piece when no image is shown", () => {
    const nodes = [text("a "), image("b.png"), text(" c")];
    expect(groupShownImages(nodes, undefined)).toEqual([
      { type: "text", nodes },
    ]);
    expect(groupShownImages(nodes, () => null)).toEqual([
      { type: "text", nodes },
    ]);
  });

  it("puts together the images which follow each other, in a link or not", () => {
    const parts = groupShownImages(
      [
        text("before "),
        image("a.png"),
        text("\n"),
        link(image("b.png")),
        text(" "),
        link(image("c.png"), text("and text")),
        image("d.png"),
        text(" after"),
      ],
      (src) => `https://img.test/${src}`,
    );
    expect(parts).toMatchObject([
      { type: "text", nodes: [{ text: "before" }] },
      {
        type: "images",
        images: [
          { url: "https://img.test/a.png", href: null },
          { url: "https://img.test/b.png", href: "https://a.test" },
        ],
      },
      { type: "text", nodes: [{ type: "link" }] },
      { type: "images" },
      { type: "text", nodes: [{ text: "after" }] },
    ]);
  });
});
