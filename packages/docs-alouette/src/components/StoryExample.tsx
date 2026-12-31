import { ExternalLinkText, View } from "alouette";
import type { ComponentType, ReactNode } from "react";

// Storybook stays the workbench: every example links back to its story there.
// Served beside the site by default, as one deployment.
const storybookUrl: string =
  import.meta.env.VITE_STORYBOOK_URL ?? "./storybook";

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
  stories: { default: StoryAnnotations } & Record<string, unknown>;
  /** The story's export name. */
  name: string;
}

/**
 * A story of the library rendered in the page, in the page's own theme and
 * density: the stories stay the one set of examples, tested by their `play`.
 * The library's stories are an `args` and a `render` with no decorator nor
 * loader, so rendering one takes no Storybook runtime.
 */
export function StoryExample({ stories, name }: StoryExampleProps): ReactNode {
  const story = stories[name] as StoryAnnotations | undefined;
  if (!story) throw new Error(`No story named "${name}"`);

  const { title } = stories.default;

  // No card around it: a story lays out its own.
  return (
    <View className="gap-xs">
      <StoryRender key={name} meta={stories.default} story={story} />
      {title === undefined ? null : (
        <View className="items-end">
          <ExternalLinkText
            href={`${storybookUrl}/?path=/story/${storyId(title, name)}`}
            text="Open in Storybook"
          />
        </View>
      )}
    </View>
  );
}
