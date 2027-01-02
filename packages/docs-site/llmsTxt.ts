import type { LlmsTxtContext, LlmsTxtPage } from "@rspress/shared";

interface LlmsTxtPart {
  title: string;
  routes: RegExp;
}

// In the order an agent needs them: the steps of the installation first.
const parts: LlmsTxtPart[] = [
  { title: "Start", routes: /^\/installation$/ },
  { title: "Guides", routes: /^\/guides\// },
  { title: "Components", routes: /^\/components\// },
  { title: "Details of the guides", routes: /^\/details\// },
];

function renderPage({ title, link, description }: LlmsTxtPage): string {
  return `- [${title}](${link})${description ? `: ${description}` : ""}`;
}

/** `llms.txt`, the index of the site for the agents (https://llmstxt.org). */
export function renderLlmsTxt({
  title,
  description,
  sections,
}: LlmsTxtContext): string {
  const pages = sections.flatMap((section) => section.pages);
  return [
    `# ${title ?? ""}`,
    `> ${description ?? ""}`,
    ...parts.flatMap(({ title: partTitle, routes }) => [
      `## ${partTitle}`,
      pages
        .filter(({ routePath }) => routes.test(routePath))
        .map((page) => renderPage(page))
        .join("\n"),
    ]),
    "",
  ].join("\n\n");
}
