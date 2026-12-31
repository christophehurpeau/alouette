import {
  expect,
  fireEvent,
  fn,
  screen,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ComponentRef, type ReactNode, useRef, useState } from "react";
import type { ScrollView as RNScrollView } from "react-native";
import { Button } from "../actions/Button";
import { Box } from "../containers/Box";
import { DensityScope } from "../containers/DensityScope";
import { SectionTitle } from "../layout/SectionTitle";
import { ScrollView } from "../primitives/ScrollView";
import { Paragraph, Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { StoryGrid } from "../story-components/StoryGrid";
import { scrollInBody } from "../story-components/scrollInBody";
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
- Taller than its frame, the list scrolls and keeps the current section in view
- With no room for the column, \`collapsed\` leaves one mark per section, and the table opens over the page on hover or press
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

interface WindowPageProps {
  page: string;
  /** Before the article, and after it. */
  start?: ReactNode;
  end?: ReactNode;
}

/** The document itself scrolls, under a sticky header. */
function WindowPage({ page, start, end }: WindowPageProps): ReactNode {
  return (
    <View className="bg-screen">
      <View className="z-10 h-[64px] justify-center bg-highlight px-l shadow-s web:sticky web:top-0">
        <Text className="font-heading-bold text-lg">Alouette</Text>
      </View>
      <View className="flex-row items-start gap-xs p-l lg:gap-xl">
        {start}
        <DemoArticle page={page} />
        {end}
      </View>
    </View>
  );
}

function ColumnWindowPage(props: DemoTableOfContentsProps): ReactNode {
  return (
    <WindowPage
      page={props.page}
      start={
        <DemoTableOfContents
          scrollOffset={80}
          className="w-[220px] web:sticky web:top-[88px]"
          {...props}
        />
      }
    />
  );
}

/** A column on a wide screen, a strip on its right edge on a narrow one. */
function ResponsiveWindowPage({ page }: { page: string }): ReactNode {
  return (
    <WindowPage
      page={page}
      start={
        <DemoTableOfContents
          page={page}
          scrollOffset={80}
          className="hidden w-[220px] lg:flex web:sticky web:top-[88px] web:max-h-[calc(100dvh-112px)]"
        />
      }
      end={
        <DemoTableOfContents
          collapsed
          page={page}
          scrollOffset={80}
          className="-mr-l lg:hidden web:sticky web:top-[88px]"
        />
      }
    />
  );
}

function CollapsedWindowPage(props: DemoTableOfContentsProps): ReactNode {
  return (
    <WindowPage
      page={props.page}
      end={
        <DemoTableOfContents
          collapsed
          scrollOffset={80}
          className="-mr-l web:sticky web:top-[88px]"
          {...props}
        />
      }
    />
  );
}

/** Its article comes after the table, as fetched content does. */
function LateArticlePage({ page }: { page: string }): ReactNode {
  const [loaded, setLoaded] = useState(false);
  return (
    <View className="bg-screen">
      <Button
        text="Load"
        onPress={() => {
          setLoaded(true);
        }}
      />
      <ScrollView
        aria-label="Documentation"
        className="h-[480px] grow-0"
        contentContainerClassName="flex-row items-start gap-xl p-l"
      >
        <DemoTableOfContents page={page} className="w-[220px]" />
        {loaded ? <DemoArticle page={page} /> : null}
      </ScrollView>
    </View>
  );
}

interface LateSectionPageProps {
  page: string;
  /** Both sections fit in the frame. */
  short?: boolean;
}

/** Its last section comes once the reader is in the first one. */
function LateSectionPage({ page, short }: LateSectionPageProps): ReactNode {
  const [loaded, setLoaded] = useState(false);
  return (
    <View className="bg-screen">
      <Button
        text="Load"
        onPress={() => {
          setLoaded(true);
        }}
      />
      <ScrollView
        aria-label="Documentation"
        className="h-[480px] grow-0"
        contentContainerClassName="flex-row items-start gap-xl p-l"
      >
        <TableOfContents className="w-[220px]">
          <TableOfContentsItem value={`${page}-overview`} label="Overview" />
          <TableOfContentsItem value={`${page}-usage`} label="Usage" />
        </TableOfContents>
        <View className="shrink grow basis-0 gap-xl">
          <DemoSection
            id={`${page}-overview`}
            title="Overview"
            paragraphs={short ? 1 : 10}
          />
          {loaded ? (
            <DemoSection
              id={`${page}-usage`}
              title="Usage"
              paragraphs={short ? 1 : 20}
            />
          ) : null}
        </View>
      </ScrollView>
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
        onNavigate={scrollToSection}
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
      <Story.Section title="Sections">
        <TableOfContents
          aria-label="Sections"
          className="w-[220px]"
          defaultValue="flat-install"
        >
          <TableOfContentsItem value="flat-overview" label="Overview" />
          <TableOfContentsItem value="flat-install" label="Install" />
          <TableOfContentsItem value="flat-usage" label="Usage" />
        </TableOfContents>
      </Story.Section>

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

      <Story.Section title="Taller than its frame">
        <DemoTableOfContents
          page="static"
          aria-label="Taller than its frame"
          className="max-h-[200px] w-[220px]"
          defaultValue="static-support"
        />
      </Story.Section>

      <Story.Section title="Collapsed">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="Panel on the left">
            <DemoTableOfContents
              collapsed
              page="static"
              aria-label="Collapsed, panel on the left"
              defaultValue="static-palette"
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="Panel on the right">
            <DemoTableOfContents
              collapsed
              page="static"
              panelSide="right"
              aria-label="Collapsed, panel on the right"
              defaultValue="static-install"
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="Accent">
            <DemoTableOfContents
              collapsed
              page="static"
              accent="brand"
              aria-label="Collapsed, accent"
              defaultValue="static-usage"
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="No current section">
            <DemoTableOfContents
              collapsed
              page="static"
              aria-label="Collapsed, no current section"
            />
          </StoryGrid.Col>
        </StoryGrid.Row>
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
  parameters: { reviewtools: { modes: ["light", "dark"] } },
  render: () => <ResponsiveWindowPage page="page" />,
};

export const CollapsedTableOfContentsStory: ThisStory = {
  name: "TableOfContents Collapsed, Open",
  parameters: { reviewtools: { modes: ["light", "dark"] } },
  render: () => <CollapsedWindowPage page="collapsed" />,
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "On this page" }),
    );
    await screen.findByRole("navigation", { name: "On this page" });
  },
};

export const ScrollContainerTableOfContentsStory: ThisStory = {
  name: "TableOfContents In a ScrollView",
  parameters: { reviewtools: { modes: ["light", "dark"] } },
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
      <Story.Section title="Current sub-section">
        <DemoTableOfContents
          page="structure"
          aria-label="Nested"
          className="w-[220px]"
          defaultValue="structure-palette"
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = within(
      canvas.getByRole("navigation", { name: "On this page" }),
    );
    const labelColor = (name: string): string =>
      getComputedStyle(nav.getByText(name)).color;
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

    // The section around the current sub-section stands out from the others.
    const nested = within(canvas.getByRole("navigation", { name: "Nested" }));
    const nestedColor = (name: string): string =>
      getComputedStyle(nested.getByText(name)).color;
    await expect(nestedColor("Install")).not.toBe(nestedColor("Usage"));
    await expect(nestedColor("Fonts")).toBe(nestedColor("Usage"));
    await expect(labelColor("Fonts")).toBe(labelColor("Usage"));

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

    // The exit copy of a panel the previous story left open: `userEvent` does not
    // know it is inert.
    await waitFor(() =>
      expect(document.querySelector("body > [inert]")).toBeNull(),
    );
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
    <ColumnWindowPage page="tested" onValueChange={onValueChange} />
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

    // A shorter container leaves some scroll before the end.
    scroller.scrollTop = scroller.scrollHeight;
    await expectCurrent(nav, "License");
    scroller.style.height = "240px";
    await waitFor(() =>
      expect(nav.getByRole("link", { name: "License" })).not.toHaveAttribute(
        "aria-current",
      ),
    );

    window.history.replaceState(window.history.state, "", initialHref);
  },
};

export const TestsOnPressTableOfContentsStory: ThisStory = {
  name: "TableOfContents onPress Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onNavigate: fn(), onValueChange: fn() },
  render: ({ onNavigate, onValueChange }) => (
    <View className="gap-m">
      <TableOfContents
        className="w-[220px]"
        value="pressed-overview"
        onNavigate={onNavigate}
        onValueChange={onValueChange}
      >
        <TableOfContentsItem value="pressed-overview" label="Overview" />
        <TableOfContentsItem
          value="pressed-usage"
          label="Usage"
          onPress={(event) => {
            event.preventDefault();
          }}
        />
        <TableOfContentsItem
          value="pressed-other"
          href="/other-guide#pressed-other"
          label="Other guide"
        />
      </TableOfContents>
      <SectionTitle id="pressed-overview">Overview</SectionTitle>
      <SectionTitle id="pressed-usage">Usage</SectionTitle>
      <SectionTitle id="pressed-other">Other guide</SectionTitle>
    </View>
  ),
  play: async ({ args, canvasElement }) => {
    const nav = within(canvasElement);
    const { href } = window.location;

    // Prevented, the press navigates nowhere; web never calls `onNavigate`.
    await userEvent.click(nav.getByRole("link", { name: "Usage" }));
    await expect(args.onNavigate).not.toHaveBeenCalled();
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await expect(window.location.href).toBe(href);
    await expectCurrent(nav, "Overview");

    // Another page is left to the browser, even with the same id on this one.
    const otherGuide = nav.getByRole("link", { name: "Other guide" });
    // Without its attribute, or the browser would leave the story.
    otherGuide.removeAttribute("href");
    // `false` once prevented.
    await expect(await fireEvent.click(otherGuide)).toBe(true);
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await expect(window.location.href).toBe(href);
  },
};

/** Opens the story on a hash, and gives the URL back after it. */
function openOnHash(hash: string): () => void {
  const initialHref = window.location.href;
  window.history.replaceState(window.history.state, "", hash);
  return () => {
    window.history.replaceState(window.history.state, "", initialHref);
  };
}

export const TestsHashTableOfContentsStory: ThisStory = {
  name: "TableOfContents Hash Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  beforeEach: () => openOnHash("#hash-usage"),
  render: () => <ColumnWindowPage page="hash" />,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const nav = within(
      canvas.getByRole("navigation", { name: "On this page" }),
    );

    await step(
      "lands on the section of the URL, clear of the header",
      async () => {
        await waitForTop(canvas.getByRole("heading", { name: "Usage" }), 80);
        await expectCurrent(nav, "Usage");
      },
    );

    await step("follows a hash changed by another link", async () => {
      window.location.hash = "#hash-install";
      await waitForTop(canvas.getByRole("heading", { name: "Install" }), 80);
      await expectCurrent(nav, "Install");
    });

    await step("follows a hash with escaped characters", async () => {
      window.location.hash = "#hash%2Dpalette";
      await waitForTop(canvas.getByRole("heading", { name: "Palette" }), 80);
      await expectCurrent(nav, "Palette");
      window.location.hash = "#hash-install";
      await expectCurrent(nav, "Install");
    });

    await step("leaves a click for a new tab to the browser", async () => {
      const { href } = window.location;
      const link = nav.getByRole("link", { name: "License" });
      const linkHref = link.getAttribute("href") ?? "";
      // Without its attribute, or the browser would open the tab.
      link.removeAttribute("href");
      // `false` once prevented.
      await expect(await fireEvent.click(link, { metaKey: true })).toBe(true);
      await expect(await fireEvent.click(link, { ctrlKey: true })).toBe(true);
      link.setAttribute("href", linkHref);
      await expect(window.location.href).toBe(href);
      await expectCurrent(nav, "Install");
    });
  },
};

export const TestsHistoryTableOfContentsStory: ThisStory = {
  name: "TableOfContents History Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  beforeEach: () => openOnHash("#late-usage"),
  render: () => <LateArticlePage page="late" />,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const nav = within(
      canvas.getByRole("navigation", { name: "On this page" }),
    );
    const viewportTop = canvas
      .getByLabelText("Documentation")
      .getBoundingClientRect().top;
    const waitForSection = async (name: string): Promise<void> => {
      await waitForTop(canvas.getByRole("heading", { name }), viewportTop + 16);
      await expectCurrent(nav, name);
    };

    await step("lands on a section rendered after the table", async () => {
      await userEvent.click(canvas.getByRole("button", { name: "Load" }));
      await waitForSection("Usage");
    });

    await step("goes back and forward between the sections", async () => {
      // The table has scrolled out of view with the article.
      nav.getByRole("link", { name: "Install" }).click();
      await waitForSection("Install");
      nav.getByRole("link", { name: "Palette" }).click();
      await waitForSection("Palette");
      window.history.back();
      await waitForSection("Install");
      window.history.forward();
      await waitForSection("Palette");
    });
  },
};

export const TestsLateHashTableOfContentsStory: ThisStory = {
  name: "TableOfContents Late Hash Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  beforeEach: () => openOnHash(window.location.href),
  render: () => <LateSectionPage page="100%-café" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = within(
      canvas.getByRole("navigation", { name: "On this page" }),
    );
    const scroller = canvas.getByLabelText("Documentation");
    await expectCurrent(nav, "Overview");

    // The section of the new hash is reached once rendered, from mid-page. Its id
    // is no escape sequence, and the browser escapes a part of it.
    scroller.scrollTop = 100;
    window.location.hash = "#100%-café-usage";
    await new Promise((resolve) => {
      setTimeout(resolve, 100);
    });
    await expect(scroller.scrollTop).toBe(100);
    await userEvent.click(canvas.getByRole("button", { name: "Load" }));
    await waitForTop(
      canvas.getByRole("heading", { name: "Usage" }),
      scroller.getBoundingClientRect().top + 16,
    );
    await expectCurrent(nav, "Usage");
  },
};

export const TestsPressThenHashTableOfContentsStory: ThisStory = {
  name: "TableOfContents Press Then Hash Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  beforeEach: () => openOnHash(window.location.href),
  render: () => <LateSectionPage short page="short" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = within(
      canvas.getByRole("navigation", { name: "On this page" }),
    );
    const hashChanged = new Promise((resolve) => {
      window.addEventListener("hashchange", resolve, { once: true });
    });

    // The last request wins, though the scroll of the press is still followed.
    nav.getByRole("link", { name: "Overview" }).click();
    window.location.hash = "#short-usage";
    await hashChanged;
    canvas.getByRole("button", { name: "Load" }).click();
    await expectCurrent(nav, "Usage");
    await new Promise((resolve) => {
      setTimeout(resolve, 400);
    });
    await expectCurrent(nav, "Usage");
  },
};

export const TestsTallTableOfContentsStory: ThisStory = {
  name: "TableOfContents Taller Than Its Frame Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <ColumnWindowPage
      page="tall"
      className="max-h-[160px] w-[220px] web:sticky web:top-[88px]"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const navElement = canvas.getByRole("navigation", { name: "On this page" });
    const nav = within(navElement);
    const waitForVisible = async (name: string): Promise<void> => {
      await expectCurrent(nav, name);
      await waitFor(async () => {
        const frame = navElement.getBoundingClientRect();
        const row = nav.getByRole("link", { name }).getBoundingClientRect();
        await expect(row.top).toBeGreaterThanOrEqual(frame.top - 1);
        await expect(row.bottom).toBeLessThanOrEqual(frame.bottom + 1);
      });
    };

    await expect(navElement.getBoundingClientRect().height).toBe(160);
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "instant",
    });
    await waitForVisible("License");
    window.scrollTo({ top: 0, behavior: "instant" });
    await waitForVisible("Overview");

    // A frame too short for the rows around it still shows the current one.
    const usage = canvas.getByRole("heading", { name: "Usage" });
    window.scrollTo({
      top: usage.getBoundingClientRect().top + window.scrollY - 80,
      behavior: "instant",
    });
    await waitForVisible("Usage");
    navElement.style.maxHeight = "60px";
    await waitFor(() =>
      expect(navElement.getBoundingClientRect().height).toBe(60),
    );
    await waitForVisible("Usage");

    // Nor do items added above it push it out of the frame.
    const [list] = nav.getAllByRole("list");
    if (!list) throw new Error("expected a list");
    list.style.paddingTop = "300px";
    await waitForVisible("Usage");
  },
};

export const TestsBodyTableOfContentsStory: ThisStory = {
  name: "TableOfContents Body Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  beforeEach: () => {
    const restoreUrl = openOnHash(window.location.href);
    const restoreScroll = scrollInBody();
    return () => {
      restoreScroll();
      restoreUrl();
    };
  },
  render: () => <ColumnWindowPage page="body" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = within(
      canvas.getByRole("navigation", { name: "On this page" }),
    );
    await expectCurrent(nav, "Overview");

    document.body.scrollTop = document.body.scrollHeight;
    await expectCurrent(nav, "License");

    await userEvent.click(nav.getByRole("link", { name: "Install" }));
    await waitForTop(canvas.getByRole("heading", { name: "Install" }), 80);
    await expectCurrent(nav, "Install");
    await expect(window.scrollY).toBe(0);
  },
};

export const TestsTwoTablesTableOfContentsStory: ThisStory = {
  name: "TableOfContents Two Tables Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  beforeEach: () => openOnHash(window.location.href),
  render: () => (
    <WindowPage
      page="pair"
      start={
        <DemoTableOfContents
          page="pair"
          aria-label="First"
          className="w-[220px] web:sticky web:top-[88px]"
        />
      }
      end={
        <DemoTableOfContents
          page="pair"
          aria-label="Second"
          className="w-[220px] web:sticky web:top-[88px]"
        />
      }
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = within(canvas.getByRole("navigation", { name: "First" }));
    const second = within(canvas.getByRole("navigation", { name: "Second" }));

    // Support cannot reach the top: read off the scroll, License would be the
    // current one.
    await userEvent.click(first.getByRole("link", { name: "Support" }));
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
    await expectCurrent(first, "Support");
    await expectCurrent(second, "Support");

    // Scrolling away gives both back to the scroll.
    window.scrollTo({ top: 0, behavior: "instant" });
    await expectCurrent(first, "Overview");
    await expectCurrent(second, "Overview");
  },
};

export const TestsCollapsedTableOfContentsStory: ThisStory = {
  name: "TableOfContents Collapsed Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  beforeEach: () => openOnHash(window.location.href),
  args: { onValueChange: fn() },
  render: ({ onValueChange }) => (
    <CollapsedWindowPage page="strip" onValueChange={onValueChange} />
  ),
  play: async ({ args, canvasElement, step }) => {
    // One pointer for the whole test: it leaves what it hovered before.
    const user = userEvent.setup();
    const canvas = within(canvasElement);
    const strip = canvas.getByRole("button", { name: "On this page" });
    const findPanel = (): Promise<HTMLElement> =>
      screen.findByRole("navigation", { name: "On this page" });
    const expectClosed = async (): Promise<void> => {
      await waitFor(() =>
        expect(
          screen.queryByRole("navigation", { name: "On this page" }),
        ).toBeNull(),
      );
      await expect(strip).toHaveAttribute("aria-expanded", "false");
    };
    const scrollToUsage = (): void => {
      const usage = canvas.getByRole("heading", { name: "Usage" });
      window.scrollTo({
        top: usage.getBoundingClientRect().top + window.scrollY - 80,
        behavior: "instant",
      });
    };

    await step("follows the scroll while closed", async () => {
      await expect(strip.getBoundingClientRect().width).toBe(44);
      scrollToUsage();
      await waitFor(() =>
        expect(args.onValueChange).toHaveBeenLastCalledWith("strip-usage"),
      );
      await expectClosed();
    });

    await step("opens on hover, until the pointer leaves", async () => {
      await user.hover(strip);
      const panel = await findPanel();
      await expectCurrent(within(panel), "Usage");
      await expect(panel.contains(document.activeElement)).toBe(false);
      await user.hover(within(panel).getByRole("link", { name: "Fonts" }));
      await new Promise((resolve) => {
        setTimeout(resolve, 250);
      });
      await expect(strip).toHaveAttribute("aria-expanded", "true");
      await user.hover(canvas.getByRole("heading", { name: "Usage" }));
      await expectClosed();
    });

    await step("still follows the scroll once closed", async () => {
      window.scrollTo({ top: 0, behavior: "instant" });
      await waitFor(() =>
        expect(args.onValueChange).toHaveBeenLastCalledWith("strip-overview"),
      );
    });

    await step("opens from the keyboard on the current section", async () => {
      strip.focus();
      await user.keyboard("{Enter}");
      const panel = await findPanel();
      await waitFor(() =>
        expect(
          within(panel).getByRole("link", { name: "Overview" }),
        ).toHaveFocus(),
      );
      await user.keyboard("{Escape}");
      await expectClosed();
      await expect(strip).toHaveFocus();
    });

    await step("a Tab past the last section leaves it", async () => {
      await user.keyboard("{Enter}");
      const panel = await findPanel();
      within(panel).getByRole("link", { name: "License" }).focus();
      await user.tab();
      await expectClosed();
    });

    await step("goes to a section, and closes", async () => {
      await user.click(strip);
      const panel = await findPanel();
      await user.click(within(panel).getByRole("link", { name: "Install" }));
      await expectClosed();
      const install = canvas.getByRole("heading", { name: "Install" });
      await waitForTop(install, 80);
      await expect(install).toHaveFocus();
      await expect(window.location.hash).toBe("#strip-install");
    });
  },
};
