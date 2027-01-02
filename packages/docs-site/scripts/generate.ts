import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { withCustomConfig } from "react-docgen-typescript";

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
        : part.replaceAll(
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
                // A label naming the file says nothing to a reader.
                label?.endsWith(".md") ? undefined : label,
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
        // Its title does not fit in the sidebar.
        return name === "editor"
          ? { type: "file", name, label: "Editors" }
          : name;
      }),
  ),
);

// --- Props: read from the types of the components the pages document ---

const parser = withCustomConfig(path.join(alouette, "tsconfig.json"), {
  shouldExtractLiteralValuesFromEnum: true,
  shouldRemoveUndefinedFromOptional: true,
  // Declared by alouette: a component extending a react-native one lists
  // hundreds of props otherwise.
  propFilter: (prop) =>
    prop.declarations?.some(
      ({ fileName }) => !fileName.includes("node_modules"),
    ) ?? false,
});

/** The name of a generic type whose arguments TypeScript spelled out. */
function readableType(type: string): string {
  return type.length > 100
    ? type.replace(/<.*>/s, "").replace(" | undefined", "")
    : type;
}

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

for (const component of documentedFiles) {
  write(
    path.join(generated, "props", `${component}.json`),
    JSON.stringify(
      parser
        .parse(path.join(alouette, "src", `${component}.tsx`))
        .map(({ displayName, props }) => ({
          name: displayName,
          props: Object.values(props).map((prop) => ({
            name: prop.name,
            type: readableType(prop.type.raw ?? prop.type.name),
            required: prop.required,
            description: prop.description,
          })),
        })),
    ),
  );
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
