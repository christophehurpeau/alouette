import { expect, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import {
  type SafeAreaEdge,
  SafeAreaScope,
} from "../../core/SafeAreaEdgesContext";
import { Box } from "../containers/Box";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { AppHeader } from "./AppHeader";
import { AppHeaderBrand } from "./AppHeaderBrand";
import { ScreenSectionList } from "./ScreenSectionList";

export default {
  title: "alouette/Layout/ScreenSectionList",
  component: ScreenSectionList,
  parameters: {
    componentSubtitle:
      "A screen-filling SectionList: bg-screen frame, growing content, safe-area insets as content padding",
    docs: {
      description: {
        component: `### Features
- \`bg-screen min-h-full\` frame and a \`grow\` content container, both extendable through \`className\` / \`contentContainerClassName\` (merged with tailwind-merge)
- Safe-area insets applied to the **content**, so rows scroll under the system bars but the first and last one clear them
- Edges default to everything an ancestor \`SafeAreaScope\` has not declared consumed; \`edges\` overrides them per screen
- Insets are native-only: \`useSafeAreaInsets\` is stubbed to zeros on web
- \`header\` / \`footer\` scroll the app's chrome with the rows, as \`AppShell\` does: the header owns the top inset, the frame takes the bar's ground past the top, and the footer stays at the bottom of a short list. They sit in the content container, so leave it unpadded and give the rows and section headers their column (\`page-container\`). Section headers do not stick under a \`header\` (\`stickySectionHeadersEnabled\` defaults to \`false\`), since the top is no longer padded

### Usage
~~~tsx
<ScreenSectionList<Contact, ContactSection>
  sections={sections}
  contentContainerClassName="p-m gap-xxs"
  keyExtractor={(item) => item.name}
  renderSectionHeader={({ section }) => <SectionHeader title={section.title} />}
  renderItem={({ item }) => <ContactRow name={item.name} />}
/>
~~~`,
      },
    },
  },
} satisfies Meta<typeof ScreenSectionList>;

interface Contact {
  name: string;
}

interface ContactSection {
  title: string;
  data: Contact[];
}

function ContactRow({ name }: Contact): ReactNode {
  return (
    <Box className="surface p-sm">
      <Text className="text-base">{name}</Text>
    </Box>
  );
}

interface SectionHeaderProps {
  title: string;
}

function SectionHeader({ title }: SectionHeaderProps): ReactNode {
  return (
    <View className="bg-lowered py-xs">
      <Text className="font-body-bold text-sm text-muted">{title}</Text>
    </View>
  );
}

interface ContactScreenSectionListProps {
  edges?: readonly SafeAreaEdge[];
}

function ContactScreenSectionList({
  edges,
}: ContactScreenSectionListProps): ReactNode {
  return (
    <View className="h-50">
      <ScreenSectionList<Contact, ContactSection>
        sections={[
          {
            title: "A",
            data: [{ name: "Aaron" }, { name: "Alice" }, { name: "Avery" }],
          },
          { title: "B", data: [{ name: "Bianca" }, { name: "Bruno" }] },
          {
            title: "C",
            data: [{ name: "Cara" }, { name: "Colette" }, { name: "Cyrus" }],
          },
        ]}
        edges={edges}
        contentContainerClassName="p-m gap-xxs"
        keyExtractor={(item) => item.name}
        renderSectionHeader={({ section }) => (
          <SectionHeader title={section.title} />
        )}
        renderItem={({ item }) => <ContactRow name={item.name} />}
      />
    </View>
  );
}

function DemoFooter(): ReactNode {
  return (
    <Box role="contentinfo" className="px-m py-sm">
      <Text className="text-sm text-muted">© 2026 Alouette</Text>
    </Box>
  );
}

function ContactScreenSectionListWithChrome(): ReactNode {
  return (
    <View className="h-[300px]">
      <ScreenSectionList<Contact, ContactSection>
        aria-label="Sectioned list"
        header={<AppHeader brand={<AppHeaderBrand title="Alouette" />} />}
        footer={<DemoFooter />}
        sections={[
          {
            title: "A",
            data: [{ name: "Aaron" }, { name: "Alice" }, { name: "Avery" }],
          },
          { title: "B", data: [{ name: "Bianca" }, { name: "Bruno" }] },
          {
            title: "C",
            data: [{ name: "Cara" }, { name: "Colette" }, { name: "Cyrus" }],
          },
        ]}
        keyExtractor={(item) => item.name}
        renderSectionHeader={({ section }) => (
          <View className="page-container">
            <SectionHeader title={section.title} />
          </View>
        )}
        renderItem={({ item }) => (
          <View className="page-container py-xxs">
            <ContactRow name={item.name} />
          </View>
        )}
      />
    </View>
  );
}

export const PreviewStory: StoryObj = {
  name: "ScreenSectionList Preview",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => <ContactScreenSectionList />,
};

export const VariantsStory: StoryObj = {
  name: "ScreenSectionList",
  render: () => (
    <Story>
      <Story.Section title="Default (every unconsumed edge)">
        <ContactScreenSectionList />
      </Story.Section>

      <Story.Section title="Explicit edges (bottom only)">
        <ContactScreenSectionList edges={["bottom"]} />
      </Story.Section>

      <Story.Section title="Under a header — SafeAreaScope consumes the top">
        <SafeAreaScope consumedEdges={["top"]}>
          <ContactScreenSectionList />
        </SafeAreaScope>
      </Story.Section>

      <Story.Section title="With the app's header and footer">
        <ContactScreenSectionListWithChrome />
      </Story.Section>
    </Story>
  ),
};

export const TestsStory: StoryObj = {
  name: "ScreenSectionList Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <ContactScreenSectionListWithChrome />
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByLabelText("Sectioned list");
    const listCanvas = within(list);
    const listBox = list.getBoundingClientRect();
    const headerBox = listCanvas.getByRole("banner").getBoundingClientRect();

    // The header spans the frame from its top edge and scrolls away with the
    // sections, down to the footer closing them.
    await expect(headerBox.top).toBeCloseTo(listBox.top, 0);
    await expect(headerBox.width).toBeCloseTo(list.clientWidth, 0);
    await expect(
      listCanvas.getByText("A").getBoundingClientRect().top,
    ).toBeGreaterThanOrEqual(headerBox.bottom);
    await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
    await expect(
      listCanvas.getByRole("contentinfo").getBoundingClientRect().bottom,
    ).toBeGreaterThan(listBox.bottom);
  },
};
