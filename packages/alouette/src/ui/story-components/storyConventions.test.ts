import { globSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const packagesDir = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../../../..",
);

function readStoryExports(source: string): Map<string, string> {
  const storyExports = new Map<string, string>();
  const exportPattern = /^export const (\w+)\b[^\n]*= \{\n([\s\S]*?)^\};$/gm;
  for (const [, exportName, body] of source.matchAll(exportPattern)) {
    storyExports.set(exportName!, body!);
  }
  return storyExports;
}

// Chromatic snapshots the Variants story, which already renders what the
// Preview and the tests show; the Preview only serves the docs page and the
// controls, and a test is only played.
describe.each(
  globSync(
    "{alouette,alouette-dnd,alouette-editor,alouette-file-tree,alouette-files,alouette-markdown}/src/**/*.stories.tsx",
    {
      cwd: packagesDir,
    },
  ).toSorted(),
)("%s", (path) => {
  const storyExports = readStoryExports(
    readFileSync(resolve(packagesDir, path), "utf8"),
  );
  const previews = [...storyExports].filter(([exportName]) =>
    exportName.includes("Preview"),
  );

  const tests = [...storyExports].filter(([exportName]) =>
    exportName.includes("Tests"),
  );

  it.runIf(previews.length > 0)("has a Variants story", () => {
    expect(
      [...storyExports.keys()].some((exportName) =>
        exportName.includes("Variants"),
      ),
    ).toBe(true);
  });

  it.each([...previews, ...tests])(
    "%s skips the Chromatic snapshot",
    (_, body) => {
      expect(body).toContain("chromatic: { disableSnapshot: true }");
    },
  );
});
