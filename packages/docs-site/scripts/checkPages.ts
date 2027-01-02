/**
 * Fails when a page has no title or description Rspress can read, and when something the packages export is on no page: a component needs a
 * page of `website/components/`, a hook, a function or a constant is at least
 * named by a page or a guide. The types are left to the props tables.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
const packages = path.join(root, "..");
const website = path.join(root, "website");

const entries = [
  "alouette/src/index.ts",
  "alouette/src/theme-generator.ts",
  "alouette-dnd/src/reorderable-list.ts",
  "alouette-editor/src/index.ts",
  "alouette-file-tree/src/index.ts",
  "alouette-files/src/file-input.ts",
  "alouette-files/src/image-picker.ts",
  "alouette-markdown/src/index.ts",
];

// What the Storybook of this repository is written with.
const storybookTools = new Set([
  "AlouetteDecorator",
  "Story",
  "StoryContainer",
  "StoryDecorator",
  "StoryGrid",
  "StoryTitle",
]);

interface ExportedValue {
  name: string;
  isComponent: boolean;
  file: string;
}

/** The values, not the types, an entry re-exports. */
function readExports(entry: string): ExportedValue[] {
  const source = readFileSync(path.join(packages, entry), "utf8");
  return [...source.matchAll(/^export \{([^}]*)\} from "([^"]+)";/gm)].flatMap(
    ([, names = "", from = ""]) => {
      const file = path.join(packages, path.dirname(entry), from);
      return names
        .split(",")
        .map((name) => name.trim().split(" as ").at(-1) ?? "")
        .filter((name) => name !== "" && !name.startsWith("type "))
        .map((name) => ({
          name,
          file: path.relative(packages, file),
          isComponent: /^[A-Z]/.test(name) && existsSync(`${file}.tsx`),
        }));
    },
  );
}

function readWords(files: readonly string[]): Set<string> {
  return new Set(
    files.flatMap(
      (file) =>
        readFileSync(path.join(website, file), "utf8").match(/[\w$]+/g) ?? [],
    ),
  );
}

const pages = readdirSync(website, { recursive: true, encoding: "utf8" })
  .filter((file) => /\.mdx?$/.test(file))
  // A migration names what changed: it documents nothing.
  .filter((file) => !/migration/.test(file));

/** Rspress prints a frontmatter it cannot read at the top of the page. */
function frontmatterProblem(file: string): string | undefined {
  const source = readFileSync(path.join(website, file), "utf8");
  const frontmatter = /^---\n([\s\S]+?)\n---\n/.exec(source)?.[1];
  for (const key of ["title", "description"]) {
    const value = frontmatter
      ?.split("\n")
      .find((line) => line.startsWith(`${key}: `))
      ?.slice(key.length + 2);
    if (!value) return `no ${key}`;
    if (!value.startsWith('"') && /: | #/.test(value)) {
      return `quote the ${key}: it holds a colon or a hash`;
    }
  }
  return undefined;
}

const problems = pages.flatMap((file) => {
  const problem = frontmatterProblem(file);
  return problem === undefined ? [] : [`- ${file}: ${problem}`];
});
if (problems.length > 0) {
  throw new Error(["Unreadable frontmatter:", ...problems].join("\n"));
}

interface ComponentPage {
  title: string;
  source: string;
}

const componentPages: ComponentPage[] = pages
  .filter((file) => file.startsWith("components"))
  .map((file) => {
    const source = readFileSync(path.join(website, file), "utf8");
    return { title: /^title: "?(.+?)"?$/m.exec(source)?.[1] ?? "", source };
  });

/**
 * Whether a page is about the component, rather than names it in passing: it
 * has its title, a heading or a props table, or is the page of the component
 * it is made for (`Toolbar` for `ToolbarSeparator`).
 */
function hasPage(component: string): boolean {
  const word = new RegExp(String.raw`\b${component}\b`);
  return componentPages.some(
    ({ title, source }) =>
      title === component ||
      source.includes(`name="${component}"`) ||
      source
        .split("\n")
        .some((line) => /^#{1,4} /.test(line) && word.test(line)) ||
      (title !== "" && component.includes(title) && word.test(source)),
  );
}

const words = readWords(pages);

const missing = entries
  .flatMap((entry) => readExports(entry))
  .filter(({ name }) => !storybookTools.has(name))
  .filter(
    ({ name, isComponent }) => !(isComponent ? hasPage(name) : words.has(name)),
  );

if (missing.length > 0) {
  throw new Error(
    [
      `${missing.length} exports are on no page:`,
      ...missing.map(
        ({ name, isComponent, file }) =>
          `- ${name} (${file}): ${isComponent ? "needs a page in website/components/" : "named by no page nor guide"}`,
      ),
    ].join("\n"),
  );
}
console.log("Every exported component, hook and function is documented");
