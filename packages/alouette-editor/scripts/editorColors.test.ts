/* eslint-disable import-x/no-relative-packages -- as editorColors.ts */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { format } from "oxfmt";
import { getContrastRatio } from "../../alouette/src/config/utils/colorContrast.ts";
import { generateTheme } from "../../alouette/src/theme-generator.ts";
import { editorColorsCss } from "./editorColors.ts";

const file = join(import.meta.dirname, "../src/editor-colors.css");

/** `color` at `share`, over `ground`, as `color-mix` with transparent paints it. */
const wash = (color: string, share: number, ground: string): string => {
  const channel = (hex: string, index: number): number =>
    Number.parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16);
  return `#${[0, 1, 2]
    .map((index) =>
      Math.round(
        channel(color, index) * share + channel(ground, index) * (1 - share),
      )
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
};

it("is what the committed stylesheet holds", async () => {
  const { code } = await format(file, editorColorsCss, { printWidth: 80 });
  expect(readFileSync(file, "utf8")).toBe(code);
});

describe.each([
  { mode: "light", selector: ":where(:root, .light)" },
  { mode: "dark", selector: ":where(.dark)" },
] as const)("on the $mode palette", ({ mode, selector }) => {
  const theme = generateTheme().themeVariables[mode];
  const color = (token: string): string => String(theme[`--color-${token}`]);
  const block = editorColorsCss.split(selector)[1]!.split("}")[0]!;
  const inks = [...block.matchAll(/--editor-([\w-]+): (#\w{6})/g)].map(
    ([, name, hex]) => [name!, hex!] as const,
  );

  // the ground of a field, and that of a read-only editor on the screen
  describe.each(["highlight", "screen"])("over %s", (groundToken) => {
    const ground = color(groundToken);

    it.each(inks.filter(([name]) => name !== "highlight"))(
      "%s %s is readable, on its wash too",
      (name, ink) => {
        const washed = /^(?:alert|diff)-/u.test(name)
          ? wash(ink, 0.12, ground)
          : wash(color("muted"), 0.1, ground);
        expect(getContrastRatio(ink, ground)).toBeGreaterThanOrEqual(4.5);
        expect(getContrastRatio(ink, washed)).toBeGreaterThanOrEqual(4.5);
      },
    );

    it.each(inks.filter(([name]) => name.startsWith("token-")))(
      "%s %s is readable on an added line",
      (_name, ink) => {
        const added = Object.fromEntries(inks)["diff-added"]!;
        expect(
          getContrastRatio(ink, wash(added, 0.08, ground)),
        ).toBeGreaterThanOrEqual(4.5);
      },
    );
  });
});
