import { ExternalLinkText, View } from "alouette";
import type { ComponentType, ReactNode } from "react";
import { DemoArea } from "./DemoArea.tsx";

// The Storybook of main, published by Chromatic.
const storybookUrl = "https://main--679f9e8df3edc5f07975b64a.chromatic.com";

/** The id Storybook derives from a meta's `title` and a story's export name. */
function storyId(title: string, name: string): string {
  const kebabTitle = title.toLowerCase().replaceAll(/[^\da-z]+/g, "-");
  const kebabName = name.replaceAll(/([\da-z])([A-Z])/g, "$1-$2").toLowerCase();
  return `${kebabTitle}--${kebabName}`;
}

type StoryArgs = Record<string, unknown>;

interface StoryAnnotations {
  title?: string;
  component?: ComponentType<StoryArgs>;
  args?: StoryArgs;
  // A story reads its context for Storybook's toolbar globals only, which the
  // site has no counterpart for.
  render?: (args: never, context: never) => ReactNode;
}

interface StoryRenderProps {
  meta: StoryAnnotations;
  story: StoryAnnotations;
}

// A component of its own: a story's `render` may call hooks.
function StoryRender({ meta, story }: StoryRenderProps): ReactNode {
  const args = { ...meta.args, ...story.args };
  const render = story.render ?? meta.render;
  if (render) return render(args as never, {} as never);
  if (!meta.component) throw new Error("A story needs a render or a component");
  return <meta.component {...args} />;
}

export interface StoryExampleProps {
  /** A stories module: `import * as ButtonStories from "…/Button.stories"`. */
  stories: Record<string, unknown>;
  /** The story's export name. */
  name: string;
}

/**
 * A story of the library rendered in the page, in the theme of the page: the
 * stories stay the one set of examples, tested by their `play`. They are an
 * `args` and a `render`, which takes no Storybook runtime.
 */
export function StoryExample({ stories, name }: StoryExampleProps): ReactNode {
  const meta = stories.default as StoryAnnotations | undefined;
  const story = stories[name] as StoryAnnotations | undefined;
  if (!story || meta?.title === undefined) {
    throw new Error(`No story named "${name}"`);
  }
  const url = `${storybookUrl}/?path=/story/${storyId(meta.title, name)}`;

  if (import.meta.env.SSG_MD) return <a href={url}>{`Story: ${name}`}</a>;

  // No card around it: a story lays out its own.
  return (
    <View className="gap-xs">
      <DemoArea>
        <StoryRender key={name} meta={meta} story={story} />
      </DemoArea>
      <View className="flex-row justify-end">
        <ExternalLinkText href={url} text="Open in Storybook" />
      </View>
    </View>
  );
}
