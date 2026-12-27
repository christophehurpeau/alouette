import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ComponentRef, type ReactNode, useRef } from "react";
import { Platform, type ScrollView as RNScrollView } from "react-native";
import { Box } from "../containers/Box";
import { DensityScope } from "../containers/DensityScope";
import { SectionTitle } from "../layout/SectionTitle";
import { ScrollView } from "../primitives/ScrollView";
import { Paragraph, Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { TableOfContents, type TableOfContentsProps } from "./TableOfContents";
import { TableOfContentsItem } from "./TableOfContentsItem";

type ThisStory = StoryObj<typeof TableOfContents>;

export default {
  title: "alouette/Navigation/TableOfContents",
  component: TableOfContents,
  parameters: {
    componentSubtitle:
      "The sections of a long page, as links to them. On web the one being read is marked as the page scrolls.",
    docs: {
      description: {
        component: `### Composition
~~~tsx
<TableOfContents scrollOffset={80}>
  <TableOfContentsItem value="install" label="Install">
    <TableOfContentsItem value="install-fonts" label="Fonts" />
  </TableOfContentsItem>
  <TableOfContentsItem value="usage" label="Usage" />
</TableOfContents>

<SectionTitle id="install">Install</SectionTitle>
~~~

- An item points at the \`id\` of a heading (\`SectionTitle\` takes one). Its sub-sections are its children
- It finds what scrolls by itself: the window, or the scroll container of the sections
- The first section is current at the very top and the last one at the very end, however short. A pressed section is current at once, without going through those passed on the way
- A press scrolls to the section, updates the URL hash and moves the focus to the heading. \`scrollOffset\` clears a sticky header
- Native follows no scroll: the app scrolls from \`onNavigate\` and sets \`value\`
- Routes are a \`SidebarNav\`, views of one screen are \`Tabs\``,
      },
    },
  },
  argTypes: {
    accent: {
      control: "select",
      options: [
        undefined,
        "neutral",
        "brand",
        "danger",
        "info",
        "success",
        "warning",
      ],
    },
  },
} satisfies Meta<typeof TableOfContents>;

type DemoTableOfContentsProps = Omit<TableOfContentsProps, "children"> & {
  /** Starts the ids, so two pages of one document do not share them. */
  page: string;
};

function DemoTableOfContents({
  page,
  ...props
}: DemoTableOfContentsProps): ReactNode {
  return (
    <TableOfContents {...props}>
      <TableOfContentsItem value={`${page}-overview`} label="Overview" />
      <TableOfContentsItem value={`${page}-install`} label="Install">
        <TableOfContentsItem value={`${page}-fonts`} label="Fonts" />
        <TableOfContentsItem value={`${page}-palette`} label="Palette" />
      </TableOfContentsItem>
      <TableOfContentsItem value={`${page}-usage`} label="Usage" />
      <TableOfContentsItem value={`${page}-support`} label="Support" />
      <TableOfContentsItem value={`${page}-license`} label="License" />
    </TableOfContents>
  );
}

interface DemoSectionProps {
  id: string;
  title: string;
  level?: 2 | 3;
  paragraphs?: number;
  onTop?: (id: string, top: number) => void;
}

function DemoSection({
  id,
  title,
  level,
  paragraphs = 10,
  onTop,
}: DemoSectionProps): ReactNode {
  return (
    <View
      className="gap-s"
      onLayout={(event) => onTop?.(id, event.nativeEvent.layout.y)}
    >
      <SectionTitle id={id} level={level}>
        {title}
      </SectionTitle>
      {Array.from({ length: paragraphs }, (_, index) => (
        <Paragraph key={index} className="text-base">
          Alouette renders the same component on iOS, Android and the web. Its
          colors come from the nearest theme, so a screen written once follows
          the accent and the mode it is placed in.
        </Paragraph>
      ))}
    </View>
  );
}

interface DemoArticleProps {
  page: string;
  onTop?: (id: string, top: number) => void;
}

/** The last two sections are too short for their heading to reach the top. */
function DemoArticle({ page, onTop }: DemoArticleProps): ReactNode {
  return (
    <View className="shrink grow basis-0 gap-xl">
      <DemoSection id={`${page}-overview`} title="Overview" onTop={onTop} />
      <DemoSection id={`${page}-install`} title="Install" onTop={onTop} />
      <DemoSection id={`${page}-fonts`} title="Fonts" level={3} onTop={onTop} />
      <DemoSection
        id={`${page}-palette`}
        title="Palette"
        level={3}
        onTop={onTop}
      />
      <DemoSection id={`${page}-usage`} title="Usage" onTop={onTop} />
      <DemoSection
        id={`${page}-support`}
        title="Support"
        paragraphs={1}
        onTop={onTop}
      />
      <DemoSection
        id={`${page}-license`}
        title="License"
        paragraphs={1}
        onTop={onTop}
      />
    </View>
  );
}

/** The document itself scrolls, under a sticky header. */
function WindowPage(props: DemoTableOfContentsProps): ReactNode {
  return (
    <View className="bg-screen">
      <View className="z-10 h-[64px] justify-center bg-highlight px-l shadow-s web:sticky web:top-0">
        <Text className="font-heading-bold text-lg">Alouette</Text>
      </View>
      <View className="flex-row items-start gap-xl p-l">
        <DemoTableOfContents
          scrollOffset={80}
          className="w-[220px] web:sticky web:top-[88px]"
          {...props}
        />
        <DemoArticle page={props.page} />
      </View>
    </View>
  );
}

/** A `ScrollView` scrolls: on native, the app moves it from `onNavigate`. */
function ScrollViewPage(props: DemoTableOfContentsProps): ReactNode {
  const scrollViewRef = useRef<ComponentRef<typeof RNScrollView>>(null);
  const topsRef = useRef(new Map<string, number>());

  const scrollToSection = (id: string): void => {
    scrollViewRef.current?.scrollTo({ y: topsRef.current.get(id) ?? 0 });
  };

  return (
    <ScrollView
      ref={scrollViewRef}
      aria-label="Documentation"
      className="h-[480px] grow-0 bg-screen"
      contentContainerClassName="flex-row items-start gap-xl p-l"
    >
      <DemoTableOfContents
        className="w-[220px] web:sticky web:top-l"
        onNavigate={Platform.OS === "web" ? undefined : scrollToSection}
        {...props}
      />
      <DemoArticle
        page={props.page}
        onTop={(id, top) => {
          topsRef.current.set(id, top);
        }}
      />
    </ScrollView>
  );
}

export const PreviewTableOfContentsStory: ThisStory = {
  name: "TableOfContents Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  render: (args) => (
    <TableOfContents className="w-[220px]" defaultValue="install" {...args}>
      <TableOfContentsItem value="overview" label="Overview" />
      <TableOfContentsItem value="install" label="Install" />
      <TableOfContentsItem value="usage" label="Usage" />
    </TableOfContents>
  ),
};

export const VariantsTableOfContentsStory: ThisStory = {
  name: "TableOfContents Variants",
  render: () => (
    <Story>
      <Story.Section title="Sub-sections">
        <DemoTableOfContents
          page="static"
          aria-label="Sub-sections"
          className="w-[220px]"
          defaultValue="static-install"
        />
      </Story.Section>

      <Story.Section title="Current sub-section">
        <DemoTableOfContents
          page="static"
          aria-label="Current sub-section"
          className="w-[220px]"
          defaultValue="static-palette"
        />
      </Story.Section>

      <Story.Section title="No current section">
        <DemoTableOfContents
          page="static"
          aria-label="No current section"
          className="w-[220px]"
        />
      </Story.Section>

      <Story.Section title="Long labels">
        <TableOfContents
          aria-label="Long labels"
          className="w-[220px]"
          defaultValue="long-wrapped"
        >
          <TableOfContentsItem
            value="long-wrapped"
            label="Generate a palette for your own brand"
          />
          <TableOfContentsItem
            value="long-truncated"
            label="Move an existing application to the generated palette, one screen after the other"
          >
            <TableOfContentsItem
              value="long-nested"
              label="Check the contrast of every accent in both of the color modes"
            >
              <TableOfContentsItem
                value="long-deep"
                label="Exceptions for the disabled controls"
              >
                <TableOfContentsItem value="long-deepest" label="Icons" />
              </TableOfContentsItem>
            </TableOfContentsItem>
          </TableOfContentsItem>
          <TableOfContentsItem value="long-next" label="Next steps" />
        </TableOfContents>
      </Story.Section>

      <Story.Section title="Accent">
        <DemoTableOfContents
          page="static"
          accent="brand"
          aria-label="Accent"
          className="w-[220px]"
          defaultValue="static-usage"
        />
      </Story.Section>

      <Story.Section title="On a surface">
        <Box className="surface w-[260px]">
          <DemoTableOfContents
            page="static"
            aria-label="On a surface"
            defaultValue="static-install"
          />
        </Box>
      </Story.Section>

      <Story.Section title="Visible title">
        <View className="w-[220px] gap-xs">
          <Text id="toc-title" className="font-body-bold text-sm">
            In this guide
          </Text>
          <DemoTableOfContents
            page="static"
            aria-labelledby="toc-title"
            defaultValue="static-overview"
          />
        </View>
      </Story.Section>

      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <DemoTableOfContents
            page="static"
            aria-label="Compact density"
            className="w-[220px]"
            defaultValue="static-install"
          />
        </DensityScope>
      </Story.Section>
    </Story>
  ),
};

export const PageTableOfContentsStory: ThisStory = {
  name: "TableOfContents Beside a Page",
  render: () => <WindowPage page="page" />,
};

export const ScrollContainerTableOfContentsStory: ThisStory = {
  name: "TableOfContents In a ScrollView",
  render: () => <ScrollViewPage page="container" />,
};

async function expectCurrent(
  nav: ReturnType<typeof within>,
  name: string,
): Promise<void> {
  await waitFor(async () => {
    const current = nav.getAllByRole("link", { current: "location" });
    await expect(current).toHaveLength(1);
    await expect(current[0]).toHaveAccessibleName(name);
  });
}

/** Smooth scrolls outlast the default timeout of `waitFor` on a busy machine. */
async function waitForTop(
  element: HTMLElement,
  expected: number,
): Promise<void> {
  await waitFor(
    () =>
      expect(
        Math.abs(element.getBoundingClientRect().top - expected),
      ).toBeLessThanOrEqual(2),
    { timeout: 5000 },
  );
}

export const TestsStructureTableOfContentsStory: ThisStory = {
  name: "TableOfContents Structure Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Comfortable">
        <DensityScope density="comfortable">
          <DemoTableOfContents
            page="structure"
            className="w-[220px]"
            defaultValue="structure-install"
          />
        </DensityScope>
      </Story.Section>
      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <DemoTableOfContents
            page="structure"
            aria-label="Compact"
            className="w-[220px]"
          />
        </DensityScope>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = within(
      canvas.getByRole("navigation", { name: "On this page" }),
    );
    const install = nav.getByRole("link", { name: "Install" });

    await expect(install).toHaveAttribute("href", "#structure-install");
    await expect(install).toHaveAttribute("aria-current", "location");

    // The sub-sections are a list inside the item of their section.
    const [list, nestedList] = nav.getAllByRole("list");
    if (!list || !nestedList) throw new Error("expected a nested list");
    await expect(list.children).toHaveLength(5);
    await expect(nestedList.parentElement).toBe(
      install.closest('[role="listitem"], li'),
    );
    await expect(within(nestedList).getAllByRole("link")).toHaveLength(2);

    // Every row starts at the rail, whatever its level.
    const { left } = install.getBoundingClientRect();
    for (const link of nav.getAllByRole("link")) {
      const box = link.getBoundingClientRect();
      await expect(box.left).toBe(left);
      await expect(box.height).toBe(44);
    }
    const compact = within(canvas.getByRole("navigation", { name: "Compact" }));
    for (const link of compact.getAllByRole("link")) {
      await expect(link.getBoundingClientRect().height).toBe(36);
    }

    await userEvent.tab();
    const overview = nav.getByRole("link", { name: "Overview" });
    await expect(overview).toHaveFocus();
    await expect(getComputedStyle(overview).outlineWidth).toBe("2px");
  },
};

export const TestsPageTableOfContentsStory: ThisStory = {
  name: "TableOfContents Page Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onValueChange: fn() },
  render: ({ onValueChange }) => (
    <WindowPage page="tested" onValueChange={onValueChange} />
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = within(
      canvas.getByRole("navigation", { name: "On this page" }),
    );
    const initialHref = window.location.href;
    const link = (name: string): HTMLElement => nav.getByRole("link", { name });
    const heading = (name: string): HTMLElement =>
      canvas.getByRole("heading", { name });

    // At the very top, the first section.
    window.scrollTo({ top: 0, behavior: "instant" });
    await expectCurrent(nav, "Overview");

    // Scrolling the page moves the mark, both ways.
    const usage = heading("Usage");
    window.scrollTo({
      top: usage.getBoundingClientRect().top + window.scrollY - 80,
      behavior: "instant",
    });
    await expectCurrent(nav, "Usage");
    window.scrollBy({ top: -120, behavior: "instant" });
    await expectCurrent(nav, "Palette");

    // At the very end, the last section, too short to reach the top.
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "instant",
    });
    await expectCurrent(nav, "License");

    // A press marks the section at once and skips those passed on the way.
    const onValueChange = args.onValueChange as ReturnType<typeof fn>;
    onValueChange.mockClear();
    await userEvent.click(link("Install"));
    await expect(link("Install")).toHaveAttribute("aria-current", "location");
    const install = heading("Install");
    await waitForTop(install, 80);
    await expectCurrent(nav, "Install");
    await expect(onValueChange.mock.calls).toEqual([["tested-install"]]);
    await expect(window.location.hash).toBe("#tested-install");
    await expect(install).toHaveFocus();

    // The keyboard does the same, and rings the heading.
    link("Fonts").focus();
    await userEvent.keyboard("{Enter}");
    const fonts = heading("Fonts");
    await waitForTop(fonts, 80);
    await expect(fonts).toHaveFocus();

    // Support cannot reach the top either: it stays current once pressed.
    onValueChange.mockClear();
    await userEvent.click(link("Support"));
    await waitFor(
      () =>
        expect(
          document.documentElement.scrollHeight -
            window.innerHeight -
            window.scrollY,
        ).toBeLessThanOrEqual(1),
      { timeout: 5000 },
    );
    await new Promise((resolve) => {
      setTimeout(resolve, 400);
    });
    await expectCurrent(nav, "Support");
    await expect(onValueChange.mock.calls).toEqual([["tested-support"]]);

    window.history.replaceState(window.history.state, "", initialHref);
  },
};

export const TestsScrollContainerTableOfContentsStory: ThisStory = {
  name: "TableOfContents ScrollView Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => <ScrollViewPage page="tested-container" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = within(
      canvas.getByRole("navigation", { name: "On this page" }),
    );
    const initialHref = window.location.href;
    const scroller = canvas.getByLabelText("Documentation");
    const viewportTop = scroller.getBoundingClientRect().top;
    await expectCurrent(nav, "Overview");

    scroller.scrollTop = scroller.scrollHeight;
    await expectCurrent(nav, "License");

    await userEvent.click(nav.getByRole("link", { name: "Palette" }));
    const palette = canvas.getByRole("heading", { name: "Palette" });
    await waitForTop(palette, viewportTop + 16);
    await expectCurrent(nav, "Palette");
    await expect(palette).toHaveFocus();
    await expect(window.scrollY).toBe(0);

    window.history.replaceState(window.history.state, "", initialHref);
  },
};

export const TestsOnNavigateTableOfContentsStory: ThisStory = {
  name: "TableOfContents onNavigate Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onNavigate: fn(), onValueChange: fn() },
  render: ({ onNavigate, onValueChange }) => (
    <DemoTableOfContents
      page="driven"
      className="w-[220px]"
      value="driven-overview"
      onNavigate={onNavigate}
      onValueChange={onValueChange}
    />
  ),
  play: async ({ args, canvasElement }) => {
    const nav = within(canvasElement);
    const { href } = window.location;

    // The app navigates, and owns the current section.
    await userEvent.click(nav.getByRole("link", { name: "Usage" }));
    await expect(args.onNavigate).toHaveBeenCalledExactlyOnceWith(
      "driven-usage",
    );
    await expect(args.onValueChange).toHaveBeenCalledWith("driven-usage");
    await expect(window.location.href).toBe(href);
    await expectCurrent(nav, "Overview");
  },
};
