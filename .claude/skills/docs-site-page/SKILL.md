---
name: docs-site-page
description: How to write a component page of the documentation site (packages/docs-site/website/components). Use when a component is added, renamed or changes its usage, or when the docs-site build says an export is on no page.
---

The reader is a developer choosing and using a component. The guides of the site are the skills of `packages/alouette/skills`: the rules are there, a page links to them and does not repeat them.

## Files

For a component `Xxx` of `packages/alouette/src/ui/<category>/Xxx.tsx`:

- `packages/docs-site/website/components/<category>/xxx.mdx`, and its name in the `_meta.json` of the directory, in alphabetical order.
- `packages/docs-site/src/examples/<category>/XxxExample.tsx`: the example, a component run in the page and type-checked.

Components used only together share one page: `Tabs` and `Tab`, `Menu` and `MenuItem`. Every exported component is named by a page, which the build checks (`scripts/checkPages.ts`).

## The page

[button.mdx](../../../packages/docs-site/website/components/actions/button.mdx) is the model. In this order:

1. `title`, and `description`: one sentence, what it does, under 150 characters. It is what a search engine shows.
2. What it is for, in one or two sentences, then the component to use instead when it is the wrong one, with a link.
3. The example, over its source: a block `tsx file="…"`, empty. The shortest real use, with its imports. State in the example only if the component needs it. `<Example bare>` for what never stands in a card: a surface, a pressable row, a `lowered` block.
4. One `##` section per thing the reader must know and the props table does not say: a variant to choose, a rule, a trap. None is fine.
5. A `StoryExample`, when a story of the component shows its variants at a glance. Not a story of tests, nor one which fills the viewport or opens a dialog by itself.
6. `## Props`: a `PropsTable` per component of the page. With several, a `###` heading for each.

## Writing

Straight to the point: what to use, when, then the code. No introduction, no selling, no adjective, no history, no reason the reader does not act on. No em dash. Short sentences. A section which repeats the props table, the description or a guide is removed.

Say what the source, its JSDoc, its stories or its skill say, never what a name suggests. The example follows the guidelines of `alouette-styling`, `alouette-layout` and `alouette-actions`.

## Check

`pnpm --filter docs-site build`, then `pnpm --filter docs-site tsc`. Look at the page in light, in dark and at 390px.
