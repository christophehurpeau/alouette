import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { type FileParser, withCustomConfig } from "react-docgen-typescript";
// eslint-disable-next-line import-x/no-relative-packages -- run by Node from the sources
import { generateTheme } from "../../alouette/src/theme-generator.ts";

// react-native-web names its classes otherwise in development.
process.env.NODE_ENV = "production";

const root = path.join(import.meta.dirname, "..");
const alouette = path.join(root, "../alouette");
const skillsDirectory = path.join(alouette, "skills");
const website = path.join(root, "website");
const guides = path.join(website, "guides");
const generated = path.join(root, "generated");

function write(file: string, content: string): void {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, content);
}

rmSync(guides, { recursive: true, force: true });
rmSync(path.join(website, "details"), { recursive: true, force: true });
rmSync(generated, { recursive: true, force: true });

// --- Guides: the skills shipped to AI agents, one source for both readers ---

/** The page of a markdown file of the skills, relative to `website/`. */
function pageOf(skill: string, file: string): string {
  if (file === "SKILL.md") {
    if (skill === "alouette-setup") return "installation.md";
    return `guides/${skill.replace("alouette-", "")}.md`;
  }
  // Not under `guides/<skill>/`: a host would serve that directory at the
  // address of the guide.
  return `details/${skill.replace("alouette-", "")}-${path.basename(file)}`;
}

interface SkillFile {
  skill: string;
  /** Relative to the skill: `SKILL.md`, `references/tokens.md`. */
  file: string;
}

const skillFiles: SkillFile[] = readdirSync(skillsDirectory).flatMap((skill) =>
  readdirSync(path.join(skillsDirectory, skill), {
    recursive: true,
    encoding: "utf8",
  })
    .filter((file) => file.endsWith(".md"))
    .map((file) => ({ skill, file })),
);

const titles = new Map<string, string>();

function readSkillFile({ skill, file }: SkillFile): {
  description: string;
  title: string;
  body: string;
} {
  const source = readFileSync(path.join(skillsDirectory, skill, file), "utf8");
  const frontmatter = /^---\n([\s\S]*?)\n---\n/.exec(source);
  const body = frontmatter ? source.slice(frontmatter[0].length) : source;
  const description = (
    /^description: >\n((?: {2}.*(?:\n|$))+)/m.exec(
      frontmatter?.[1] ?? "",
    )?.[1] ?? ""
  )
    .replaceAll(/\s+/g, " ")
    // The end is addressed to the agent: when to load the skill.
    .replace(/ Load (?:when|for) .*$/, "")
    .trim();
  const heading = /^# (.*)$/m.exec(body)?.[1];
  if (heading === undefined) throw new Error(`No title in ${skill}/${file}`);
  const name = heading.replace(/^alouette(?: \+ [\w-]+)?(?: —|:)? */, "");
  if (skill === "alouette-setup") {
    return { description, title: "Installation", body };
  }
  if (skill === "alouette-migration" && file !== "SKILL.md") {
    const version = path.basename(file, ".md");
    return {
      description: `What changes in alouette ${version}, with the code before and after.`,
      title: `Migrate to ${version}`,
      body,
    };
  }
  const title =
    name === ""
      ? "Icons"
      : `${name.charAt(0).toUpperCase()}${name.slice(1)}`.replace(" — ", ": ");
  return {
    // A reference has none of its own: its title says what it covers.
    description: description === "" ? `${title}.` : description,
    title,
    body,
  };
}

for (const skillFile of skillFiles) {
  titles.set(
    pageOf(skillFile.skill, skillFile.file),
    readSkillFile(skillFile).title,
  );
}

/** Replaces the links and the mentions of other skill files by links to pages. */
function linkPages({ skill, file }: SkillFile, body: string): string {
  const page = pageOf(skill, file);
  // A skill named alone (`alouette-theming`), unless a package has its name.
  const isOtherSkill = (name: string): boolean =>
    titles.has(pageOf(name, "SKILL.md")) &&
    !existsSync(path.join(root, "..", name));

  function linkTo(target: string, hash: string, label?: string): string {
    // `alouette-x/SKILL.md` from the skills directory, or relative to the file.
    const absolute = target.startsWith("alouette-")
      ? path.join(skillsDirectory, target)
      : path.resolve(skillsDirectory, skill, path.dirname(file), target);
    const [targetSkill = "", ...rest] = path
      .relative(skillsDirectory, absolute)
      .split(path.sep);
    const targetPage = pageOf(targetSkill, rest.join("/"));
    const title = titles.get(targetPage);
    if (title === undefined) {
      throw new Error(
        `${skill}/${file} refers to ${target}, which has no page`,
      );
    }
    const href = path.relative(path.dirname(page), targetPage);
    return `[${label ?? title}](${href.startsWith(".") ? href : `./${href}`}${hash})`;
  }

  return body
    .split(/(^ *```[\s\S]+?^ *```$)/m)
    .map((part, index) =>
      // The odd parts are the code blocks.
      index % 2 === 1
        ? part
        : part
            .replaceAll(
              /(?<![\w/[`-])(`?)(alouette-[a-z-]+[a-z])\1(?![\w/`-])/g,
              (match, _quote, name: string) =>
                isOtherSkill(name) ? `${name}/SKILL.md` : match,
            )
            .replaceAll(
              /\[([^\]]*)\]\((?!https?:)([^)#\s]+\.md)(#[^)]*)?\)|`?((?:alouette-[a-z-]+|references)\/[\w/-]+\.md)`?/g,
              (
                _match,
                label: string | undefined,
                target: string | undefined,
                hash: string | undefined,
                mention: string | undefined,
              ) =>
                linkTo(
                  target ?? mention ?? "",
                  hash ?? "",
                  // A label naming the skill or the file says nothing to a reader.
                  label === undefined || /^alouette-|\.md$/.test(label)
                    ? undefined
                    : label,
                ),
            ),
    )
    .join("");
}

for (const skillFile of skillFiles) {
  const { skill, file } = skillFile;
  const { title, description, body } = readSkillFile(skillFile);
  // A skill names the ones to load first over its title.
  const heading = body.search(/^# /m);
  const prerequisites = body
    .slice(0, heading)
    .trim()
    .replace(/^This skill/, "This guide")
    .replaceAll(/\balouette-[a-z-]+\b/g, (name) => `${name}/SKILL.md`);
  const text = linkPages(
    skillFile,
    body
      .slice(heading)
      .replace(
        /^# .*$/m,
        `# ${title}${prerequisites && `\n\n${prerequisites}`}`,
      )
      // The severity of a mistake is a hint for agents.
      .replaceAll(/^### (?:CRITICAL|HIGH|MEDIUM|LOW) /gm, "### "),
  );

  write(
    path.join(website, pageOf(skill, file)),
    [
      "---",
      `title: ${JSON.stringify(title)}`,
      `description: ${JSON.stringify(description)}`,
      "---",
      text,
    ].join("\n"),
  );
}

/** For a title which does not fit in the sidebar. */
const shortLabels: Partial<Record<string, string>> = {
  editor: "Editors",
  theming: "Theming",
};

// Only the guides are in the navigation: a reference is opened from its guide.
write(
  path.join(guides, "_meta.json"),
  JSON.stringify(
    skillFiles
      .filter(
        ({ skill, file }) => file === "SKILL.md" && skill !== "alouette-setup",
      )
      .map(({ skill, file }) => {
        const name = path.basename(pageOf(skill, file), ".md");
        const label = shortLabels[name];
        return label === undefined ? name : { type: "file", name, label };
      }),
  ),
);

// --- Props: read from the types of the components the pages document ---

/** The end of the `<…>` opened at `start`: the `>` of an arrow closes none. */
function closingIndex(type: string, start: number): number {
  let depth = 0;
  for (let index = start; index < type.length; index++) {
    if (type[index] === "<") depth++;
    else if (type[index] === ">" && type[index - 1] !== "=") {
      depth--;
      if (depth === 0) return index;
    }
  }
  return -1;
}

/** A type without the long arguments TypeScript spells out for an alias. */
function withoutLongArguments(type: string): string {
  const start = type.indexOf("<");
  const end = start === -1 ? -1 : closingIndex(type, start);
  if (end === -1) return type;
  const before = type.slice(0, start);
  const argument = type.slice(start, end + 1);
  const after = withoutLongArguments(type.slice(end + 1));
  if (argument.length <= 60) return `${before}${argument}${after}`;
  return argument.includes("touchHistory") && before.endsWith("Readonly")
    ? `${before.replace(/\w+$/, "")}GestureResponderEvent${after}`
    : // `Readonly` alone would say nothing.
      `${before}${/(?:Partial|Readonly|Record)$/.test(before) ? "<…>" : ""}${after}`;
}

interface PropType {
  name: string;
  raw?: string;
  value?: unknown;
}

function readableType({ name, raw, value }: PropType): string {
  const type = raw ?? name;
  // The values of an alias (`BadgeSize`), when they are few enough to read.
  const values =
    name === "enum" && Array.isArray(value)
      ? (value as { value: string }[]).map((item) => item.value)
      : [];
  if (
    /^\w+$/.test(type) &&
    values.length > 1 &&
    values.length <= 7 &&
    values.every((item) => item.startsWith('"'))
  ) {
    return values.join(" | ");
  }
  return withoutLongArguments(type)
    .replace(/ \| undefined$/, "")
    // An optional function: its union with undefined took parentheses.
    .replace(/^\((\(.*\) => .*)\)$/s, "$1");
}

const packages = path.join(root, "..");
/** Those a component of react-native is not used without. */
const essentialNativeProps = new Set([
  "aria-label",
  "className",
  "defaultValue",
  "disabled",
  "onChangeText",
  "onPress",
  "placeholder",
  "value",
]);

function createParser(packageName: string): FileParser {
  return withCustomConfig(path.join(packages, packageName, "tsconfig.json"), {
    shouldExtractLiteralValuesFromEnum: true,
    shouldRemoveUndefinedFromOptional: true,
    shouldIncludePropTagMap: true,
    skipChildrenPropWithoutDoc: false,
    // Declared by alouette: a component extending a react-native one lists
    // hundreds of props otherwise. The variants of a `tv()` are declared
    // nowhere.
    propFilter: (prop) =>
      // `forceStyle` is for a Storybook.
      prop.name !== "forceStyle" &&
      !("internal" in (prop.tags ?? {})) &&
      (essentialNativeProps.has(prop.name) ||
        (prop.declarations?.some(
          ({ fileName }) => !fileName.includes("node_modules"),
        ) ??
          true)),
  });
}

// `generated/props/<package>/<file>.json` is asked by importing it.
const documentedFiles = new Set(
  readdirSync(website, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".mdx"))
    .flatMap((file) => [
      ...readFileSync(path.join(website, file), "utf8").matchAll(
        /generated\/props\/([\w/-]+)\.json/g,
      ),
    ])
    .map(([, component = ""]) => component),
);

// One call per package: the parser builds a TypeScript program for each.
const documentedPackages = Map.groupBy(
  documentedFiles,
  (documentedFile) => documentedFile.split("/", 1)[0] ?? "",
);
for (const [packageName, packageFiles] of documentedPackages) {
  const source = path.join(packages, packageName, "src");
  const components = createParser(packageName).parse(
    packageFiles.map((file) =>
      path.join(source, `${file.slice(packageName.length + 1)}.tsx`),
    ),
  );
  const componentsByFile = Map.groupBy(components, ({ filePath }) =>
    path.relative(source, path.resolve(root, "../..", filePath)),
  );
  for (const file of packageFiles) {
    const name = `${file.slice(packageName.length + 1)}.tsx`;
    const fileComponents = componentsByFile.get(name);
    if (!fileComponents) throw new Error(`No component read in ${file}`);
    write(
      path.join(generated, "props", `${file}.json`),
      JSON.stringify(
        fileComponents.map(({ displayName, props }) => ({
          name: displayName,
          props: Object.values(props).map((prop) => ({
            name: prop.name,
            type: readableType(prop.type),
            required: prop.required,
            description: prop.description
              .replaceAll(/\{@link (\S+?)\}/g, "`$1`")
              // What react-native says of every `aria-*`.
              .replace(/^Alias for accessibility[\s\S]*$/, ""),
          })),
        })),
      ),
    );
  }
}

// --- The base styles of react-native-web, for the prerendered pages ---

// In a browser it inserts them itself, before every other style: the utilities
// are unlayered and win by order alone.
const { StyleSheet } = createRequire(import.meta.url)("react-native-web") as {
  StyleSheet: { getSheet: () => { textContent: string } };
};
write(
  path.join(generated, "react-native-web.css"),
  StyleSheet.getSheet().textContent,
);

// --- The palette of the root, when the reader chose a color mode ---

const { themeVariables } = generateTheme();

// The root follows the `system` scope of the provider, and holds what Rspress
// draws out of the page (the search panel): it takes the chosen mode instead.
write(
  path.join(generated, "chosen-color-mode.css"),
  (["light", "dark"] as const)
    .map((mode) =>
      [
        `:root:has(.system > .${mode}) {`,
        ...Object.entries(themeVariables[mode]).map(
          ([name, value]) => `  ${name}: ${value};`,
        ),
        "}",
      ].join("\n"),
    )
    .join("\n\n"),
);
