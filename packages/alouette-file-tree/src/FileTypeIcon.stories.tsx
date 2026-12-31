import type { Meta, StoryObj } from "@storybook/react-vite";
import { Story, StoryGrid } from "alouette";
import type { ReactNode } from "react";
import { FileTypeIcon } from "./FileTypeIcon";

type ThisStory = StoryObj<typeof FileTypeIcon>;

function IconCol({ path }: { path: string }): ReactNode {
  return (
    <StoryGrid.Col title={path}>
      <FileTypeIcon path={path} size={24} />
    </StoryGrid.Col>
  );
}

export default {
  title: "alouette-file-tree/FileTypeIcon",
  component: FileTypeIcon,
  parameters: {
    componentSubtitle: "The glyph of a file's type, known from its path.",
  },
} satisfies Meta<typeof FileTypeIcon>;

export const FileTypeIconPreviewStory: ThisStory = {
  name: "FileTypeIcon Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { path: "src/index.ts", size: 24 },
};

export const FileTypeIconVariantsStory: ThisStory = {
  name: "FileTypeIcon Variants",
  render: () => (
    <Story>
      <Story.Section title="Code">
        <StoryGrid.Row flexWrap>
          <IconCol path="index.ts" />
          <IconCol path="Button.tsx" />
          <IconCol path="index.js" />
          <IconCol path="Button.jsx" />
          <IconCol path="Button.vue" />
          <IconCol path="main.py" />
          <IconCol path="main.rs" />
          <IconCol path="query.sql" />
          <IconCol path="build.sh" />
          <IconCol path="Button.test.tsx" />
          <IconCol path="__tests__/Button.tsx" />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Documents and styles">
        <StoryGrid.Row flexWrap>
          <IconCol path="README.md" />
          <IconCol path="notes.txt" />
          <IconCol path="index.html" />
          <IconCol path="global.css" />
          <IconCol path="photo.png" />
          <IconCol path="logo.svg" />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Configuration">
        <StoryGrid.Row flexWrap>
          <IconCol path="package.json" />
          <IconCol path="tsconfig.json" />
          <IconCol path="pnpm-lock.yaml" />
          <IconCol path="ci.yml" />
          <IconCol path=".gitignore" />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Any other file">
        <StoryGrid.Row>
          <IconCol path="Makefile" />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Sizes">
        <StoryGrid.Row>
          <FileTypeIcon path="index.ts" />
          <FileTypeIcon path="index.ts" size={20} />
          <FileTypeIcon path="index.ts" size={32} />
        </StoryGrid.Row>
      </Story.Section>
    </Story>
  ),
};
