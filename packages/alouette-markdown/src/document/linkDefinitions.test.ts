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

  it("gives a block those it uses", () => {
    expect(
      definitionsUsedIn("[a][the guide], [a][The Guide]", definitions),
    ).toBe("[The  Guide]: https://a.test");
    expect(definitionsUsedIn("[code] and [1]", definitions)).toBe("");
  });
});
