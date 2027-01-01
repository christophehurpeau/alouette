import { describe, expect, it } from "vitest";
import {
  collectLinkDefinitions,
  definitionsUsedIn,
} from "./linkDefinitions.ts";

describe("linkDefinitions", () => {
  const definitions = collectLinkDefinitions(
    "[The  Guide]: https://a.test\n[other]: https://b.test\n[other]: https://c.test\n[^1]: a note\n\n```\n[code]: https://d.test\n```",
  );

  it("keeps the first of a label, and none of a code block", () => {
    expect([...definitions]).toEqual([
      ["the guide", "[The  Guide]: https://a.test"],
      ["other", "[other]: https://b.test"],
    ]);
  });

  it("leaves a text which looks like one where it is", () => {
    expect(
      collectLinkDefinitions(
        "[WARN]: the disk is full\n[a]: not an address\n[a]: https://a.test",
      ),
    ).toEqual(new Map([["a", "[a]: https://a.test"]]));
  });

  it("gives a block those it uses", () => {
    expect(
      definitionsUsedIn("[a][the guide], [a][The Guide]", definitions),
    ).toBe("[The  Guide]: https://a.test");
    expect(definitionsUsedIn("[code] and [1]", definitions)).toBe("");
  });
});
