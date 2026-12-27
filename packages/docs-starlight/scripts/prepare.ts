import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { fileURLToPath } from "node:url";

const skillsDir = fileURLToPath(
  new URL("../../alouette/skills/", import.meta.url),
);
const guidesDir = fileURLToPath(
  new URL("../src/content/docs/guides/", import.meta.url),
);
const storybookBuild = fileURLToPath(
  new URL("../../storybook-native-app/storybook-static/", import.meta.url),
);
const storybookDir = fileURLToPath(
  new URL("../public/storybook/", import.meta.url),
);
const skillsUrl =
  "https://github.com/christophehurpeau/alouette/blob/main/packages/alouette/skills";

// One guide per skill shipped to AI agents: the skill's text is the page, its
// frontmatter becomes Starlight's.
rmSync(guidesDir, { recursive: true, force: true });
mkdirSync(guidesDir, { recursive: true });

for (const skill of readdirSync(skillsDir)) {
  const source = readFileSync(`${skillsDir}${skill}/SKILL.md`, "utf8");
  const [, frontmatter = "", body = ""] =
    /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source) ?? [];
  const description = (
    /^description: >\n((?: {2}.*\n?)+)/m.exec(frontmatter)?.[1] ?? ""
  )
    .replaceAll(/\s+/g, " ")
    .trim();
  const title = /^# (?:alouette — )?(.*)$/m.exec(body)?.[1] ?? skill;

  writeFileSync(
    `${guidesDir}${skill.replace("alouette-", "")}.md`,
    [
      "---",
      `title: ${JSON.stringify(title)}`,
      `description: ${JSON.stringify(description)}`,
      "---",
      body
        .replace(/^# .*\n/m, "")
        // A skill's references have no page yet: link their source.
        .replaceAll(
          /\]\((references\/[^)]+)\)/g,
          `](${skillsUrl}/${skill}/$1)`,
        ),
    ].join("\n"),
  );
}

// The stories are embedded from the Storybook build, served under /storybook.
// Without one, set STORYBOOK_URL to a running Storybook.
rmSync(storybookDir, { recursive: true, force: true });
if (existsSync(storybookBuild)) {
  cpSync(storybookBuild, storybookDir, { recursive: true });
} else {
  console.warn(
    "No Storybook build: run `pnpm --filter storybook-native-app build-storybook`, or set STORYBOOK_URL.",
  );
}
